import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowLeft, ChevronRight } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { categoryApi } from '../api/endpoints';

export default function KategoriPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryApi.list()
      .then((res) => setCategories(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      <section className="bg-[#1E3A8A] text-white py-16 border-b border-blue-900">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-blue-100 hover:text-amber-300 mb-5 font-semibold">
            <ArrowLeft size={16} /> Kembali ke Beranda
          </Link>
          <h1 className="text-4xl lg:text-5xl font-extrabold mb-3 font-display">
            Semua <span className="text-amber-300">Kategori</span>
          </h1>
          <p className="text-blue-100 text-lg">Jelajahi buku berdasarkan kategori</p>
        </div>
      </section>

      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-slate-200 p-6 h-40 skeleton"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  to={`/catalog?kategori=${c.id}`}
                  className="group bg-white border border-slate-200 shadow-sm rounded-xl p-6 hover:border-blue-300 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-4 group-hover:scale-110 transition">
                    <BookOpen size={26} className="text-[#1E3A8A]" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg mb-1 font-display">{c.nama_kategori}</h3>
                  <p className="text-sm text-slate-600 mb-3">{c.deskripsi || 'Koleksi buku kategori ini'}</p>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                    <span className="text-xs font-bold text-[#1E3A8A]">{c.books_count} buku</span>
                    <ChevronRight size={16} className="text-slate-400 group-hover:text-[#1E3A8A] group-hover:translate-x-1 transition" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}