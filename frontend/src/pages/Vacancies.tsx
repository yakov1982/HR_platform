import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import type { Vacancy } from "../api/client";

export function Vacancies() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Vacancy | null>(null);
  const [form, setForm] = useState<Partial<Vacancy>>({
    title: "",
    description: "",
    department: "",
    location: "",
    salary_min: undefined,
    salary_max: undefined,
    is_active: true,
  });
  const queryClient = useQueryClient();

  const { data: vacancies, isLoading } = useQuery({
    queryKey: ["vacancies"],
    queryFn: () => api.vacancies.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Vacancy>) => api.vacancies.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vacancies"] });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Vacancy> }) =>
      api.vacancies.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vacancies"] });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.vacancies.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vacancies"] }),
  });

  const resetForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm({
      title: "",
      description: "",
      department: "",
      location: "",
      salary_min: undefined,
      salary_max: undefined,
      is_active: true,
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
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Вакансии</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
        >
          {showForm ? "Отмена" : "+ Новая вакансия"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold">{editing ? "Редактировать" : "Новая вакансия"}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Название *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Отдел</label>
              <input
                type="text"
                value={form.department ?? ""}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Локация</label>
              <input
                type="text"
                value={form.location ?? ""}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Описание</label>
              <textarea
                value={form.description ?? ""}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Зарплата от</label>
              <input
                type="number"
                value={form.salary_min ?? ""}
                onChange={(e) => setForm({ ...form, salary_min: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Зарплата до</label>
              <input
                type="number"
                value={form.salary_max ?? ""}
                onChange={(e) => setForm({ ...form, salary_max: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_active"
                checked={form.is_active ?? true}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              <label htmlFor="is_active">Активна</label>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500">
              {editing ? "Сохранить" : "Создать"}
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
              <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Название</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Отдел</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Локация</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Статус</th>
              <th className="px-6 py-3 text-right text-sm font-medium text-slate-700">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {vacancies?.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-slate-800 font-medium">{v.title}</td>
                <td className="px-6 py-4 text-slate-600">{v.department ?? "—"}</td>
                <td className="px-6 py-4 text-slate-600">{v.location ?? "—"}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${v.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    {v.is_active ? "Активна" : "Закрыта"}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => {
                      setEditing(v);
                      setForm(v);
                      setShowForm(true);
                    }}
                    className="text-indigo-600 hover:underline mr-2"
                  >
                    Изменить
                  </button>
                  <button
                    onClick={() => deleteMutation.mutate(v.id)}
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
