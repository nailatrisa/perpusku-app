import React from 'react';
import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import QRCode from 'react-qr-code';
import { reportApi } from '../../api/endpoints';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';
import './PrintLabels.css';

const LABELS_PER_PAGE = 20;

export default function PrintLabels() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportApi.books()
      .then((res) => setBooks(res.data.data || []))
      .catch((err) => toast.error(err.response?.data?.message || 'Gagal memuat daftar buku.'))
      .finally(() => setLoading(false));
  }, []);

  const pages = [];
  for (let index = 0; index < books.length; index += LABELS_PER_PAGE) {
    pages.push(books.slice(index, index + LABELS_PER_PAGE));
  }

  if (loading) return <Loading text="Memuat label QR..." />;

  return (
    <div className="space-y-5">
      <div className="print-controls flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-display">Cetak Label QR</h2>
          <p className="text-sm text-dark-400">{books.length} buku · maksimal 20 label per halaman A4</p>
        </div>
        <button onClick={() => window.print()} disabled={!books.length} className="btn-primary disabled:opacity-60">
          <Printer size={16} /> Cetak Label
        </button>
      </div>

      {!books.length ? (
        <div className="card p-12 text-center text-dark-400">Belum ada data buku untuk dicetak.</div>
      ) : (
        pages.map((page, pageIndex) => (
          <section key={pageIndex} className="print-sheet card p-4">
            <div className="print-labels-grid">
              {page.map((book) => (
                <article key={book.id} className="print-label rounded-lg border border-dark-700 bg-white p-3 flex flex-col items-center justify-center gap-1">
                  <QRCode value={String(book.qr_code)} size={105} level="M" className="print-label-qr" />
                  <p className="print-label-title text-center text-xs font-bold leading-tight text-dark-950 line-clamp-2">
                    {book.judul}
                  </p>
                  <p className="print-label-code text-center font-mono text-[9px] text-dark-700">{book.qr_code}</p>
                </article>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
