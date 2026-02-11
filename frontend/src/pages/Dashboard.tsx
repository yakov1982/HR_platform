import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "../api/client";

const STAGE_LABELS: Record<string, string> = {
  new: "Новые",
  screening: "Скрининг",
  interview: "Интервью",
  offer: "Оффер",
  hired: "Наняты",
  rejected: "Отказ",
};

export function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: () => api.dashboard.stats(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-800">Дашборд</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Вакансий</p>
          <p className="text-3xl font-bold text-indigo-600">{stats?.total_vacancies ?? 0}</p>
          <p className="text-xs text-slate-400 mt-1">Активных: {stats?.active_vacancies ?? 0}</p>
        </div>
        <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Кандидатов</p>
          <p className="text-3xl font-bold text-emerald-600">{stats?.total_candidates ?? 0}</p>
        </div>
        <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Заявок</p>
          <p className="text-3xl font-bold text-amber-600">{stats?.total_applications ?? 0}</p>
        </div>
        <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center">
          <Link
            to="/applications"
            className="text-indigo-600 hover:text-indigo-500 font-medium"
          >
            Все заявки →
          </Link>
        </div>
      </div>

      <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Заявки по этапам</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {stats?.applications_by_stage &&
            Object.entries(stats.applications_by_stage).map(([stage, count]) => (
              <div key={stage} className="p-4 rounded-lg bg-slate-50">
                <p className="text-sm text-slate-600">{STAGE_LABELS[stage] ?? stage}</p>
                <p className="text-2xl font-bold text-slate-800">{count}</p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
