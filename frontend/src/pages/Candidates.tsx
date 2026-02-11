import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import type { Candidate } from "../api/client";

export function Candidates() {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Candidate | null>(null);
  const [form, setForm] = useState<Partial<Candidate>>({
    full_name: "",
    email: "",
    phone: "",
    resume_url: "",
    skills: "",
    experience_years: undefined,
    notes: "",
  });
  const queryClient = useQueryClient();

  const { data: candidates, isLoading } = useQuery({
    queryKey: ["candidates", search],
    queryFn: () => api.candidates.list(search || undefined),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Candidate>) => api.candidates.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Candidate> }) =>
      api.candidates.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.candidates.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["candidates"] }),
  });

  const resetForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm({
      full_name: "",
      email: "",
      phone: "",
      resume_url: "",
      skills: "",
      experience_years: undefined,
      notes: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      updateMutation.mutate({ id: editing.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-slate-800">Кандидаты</h1>
        <div className="flex gap-2">
          <input
            type="search"
            placeholder="Поиск по имени, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
          >
            {showForm ? "Отмена" : "+ Добавить кандидата"}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold">{editing ? "Редактировать" : "Новый кандидат"}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ФИО *</label>
              <input
                type="text"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Телефон</label>
              <input
                type="text"
                value={form.phone ?? ""}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Навыки</label>
              <input
                type="text"
                value={form.skills ?? ""}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="Python, SQL, React..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Опыт (лет)</label>
              <input
                type="number"
                value={form.experience_years ?? ""}
                onChange={(e) => setForm({ ...form, experience_years: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Заметки</label>
              <textarea
                value={form.notes ?? ""}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                rows={2}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500">
              {editing ? "Сохранить" : "Добавить"}
            </button>
            <button type="button" onClick={resetForm} className="px-4 py-2 rounded-lg border border-slate-300">
              Отмена
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">ФИО</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Email</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Навыки</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Опыт</th>
              <th className="px-6 py-3 text-right text-sm font-medium text-slate-700">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {candidates?.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-slate-800 font-medium">{c.full_name}</td>
                <td className="px-6 py-4 text-slate-600">{c.email}</td>
                <td className="px-6 py-4 text-slate-600">{c.skills ?? "—"}</td>
                <td className="px-6 py-4 text-slate-600">{c.experience_years != null ? `${c.experience_years} лет` : "—"}</td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => {
                      setEditing(c);
                      setForm(c);
                      setShowForm(true);
                    }}
                    className="text-indigo-600 hover:underline mr-2"
                  >
                    Изменить
                  </button>
                  <button
                    onClick={() => deleteMutation.mutate(c.id)}
                    className="text-red-600 hover:underline"
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
