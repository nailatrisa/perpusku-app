import React from 'react';
import { useEffect, useState } from 'react';
import { Search, RotateCcw, CheckCircle, Banknote, Info } from 'lucide-react';
import { loanApi } from '../../api/endpoints';
import { formatTanggalShort, formatRupiah, getInitials } from '../../utils/helpers';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';

export default function Pengembalian() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '' });
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1 });

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const res = await loanApi.returns({ ...filters, page, limit: 15 });
      setLoans(res.data.data || []);
      setPagination(res.data.pagination || { page: 1, total_pages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memuat data pengembalian');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(1); }, []);

  const handleSearch = (e) => { e.preventDefault(); fetchData(1); };
  const totalDenda = loans.reduce((sum, l) => sum + (parseFloat(l.denda) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 font-display">Riwayat Pengembalian</h2>
          <p className="text-sm text-slate-500">Data pengembalian buku yang sudah selesai</p>
        </div>
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl px-4 py-2 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
            <CheckCircle size={18} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Total Denda Terkumpul</p>
            <p className="font-bold text-slate-900">{formatRupiah(totalDenda)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex items-start gap-3 border-l-4 border-l-[#1E3A8A]">
        <Info size={20} className="text-[#1E3A8A] flex-shrink-0 mt-0.5" />
        <div className="text-sm text-slate-600">
          <p className="font-semibold text-slate-900 mb-1">Halaman Read-Only</p>
          <p>Untuk memproses pengembalian, gunakan menu <b className="text-[#1E3A8A]">Scan QR</b>.</p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" placeholder="Cari kode, nama, atau judul..." value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })} className="input pl-10 bg-slate-50 border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900" />
        </div>
        <button type="submit" className="btn-primary bg-[#1E3A8A] hover:bg-blue-900 text-white"><Search size={16} /> Cari</button>
      </form>

      <div className="bg-white text-slate-800 border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        {loading ? <Loading /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Kode</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Peminjam</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase hidden md:table-cell">Buku</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase hidden lg:table-cell">Pinjam</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase hidden lg:table-cell">Kembali</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">Denda</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-slate-800">
                {loans.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-16 text-center">
                    <RotateCcw size={48} className="mx-auto mb-3 text-slate-400" />
                    <p className="text-slate-500">Belum ada pengembalian</p>
                  </td></tr>
                ) : loans.map((l) => {
                  const denda = parseFloat(l.denda) || 0;
                  return (
                    <tr key={l.id} className="bg-white text-slate-800 hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{l.kode_pinjam}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1E3A8A] to-blue-900 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {getInitials(l.user_name)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 text-xs truncate">{l.user_name}</p>
                            <p className="text-xs text-slate-500 font-mono">{l.no_kartu_anggota || '-'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-xs text-slate-700">{l.book_judul}</td>
                      <td className="px-4 py-3 text-center hidden lg:table-cell text-xs text-slate-600">{formatTanggalShort(l.tanggal_pinjam)}</td>
                      <td className="px-4 py-3 text-center hidden lg:table-cell text-xs text-slate-600">{l.tanggal_kembali ? formatTanggalShort(l.tanggal_kembali) : '-'}</td>
                      <td className="px-4 py-3 text-center">
                        {denda > 0 ? (
                          <span className="badge bg-rose-100 text-rose-700"><Banknote size={12} /> {formatRupiah(denda)}</span>
                        ) : (
                          <span className="badge bg-emerald-100 text-emerald-700"><CheckCircle size={12} /> Tepat waktu</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination.total_pages > 1 && (
          <div className="px-4 py-3 border-t border-slate-200 bg-white flex items-center justify-between">
            <p className="text-xs text-slate-500">Halaman {pagination.page} dari {pagination.total_pages}</p>
            <div className="flex gap-1">
              {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => fetchData(p)}
                  className={`w-8 h-8 rounded-lg text-xs font-semibold transition ${p === pagination.page ? 'bg-[#1E3A8A] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}