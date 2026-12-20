import { Outlet } from 'react-router-dom';
import Footer from './Footer.jsx';
import Navbar from './Navbar.jsx';

function MainLayout({ user, onLogout }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} onLogout={onLogout} />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 py-10">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default MainLayout;
