import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <nav className="flex gap-6">
              <Link to="/" className="text-slate-700 hover:text-indigo-600 font-medium">
                Дашборд
              </Link>
              <Link to="/vacancies" className="text-slate-700 hover:text-indigo-600 font-medium">
                Вакансии
              </Link>
              <Link to="/candidates" className="text-slate-700 hover:text-indigo-600 font-medium">
                Кандидаты
              </Link>
              <Link to="/applications" className="text-slate-700 hover:text-indigo-600 font-medium">
                Заявки
              </Link>
            </nav>
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-600">{user?.full_name}</span>
              <button
                onClick={handleLogout}
                className="text-sm text-slate-600 hover:text-red-600"
              >
                Выйти
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}
