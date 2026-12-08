import React from 'react';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { bookApi } from '../../api/endpoints';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';

export default function ReadBook() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookApi.show(id)
      .then((res) => setBook(res.data.data))
      .catch(() => toast.error('Gagal memuat buku'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading />;
  if (!book) return <div className="text-center text-slate-700 mt-10">Buku tidak ditemukan</div>;

  // Perbaikan URL: Hanya tambahkan 'uploads/' saja, karena di database sudah ada 'books/'
  const pdfUrl = book.file_pdf ? `http://localhost:3000/uploads/${book.file_pdf}` : null;

  return (
    <div className="max-w-5xl mx-auto space-y-4 bg-slate-50">
      <div className="flex items-center justify-between">
        <Link to={`/user/catalog/${book.id}`} className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#1E3A8A] transition">
          <ArrowLeft size={16} /> Kembali ke Detail
        </Link>
        <span className="badge bg-blue-50 text-blue-800">{book.judul}</span>
      </div>

      {pdfUrl ? (
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden h-[80vh]">
          <iframe src={pdfUrl} className="w-full h-full border-0" title="Baca Buku" />
        </div>
      ) : (
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-16 text-center">
          <AlertCircle size={48} className="mx-auto mb-3 text-amber-500" />
          <p className="text-xl font-bold text-slate-900">PDF Belum Tersedia</p>
          <p className="text-slate-500">Pustakawan belum mengunggah file PDF untuk buku ini.</p>
        </div>
      )}
    </div>
  );
}