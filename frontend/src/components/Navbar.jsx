import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';

function Navbar({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  let links;

  if (!user) {
    links = [{ label: 'Events', to: '/' }, { label: 'Login', to: '/login' }, { label: 'Sign up', to: '/signup' }];
  } else if (user.role === 'admin') {
    links = [{ label: 'Dashboard', to: '/admin' }, { label: 'Bookings', to: '/admin/bookings' }, { label: 'Events', to: '/admin/events' }, { label: 'Logout', to: '/login', action: onLogout }];
  } else {
    links = [{ label: 'Events', to: '/' }, { label: 'My Bookings', to: '/my-bookings' }, { label: 'Logout', to: '/login', action: onLogout }];
  }

  return (
    <header className="glass-panel sticky top-0 z-40 border-x-0 border-t-0">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4" aria-label="Main navigation">
        <Link to="/" className="text-2xl font-bold text-[var(--accent)]">EventIQ</Link>
        <div className="hidden items-center gap-6 md:flex">
          {links.map((link) => link.action
            ? <button key={link.label} type="button" onClick={link.action} className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{link.label}</button>
            : <NavLink key={link.label} to={link.to} className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{link.label}</NavLink>)}
          <ThemeToggle />
        </div>
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] text-xl text-[var(--text-primary)] md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          ☰
        </button>
      </nav>
      {menuOpen && (
        <div className="flex flex-col gap-4 border-t border-[var(--border)] px-5 py-4 md:hidden">
          {links.map((link) => link.action
            ? <button key={link.label} type="button" onClick={() => {
              link.action();
              setMenuOpen(false);
            }} className="text-left text-sm text-[var(--text-secondary)]">{link.label}</button>
            : <NavLink key={link.label} to={link.to} onClick={() => setMenuOpen(false)} className="text-sm text-[var(--text-secondary)]">{link.label}</NavLink>)}
          <ThemeToggle />
        </div>
      )}
    </header>
  );
}

export default Navbar;