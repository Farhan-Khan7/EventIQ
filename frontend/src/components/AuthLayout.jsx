import { Link, Outlet } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';

function AuthLayout() {
  return (
    <main className="auth-layout flex min-h-screen items-center justify-center px-3 py-2">
      <div className="flex w-full max-w-xl flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <Link to="/" className="text-xl font-bold text-[var(--accent)]">EventIQ</Link>
          <ThemeToggle />
        </div>
        <Outlet />
      </div>
    </main>
  );
}

export default AuthLayout;
