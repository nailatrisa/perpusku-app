import React from 'react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, HandHelping, Info, Calendar, X } from 'lucide-react';
import { bookApi, loanApi } from '../../api/endpoints';
import { getUploadUrl } from '../../utils/helpers';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // State Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // State Form Pinjam
  const today = new Date().toISOString().split('T')[0];
  const nextWeek = new Date(); nextWeek.setDate(nextWeek.getDate() + 7);
  const defaultJatuhTempo = nextWeek.toISOString().split('T')[0];
  
  const [tglPinjam, setTglPinjam] = useState(today);
  const [tglJatuhTempo, setTglJatuhTempo] = useState(defaultJatuhTempo);
  const [jumlah, setJumlah] = useState(1);

  useEffect(() => {
    bookApi.show(id)
      .then((res) => setBook(res.data.data))
      .catch(() => {
        toast.error('Buku tidak ditemukan');
        navigate('/user/catalog');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleBorrow = async () => {
    setSubmitting(true);
    try {
      await loanApi.requestBorrow({ 
        book_id: book.id, 
        tanggal_pinjam: tglPinjam, 
        tanggal_jatuh_tempo: tglJatuhTempo,
        jumlah: parseInt(jumlah)
      });
      toast.success('Pengajuan terkirim! Silakan tunggu persetujuan Pustakawan.');
      setIsModalOpen(false);
      navigate('/user/history');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mengajukan pinjam');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;
  if (!book) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6 bg-slate-50">
      <Link to="/user/catalog" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#1E3A8A] transition">
        <ArrowLeft size={16} /> Kembali ke Katalog
      </Link>

      <div className="bg-white text-slate-800 border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        <div className="grid md:grid-cols-3 gap-6 p-6">
          <div className="md:col-span-1">
            {book.cover ? (
              <img src={getUploadUrl(book.cover)} alt={book.judul} className="w-full rounded-lg shadow-md" />
            ) : (
              <div className="aspect-[3/4] bg-gradient-to-br from-[#1E3A8A] to-blue-900 rounded-lg flex items-center justify-center text-white">
                <BookOpen size={64} />
              </div>
            )}
          </div>

          <div className="md:col-span-2 space-y-4">
            <div>
              <span className="badge bg-blue-50 text-blue-800">{book.kategori}</span>
              <h1 className="text-2xl font-bold text-slate-900 mt-2 font-display">{book.judul}</h1>
              <p className="text-slate-600">oleh <b className="text-slate-800">{book.penulis}</b></p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200 text-sm">
              <div>
                <p className="text-xs text-slate-500 uppercase">Penerbit</p>
                <p className="font-semibold text-slate-800">{book.penerbit || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase">Tahun</p>
                <p className="font-semibold text-slate-800">{book.tahun_terbit || '-'}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <p className="text-xs text-slate-500 uppercase mb-2">Deskripsi</p>
              <p className="text-sm text-slate-600 leading-relaxed">{book.deskripsi || 'Tidak ada deskripsi.'}</p>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="px-3 py-1 bg-emerald-50 rounded-lg">
                  <p className="text-xs text-emerald-700">Tersedia</p>
                  <p className="font-bold text-emerald-800">{book.stok_tersedia} / {book.stok_total}</p>
                </div>
              </div>

              {book.file_pdf && (
                <Link to={`/user/read/${book.id}`} className="btn-primary w-full py-3 mb-3 bg-emerald-600 hover:bg-emerald-700 text-white border-none">
                  <BookOpen size={18} /> Baca Online (PDF)
                </Link>
              )}

              {book.stok_tersedia > 0 ? (
                <div className="space-y-3">
                  <button onClick={() => setIsModalOpen(true)} className="btn-primary w-full py-3 bg-[#1E3A8A] hover:bg-blue-900 text-white">
                    <HandHelping size={18} /> Ajukan Peminjaman
                  </button>
                </div>
              ) : (
                <button disabled className="btn-secondary w-full py-3 cursor-not-allowed bg-slate-100 text-slate-500 border-slate-200">Stok Habis</button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL PEMINJAMAN */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white text-slate-800 border border-slate-200 rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-900 font-display">Konfirmasi Peminjaman</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-800"><X size={20}/></button>
            </div>
            
            <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg mb-5 flex items-start gap-2">
              <Info size={16} className="text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-blue-300">
                Pengajuan akan dikirim ke Pustakawan. Anda harus datang ke perpustakaan untuk mengambil buku fisik jika disetujui.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label text-slate-700 flex items-center gap-2"><Calendar size={14}/> Tanggal Pinjam</label>
                <input type="date" value={tglPinjam} onChange={(e) => setTglPinjam(e.target.value)} className="input bg-slate-50 border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900" />
              </div>
              <div>
                <label className="label text-slate-700 flex items-center gap-2"><Calendar size={14}/> Tanggal Jatuh Tempo</label>
                <input type="date" value={tglJatuhTempo} onChange={(e) => setTglJatuhTempo(e.target.value)} className="input bg-slate-50 border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900" />
              </div>
              <div>
                <label className="label text-slate-700 flex items-center gap-2"><BookOpen size={14}/> Jumlah Buku</label>
                <input 
                  type="number" 
                  min="1" 
                  max={book.stok_tersedia} 
                  value={jumlah} 
                  onChange={(e) => setJumlah(e.target.value)} 
                  className="input bg-slate-50 border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900"
                />
                <p className="text-xs text-slate-500 mt-1">Maksimal: {book.stok_tersedia} buku</p>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button onClick={() => setIsModalOpen(false)} className="btn-secondary flex-1 bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200">Batal</button>
              <button onClick={handleBorrow} disabled={submitting} className="btn-primary flex-1 bg-[#1E3A8A] hover:bg-blue-900 text-white">
                {submitting ? 'Memproses...' : 'Lanjutkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}