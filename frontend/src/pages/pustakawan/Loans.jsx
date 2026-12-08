import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, QrCode, HandHelping } from 'lucide-react';
import { loanApi } from '../../api/endpoints';
import { formatTanggalShort, hitungHariTerlambat, formatRupiah } from '../../utils/helpers';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', status: '' });
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1 });

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const res = await loanApi.list({ ...filters, page, limit: 15 });
      setLoans(res.data.data);
      setPagination({ page: res.data.pagination.page, total_pages: res.data.pagination.total_pages });
    } catch (err) {
      toast.error('Gagal memuat peminjaman');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(1); }, []);

  const handleSearch = (e) => { e.preventDefault(); fetchData(1); };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 font-display">Daftar Peminjaman</h2>
          <p className="text-sm text-slate-500">Pantau semua transaksi peminjaman</p>
        </div>
        <Link to="/pustakawan/scan" className="btn-primary bg-[#1E3A8A] hover:bg-blue-900 text-white">
          <QrCode size={18} /> Scan QR untuk Proses
        </Link>
      </div>

      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex items-start gap-3 border-l-4 border-l-[#1E3A8A]">
        <QrCode size={20} className="text-[#1E3A8A] flex-shrink-0 mt-0.5" />
        <div className="text-sm text-slate-600">
          <p className="font-semibold text-slate-900 mb-1">Cara Proses Pengembalian</p>
          <p>Klik <b className="text-[#1E3A8A]">Scan QR</b> → scan kartu anggota → scan buku → klik <b className="text-[#1E3A8A]">Kembalikan</b> di panel scan.</p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" placeholder="Cari kode, nama, judul..." value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })} className="input pl-10 bg-slate-50 border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900" />
        </div>
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="input sm:w-48 bg-white border-slate-200 text-slate-900 focus:ring-2 focus:ring-blue-900">
          <option value="">Semua Status</option>
          <option value="pending">Menunggu</option>
          <option value="dipinjam">Dipinjam</option>
          <option value="dikembalikan">Dikembalikan</option>
          <option value="ditolak">Ditolak</option>
        </select>
        <button type="submit" className="btn-primary bg-[#1E3A8A] hover:bg-blue-900 text-white"><Filter size={16} /> Filter</button>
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
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase hidden lg:table-cell">Jatuh Tempo</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Denda</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-slate-800">
                {loans.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                    <HandHelping size={40} className="mx-auto mb-2 opacity-50" />
                    <p>Belum ada peminjaman</p>
                  </td></tr>
                ) : loans.map((l) => {
                  const terlambat = l.status === 'dipinjam' && new Date() > new Date(l.tanggal_jatuh_tempo);
                  const hariTerlambat = terlambat ? hitungHariTerlambat(l.tanggal_jatuh_tempo) : 0;
                  const denda = l.status === 'dikembalikan' ? parseFloat(l.denda) : (terlambat ? hariTerlambat * 2000 : 0);
                  return (
                    <tr key={l.id} className="bg-white text-slate-800 hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{l.kode_pinjam}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 text-xs">{l.user_name}</p>
                        <p className="text-xs text-slate-500 font-mono">{l.no_kartu_anggota || '-'}</p>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-xs text-slate-700">{l.book_judul}</td>
                      <td className="px-4 py-3 text-center hidden lg:table-cell text-xs text-slate-600">
                        {formatTanggalShort(l.tanggal_jatuh_tempo)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {l.status === 'dikembalikan' ? (
                          <span className="badge bg-emerald-100 text-emerald-700">Dikembalikan</span>
                        ) : l.status === 'pending' ? (
                          <span className="badge bg-amber-100 text-amber-700">Menunggu</span>
                        ) : l.status === 'ditolak' ? (
                          <span className="badge bg-rose-100 text-rose-700">Ditolak</span>
                        ) : terlambat ? (
                          <span className="badge bg-rose-100 text-rose-700">Terlambat {hariTerlambat}h</span>
                        ) : (
                          <span className="badge bg-blue-100 text-blue-800">Dipinjam</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-xs">
                        {denda > 0 ? (
                          <span className="font-bold text-rose-600">{formatRupiah(denda)}</span>
                        ) : (
                          <span className="text-slate-500">-</span>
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