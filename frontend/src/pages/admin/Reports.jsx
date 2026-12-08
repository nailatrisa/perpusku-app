import React from 'react';
import { useEffect, useState } from 'react';
import { FileText, Download, BookOpen, Users, HandHelping, Filter, Search, ChevronRight } from 'lucide-react';
import { reportApi } from '../../api/endpoints';
import { formatTanggalShort, formatRupiah, getInitials } from '../../utils/helpers';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';

export default function Reports() {
  const [activeTab, setActiveTab] = useState('loans');
  const [loading, setLoading] = useState(false);
  const [exportingBooks, setExportingBooks] = useState(false);
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({});
  const [filters, setFilters] = useState({
    dari: '',
    sampai: '',
    status: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      let res;
      if (activeTab === 'loans') {
        res = await reportApi.loans(filters);
      } else if (activeTab === 'books') {
        res = await reportApi.books();
      } else if (activeTab === 'users') {
        res = await reportApi.users();
      }
      setData(res.data.data || []);
      setSummary(res.data.summary || {});
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memuat laporan');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchData();
  };

  const handleExportBooks = async () => {
    setExportingBooks(true);
    try {
      const res = await reportApi.exportBooks();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'perpusku-books.xlsx';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
      toast.success('File Excel berhasil diunduh.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mengekspor buku.');
    } finally {
      setExportingBooks(false);
    }
  };

  const tabs = [
    { id: 'loans', label: 'Peminjaman', icon: HandHelping },
    { id: 'books', label: 'Buku', icon: BookOpen },
    { id: 'users', label: 'Anggota', icon: Users },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 font-display">Laporan</h2>
          <p className="text-sm text-slate-500">Rekap data perpustakaan dan export ke PDF</p>
        </div>
        {activeTab === 'books' && (
          <button onClick={handleExportBooks} disabled={exportingBooks} className="btn-primary bg-[#1E3A8A] hover:bg-blue-900 text-white disabled:opacity-60">
            <Download size={16} /> {exportingBooks ? 'Mengekspor...' : 'Export Excel'}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-1.5 flex gap-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
              activeTab === t.id
                ? 'bg-[#1E3A8A] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <t.icon size={16} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Filter */}
      {activeTab === 'loans' && (
        <form onSubmit={handleFilter} className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 grid md:grid-cols-5 gap-3">
          <div>
            <label className="label text-xs text-slate-700">Dari Tanggal</label>
            <input
              type="date"
              value={filters.dari}
              onChange={(e) => setFilters({ ...filters, dari: e.target.value })}
              className="input bg-white border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900"
            />
          </div>
          <div>
            <label className="label text-xs text-slate-700">Sampai Tanggal</label>
            <input
              type="date"
              value={filters.sampai}
              onChange={(e) => setFilters({ ...filters, sampai: e.target.value })}
              className="input bg-white border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900"
            />
          </div>
          <div>
            <label className="label text-xs text-slate-700">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="input bg-white border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900"
            >
              <option value="">Semua</option>
              <option value="pending">Pending</option>
              <option value="dipinjam">Dipinjam</option>
              <option value="dikembalikan">Dikembalikan</option>
              <option value="ditolak">Ditolak</option>
            </select>
          </div>
          <div className="md:col-span-2 flex items-end gap-2">
            <button type="submit" className="btn-primary flex-1 bg-[#1E3A8A] hover:bg-blue-900 text-white">
              <Filter size={16} /> Terapkan Filter
            </button>
            <button
              type="button"
              onClick={() => {
                setFilters({ dari: '', sampai: '', status: '' });
                setTimeout(fetchData, 100);
              }}
              className="btn-secondary bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
            >
              Reset
            </button>
          </div>
        </form>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {activeTab === 'loans' && (
          <>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4">
              <p className="text-xs text-slate-500 uppercase font-semibold">Total Transaksi</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{summary.total || 0}</p>
            </div>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4">
              <p className="text-xs text-slate-500 uppercase font-semibold">Total Denda</p>
              <p className="text-2xl font-bold text-rose-600 mt-1">{formatRupiah(summary.total_denda || 0)}</p>
            </div>
          </>
        )}
        {activeTab === 'books' && (
          <>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4">
              <p className="text-xs text-slate-500 uppercase font-semibold">Total Judul</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{summary.total || 0}</p>
            </div>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4">
              <p className="text-xs text-slate-500 uppercase font-semibold">Total Stok</p>
              <p className="text-2xl font-bold text-[#1E3A8A] mt-1">{summary.total_stok || 0}</p>
            </div>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4">
              <p className="text-xs text-slate-500 uppercase font-semibold">Stok Tersedia</p>
              <p className="text-2xl font-bold text-emerald-700 mt-1">{summary.total_tersedia || 0}</p>
            </div>
          </>
        )}
        {activeTab === 'users' && (
          <>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4">
              <p className="text-xs text-slate-500 uppercase font-semibold">Total User</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{summary.total || 0}</p>
            </div>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4">
              <p className="text-xs text-slate-500 uppercase font-semibold">Admin</p>
              <p className="text-2xl font-bold text-purple-700 mt-1">{summary.admin || 0}</p>
            </div>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4">
              <p className="text-xs text-slate-500 uppercase font-semibold">Pustakawan</p>
              <p className="text-2xl font-bold text-blue-700 mt-1">{summary.pustakawan || 0}</p>
            </div>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4">
              <p className="text-xs text-slate-500 uppercase font-semibold">Masyarakat</p>
              <p className="text-2xl font-bold text-emerald-700 mt-1">{summary.masyarakat || 0}</p>
            </div>
          </>
        )}
      </div>

      {/* Table */}
      <div className="bg-white text-slate-800 border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        {loading ? (
          <Loading text="Memuat laporan..." />
        ) : data.length === 0 ? (
          <div className="p-16 text-center">
            <FileText size={48} className="mx-auto mb-3 text-slate-400" />
            <p className="text-slate-500">Tidak ada data</p>
          </div>
        ) : (
          <>
            {activeTab === 'loans' && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-100 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Kode</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Peminjam</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Buku</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">Tgl Pinjam</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">Status</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Denda</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-800">
                    {data.map((l) => (
                      <tr key={l.id} className="bg-white text-slate-800 hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">{l.kode_pinjam}</td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900 text-xs">{l.user_name}</p>
                          <p className="text-xs text-slate-500 font-mono">{l.no_kartu_anggota || '-'}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-800">{l.book_judul}</td>
                        <td className="px-4 py-3 text-center text-xs text-slate-600">
                          {formatTanggalShort(l.tanggal_pinjam)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`badge ${
                            l.status === 'dikembalikan' ? 'bg-emerald-100 text-emerald-700' :
                            l.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                            l.status === 'ditolak' ? 'bg-rose-100 text-rose-700' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {l.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-xs">
                          {l.denda > 0 ? (
                            <span className="text-rose-600 font-semibold">{formatRupiah(l.denda)}</span>
                          ) : (
                            <span className="text-slate-500">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'books' && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-100 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Judul</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Penulis</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Kategori</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">Stok Total</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">Tersedia</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">Rak</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-800">
                    {data.map((b) => (
                      <tr key={b.id} className="bg-white text-slate-800 hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-900 text-xs">{b.judul}</td>
                        <td className="px-4 py-3 text-xs text-slate-700">{b.penulis}</td>
                        <td className="px-4 py-3 text-xs">
                          <span className="badge bg-blue-100 text-blue-700">{b.kategori}</span>
                        </td>
                        <td className="px-4 py-3 text-center text-xs text-slate-800">{b.stok_total}</td>
                        <td className="px-4 py-3 text-center text-xs">
                          <span className={b.stok_tersedia > 0 ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                            {b.stok_tersedia}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-xs text-slate-600">{b.lokasi_rak || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'users' && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-100 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Nama</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Email</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">Role</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">No. Kartu</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-800">
                    {data.map((u) => (
                      <tr key={u.id} className="bg-white text-slate-800 hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1E3A8A] to-blue-900 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                              {getInitials(u.name)}
                            </div>
                            <span className="font-semibold text-slate-900 text-xs">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700">{u.email}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`badge ${
                            u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                            u.role === 'pustakawan' ? 'bg-blue-100 text-blue-700' :
                            'bg-emerald-100 text-emerald-700'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-xs font-mono text-slate-700">{u.no_kartu_anggota || '-'}</td>
                        <td className="px-4 py-3 text-center text-xs">
                          {u.status === 'aktif' ? (
                            <span className="text-emerald-700 font-semibold">Aktif</span>
                          ) : (
                            <span className="text-rose-600 font-semibold">Nonaktif</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Info PDF */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex items-start gap-3 border-l-4 border-l-[#1E3A8A]">
        <FileText size={20} className="text-[#1E3A8A] flex-shrink-0 mt-0.5" />
        <div className="text-sm text-slate-600">
          <p className="font-semibold text-slate-900 mb-1">Export PDF</p>
          <p>Fitur export PDF akan tersedia di update berikutnya. Untuk sekarang data bisa dilihat dan difilter di halaman ini.</p>
        </div>
      </div>
    </div>
  );
}