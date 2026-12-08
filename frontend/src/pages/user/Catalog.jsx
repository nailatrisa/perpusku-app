import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Library } from 'lucide-react';
import { bookApi, categoryApi } from '../../api/endpoints';
import { getUploadUrl, handleBookCoverError } from '../../utils/helpers';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';

export default function Catalog() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category_id: '' });
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1 });

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const res = await bookApi.list({ ...filters, page, limit: 12 });
      setBooks(res.data.data);
      setPagination({ page: res.data.pagination.page, total_pages: res.data.pagination.total_pages });
    } catch (err) {
      toast.error('Gagal memuat katalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    categoryApi.list().then((res) => setCategories(res.data.data)).catch(() => {});
    fetchData(1);
  }, []);

  const handleSearch = (e) => { e.preventDefault(); fetchData(1); };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#1E3A8A] to-blue-900 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Library size={26} /> Katalog Buku
        </h2>
        <p className="text-blue-100 text-sm mt-1">Temukan buku favoritmu</p>
      </div>

      <form onSubmit={handleSearch} className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" placeholder="Cari judul atau penulis..." value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })} className="input pl-10 bg-white text-slate-900 placeholder:text-slate-500 border-slate-200" />
        </div>
        <select value={filters.category_id} onChange={(e) => setFilters({ ...filters, category_id: e.target.value })} className="input sm:w-48 bg-white text-slate-900 border-slate-200">
          <option value="">Semua Kategori</option>
          {categories.map((c) => (<option key={c.id} value={c.id}>{c.nama_kategori}</option>))}
        </select>
        <button type="submit" className="btn-primary bg-[#1E3A8A] hover:bg-blue-900"><Search size={16} /> Cari</button>
      </form>

      {loading ? <Loading /> : (
        <>
          {books.length === 0 ? (
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-12 text-center text-slate-500">
              <BookOpen size={48} className="mx-auto mb-2 opacity-50" />
              <p>Belum ada buku</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {books.map((b) => (
                <Link key={b.id} to={`/user/catalog/${b.id}`} className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-lg transition overflow-hidden group">
                  <div className="aspect-[3/4] bg-gradient-to-br from-slate-100 to-blue-50 overflow-hidden">
                    {b.cover ? (
                      <img src={getUploadUrl(b.cover)} onError={handleBookCoverError} alt="" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400"><BookOpen size={48} /></div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="font-semibold text-slate-900 text-sm line-clamp-2 min-h-[2.5rem]">{b.judul}</p>
                    <p className="text-xs text-slate-500 mt-1">{b.penulis}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="badge bg-blue-50 text-blue-700 text-xs">{b.kategori}</span>
                      {b.stok_tersedia > 0 ? (
                        <span className="text-xs text-emerald-600 font-semibold">✓ {b.stok_tersedia}</span>
                      ) : (
                        <span className="text-xs text-rose-600 font-semibold">Habis</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {pagination.total_pages > 1 && (
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex items-center justify-between">
              <p className="text-xs text-slate-500">Halaman {pagination.page} dari {pagination.total_pages}</p>
              <div className="flex gap-1">
                {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map((p) => (
                  <button key={p} onClick={() => fetchData(p)}
                    className={`w-8 h-8 rounded text-xs font-semibold transition ${p === pagination.page ? 'bg-[#1E3A8A] text-white' : 'bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200'}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}