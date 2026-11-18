import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { bookApi } from '../../api/endpoints';
import { getUploadUrl } from '../../utils/helpers';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';

export default function ReadBook() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookApi.show(id)
      .then((res) => setBook(res.data.data))
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Buku tidak ditemukan');
        navigate('/user/catalog');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <Loading />;
  if (!book) return null;

  const pdfUrl = getUploadUrl(book.file_pdf);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to={`/user/catalog/${book.id}`} className="inline-flex items-center gap-2 text-sm text-dark-300 hover:text-violet-400">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-2xl font-bold text-white mt-3 flex items-center gap-2">
            <BookOpen size={22} className="text-violet-400" /> {book.judul}
          </h1>
        </div>
      </div>
      {pdfUrl ? (
        <iframe
          src={pdfUrl}
          title={`Baca ${book.judul}`}
          className="w-full h-[80vh] rounded-xl border border-dark-700 bg-white"
        />
      ) : (
        <div className="card p-8 text-center text-dark-300">File PDF untuk buku ini belum tersedia.</div>
      )}
    </div>
  );
}
