import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, LogIn, UserPlus, LayoutDashboard, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function PublicNavbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dashboardLink = {
    admin: '/admin/dashboard',
    pustakawan: '/pustakawan/dashboard',
    masyarakat: '/user/dashboard',
  };

  const menuItems = [
    { to: '/', label: 'Beranda' },
    { to: '/catalog', label: 'Katalog' },
    { to: '/kategori', label: 'Kategori' },
    { to: '/fitur', label: 'Fitur' },
  ];

  return (
    <nav className={`sticky top-0 z-40 text-slate-800 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm' : 'bg-white border-b border-slate-100'}`}>
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 group" onClick={() => setOpen(false)}>
            <div className="w-10 h-10 rounded-xl bg-[#1E3A8A] flex items-center justify-center shadow-md">
              <BookOpen size={22} className="text-white" />
            </div>
            <span className="text-xl font-extrabold text-slate-900 font-display">
              Perpus<span className="text-[#F59E0B]">Ku</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {menuItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-[#1E3A8A] hover:bg-slate-100 rounded-lg transition"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <button onClick={() => navigate(dashboardLink[user.role])} className="btn-primary bg-[#1E3A8A] hover:bg-blue-800 text-sm">
                <LayoutDashboard size={16} /> Dashboard
              </button>
            ) : (
              <>
                <Link to="/login" className="btn-ghost text-slate-700 hover:bg-slate-100 text-sm">
                  <LogIn size={16} /> Masuk
                </Link>
                <Link to="/register" className="btn-primary bg-[#F59E0B] hover:bg-amber-600 text-white text-sm">
                  <UserPlus size={16} /> Daftar
                </Link>
              </>
            )}
          </div>

          <button onClick={() => setOpen(!open)} className="md:hidden w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-[#1E3A8A]">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {open && (
          <div className="md:hidden py-4 border-t border-slate-200">
            <div className="space-y-1">
              {menuItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="pt-4 mt-4 border-t border-slate-200 space-y-2">
              {user ? (
                <button onClick={() => { navigate(dashboardLink[user.role]); setOpen(false); }} className="btn-primary bg-[#1E3A8A] hover:bg-blue-800 w-full text-sm">
                  <LayoutDashboard size={16} /> Dashboard
                </button>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200 w-full text-sm">
                    <LogIn size={16} /> Masuk
                  </Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="btn-primary bg-[#F59E0B] hover:bg-amber-600 text-white w-full text-sm">
                    <UserPlus size={16} /> Daftar
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}