import React from 'react';
import { useEffect, useState } from 'react';
import { Clock, ListChecks } from 'lucide-react';
import { reservationApi } from '../../api/endpoints';
import Loading from '../../components/Loading';
import toast from 'react-hot-toast';

const statusLabels = {
  menunggu: 'Menunggu',
  siap_diambil: 'Siap diambil',
  dibatalkan: 'Dibatalkan',
  selesai: 'Selesai',
};

const statusStyles = {
  menunggu: 'bg-amber-500/20 text-amber-300',
  siap_diambil: 'bg-emerald-500/20 text-emerald-300',
  dibatalkan: 'bg-rose-500/20 text-rose-300',
  selesai: 'bg-dark-700 text-dark-300',
};

export default function Reservasi() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reservationApi.list()
      .then((res) => setReservations(res.data.data))
      .catch((err) => toast.error(err.response?.data?.message || 'Gagal memuat antrean reservasi.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading text="Memuat antrean reservasi..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white font-display">Reservasi Buku</h2>
          <p className="text-sm text-dark-400">Daftar antrean reservasi anggota</p>
        </div>
        <div className="badge bg-primary-500/20 text-primary-300 px-4 py-2">
          <Clock size={14} /> {reservations.filter((item) => item.status === 'menunggu').length} menunggu
        </div>
      </div>

      <div className="card overflow-hidden">
        {reservations.length === 0 ? (
          <div className="p-16 text-center">
            <ListChecks size={40} className="mx-auto mb-3 text-dark-500" />
            <p className="font-semibold text-white">Belum ada reservasi</p>
            <p className="mt-1 text-sm text-dark-400">Antrean reservasi buku akan tampil di sini.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-dark-800/70 text-xs uppercase text-dark-400">
                <tr>
                  <th className="px-5 py-4">Anggota</th>
                  <th className="px-5 py-4">Judul Buku</th>
                  <th className="px-5 py-4">Status Antrean</th>
                  <th className="px-5 py-4">Waktu Reservasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800">
                {reservations.map((item) => (
                  <tr key={item.id} className="text-dark-200">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">{item.user_name}</p>
                      <p className="text-xs text-dark-400">{item.user_email}</p>
                    </td>
                    <td className="px-5 py-4 font-medium text-white">{item.book_judul}</td>
                    <td className="px-5 py-4">
                      <span className={`badge ${statusStyles[item.status] || 'bg-dark-700 text-dark-300'}`}>
                        {statusLabels[item.status] || item.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-dark-400">
                      {new Date(item.created_at).toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
