import { NavLink, Outlet } from 'react-router-dom';
import Footer from './Footer.jsx';
import Navbar from './Navbar.jsx';

function AdminLayout({ user, onLogout }) {
  const adminLinks = [
    { label: 'Dashboard', to: '/admin' },
    { label: 'Bookings', to: '/admin/bookings' },
    { label: 'Events', to: '/admin/events' },
    { label: 'Create event', to: '/admin/events/new' },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} onLogout={onLogout} />
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-5 py-8 lg:flex-row">
        <aside className="glass-panel flex flex-wrap content-start gap-3 rounded-2xl p-4 lg:w-56 lg:flex-col">
          {adminLinks.map((link) => <NavLink key={link.to} to={link.to} className="rounded-xl px-4 py-3 text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-soft)] hover:text-[var(--text-primary)]">{link.label}</NavLink>)}
        </aside>
        <main className="flex min-w-0 flex-1 flex-col"><Outlet /></main>
      </div>
      <Footer />
    </div>
  );
}

export default AdminLayout;
