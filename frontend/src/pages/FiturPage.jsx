import React from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Search, Shield, Zap, Users, TrendingUp, ArrowLeft, ArrowRight } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';

export default function FiturPage() {
  const features = [
    { icon: QrCode, title: 'Peminjaman via QR Code', desc: 'Scan kartu anggota dan buku. Proses cepat dan akurat dalam 5 detik.' },
    { icon: Search, title: 'Katalog Digital Lengkap', desc: 'Cari buku dengan filter kategori, penulis, tahun, atau kata kunci.' },
    { icon: Zap, title: 'Proses Instan', desc: 'Pengajuan pinjam tercatat real-time. Denda terhitung otomatis.' },
    { icon: Users, title: 'Multi-Role System', desc: 'Admin, Pustakawan, dan Anggota punya akses yang berbeda.' },
    { icon: Shield, title: 'Aman dan Terpercaya', desc: 'Autentikasi JWT. Password ter-hash dengan bcrypt.' },
    { icon: TrendingUp, title: 'Dashboard dan Laporan', desc: 'Pantau statistik peminjaman, denda, dan buku populer real-time.' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      <section className="bg-[#1E3A8A] text-white py-16 border-b border-blue-900">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-blue-100 hover:text-amber-300 mb-5 font-semibold">
            <ArrowLeft size={16} /> Kembali ke Beranda
          </Link>
          <h1 className="text-4xl lg:text-5xl font-extrabold mb-3 font-display">
            Fitur <span className="text-amber-300">PerpusKu</span>
          </h1>
          <p className="text-blue-100 text-lg">Semua yang Anda butuhkan untuk perpustakaan digital modern</p>
        </div>
      </section>

      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-white border border-slate-200 shadow-sm rounded-xl p-7 hover:border-blue-300 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-5">
                  <f.icon size={26} className="text-[#1E3A8A]" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2 text-lg font-display">{f.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 bg-[#1E3A8A] rounded-3xl p-10 text-center text-white">
            <h3 className="text-2xl lg:text-3xl font-bold mb-4 font-display">Siap Mencoba?</h3>
            <p className="text-blue-100 mb-6">Daftar sekarang dan rasakan kemudahannya.</p>
            <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-[#F59E0B] hover:bg-amber-600 text-white rounded-xl font-bold hover:-translate-y-0.5 transition shadow-md">
              Daftar Gratis <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}