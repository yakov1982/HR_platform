import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

const STAGE_LABELS: Record<string, string> = {
  new: "Новая",
  screening: "Скрининг",
  interview: "Интервью",
  offer: "Оффер",
  hired: "Нанят",
  rejected: "Отказ",
};

const STAGES = ["new", "screening", "interview", "offer", "hired", "rejected"];

export function Applications() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ vacancy_id: 0, candidate_id: 0, cover_letter: "" });
  const queryClient = useQueryClient();

  const { data: applications, isLoading } = useQuery({
    queryKey: ["applications"],
    queryFn: () => api.applications.list(),
  });

  const { data: vacancies } = useQuery({
    queryKey: ["vacancies"],
    queryFn: () => api.vacancies.list(true),
  });

  const { data: candidates } = useQuery({
    queryKey: ["candidates"],
    queryFn: () => api.candidates.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data: { vacancy_id: number; candidate_id: number; cover_letter?: string }) =>
      api.applications.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      setShowForm(false);
      setForm({ vacancy_id: 0, candidate_id: 0, cover_letter: "" });
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: number; stage: string }) =>
      api.applications.update(id, { stage }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["applications"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.applications.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["applications"] }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.vacancy_id && form.candidate_id) {
      createMutation.mutate(form);
    }
  };

  const getVacancy = (id: number) => vacancies?.find((v) => v.id === id);
  const getCandidate = (id: number) => candidates?.find((c) => c.id === id);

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
        <h1 className="text-2xl font-bold text-slate-800">Заявки</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
        >
          {showForm ? "Отмена" : "+ Новая заявка"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold">Новая заявка</h2>
          <p className="text-sm text-slate-600">Свяжите кандидата с вакансией</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Вакансия *</label>
              <select
                value={form.vacancy_id}
                onChange={(e) => setForm({ ...form, vacancy_id: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                required
              >
                <option value={0}>Выберите вакансию</option>
                {vacancies?.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Кандидат *</label>
              <select
                value={form.candidate_id}
                onChange={(e) => setForm({ ...form, candidate_id: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                required
              >
                <option value={0}>Выберите кандидата</option>
                {candidates?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name} ({c.email})
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Сопроводительное письмо</label>
              <textarea
                value={form.cover_letter}
                onChange={(e) => setForm({ ...form, cover_letter: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                rows={3}
              />
            </div>
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500">
            Создать заявку
          </button>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Кандидат</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Вакансия</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Этап</th>
              <th className="px-6 py-3 text-right text-sm font-medium text-slate-700">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {applications?.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50">
                <td className="px-6 py-4">
                  <span className="font-medium text-slate-800">{getCandidate(a.candidate_id)?.full_name ?? `#${a.candidate_id}`}</span>
                  <span className="block text-sm text-slate-500">{getCandidate(a.candidate_id)?.email}</span>
                </td>
                <td className="px-6 py-4 text-slate-600">{getVacancy(a.vacancy_id)?.title ?? `#${a.vacancy_id}`}</td>
                <td className="px-6 py-4">
                  <select
                    value={a.stage}
                    onChange={(e) => updateStageMutation.mutate({ id: a.id, stage: e.target.value })}
                    className={`px-2 py-1 rounded text-sm font-medium ${
                      a.stage === "hired" ? "bg-emerald-100 text-emerald-700" :
                      a.stage === "rejected" ? "bg-red-100 text-red-700" :
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {STAGES.map((s) => (
                      <option key={s} value={s}>
                        {STAGE_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => deleteMutation.mutate(a.id)}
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
