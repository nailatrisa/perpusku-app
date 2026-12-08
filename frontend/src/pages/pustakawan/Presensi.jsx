import React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, LogOut, Power, QrCode, UserCheck } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { scanApi, visitApi } from '../../api/endpoints';
import toast from 'react-hot-toast';

const formatJam = (value) => value
  ? new Date(value).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  : '-';

export default function Presensi() {
  const [scanning, setScanning] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const scannerRef = useRef(null);
  const lastScanRef = useRef({ code: '', time: 0 });

  const loadVisits = useCallback(async () => {
    try {
      const res = await visitApi.list();
      setVisits(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memuat daftar pengunjung');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVisits();
    return () => {
      const scanner = scannerRef.current;
      if (scanner) {
        scanner.stop()
          .then(() => scanner.clear())
          .catch((err) => console.error('Gagal menghentikan kamera presensi:', err));
      }
    };
  }, [loadVisits]);

  const processCode = async (code) => {
    if (processing) return;
    setProcessing(true);
    try {
      const scanned = await scanApi.user(code);
      const user = scanned.data.data.user;
      await visitApi.checkIn({ user_id: user.id });
      toast.success(`Presensi Masuk Berhasil: ${user.name}`);
      await loadVisits();
    } catch (err) {
      toast.error(err.response?.data?.message || 'QR anggota tidak dikenali');
    } finally {
      setProcessing(false);
    }
  };

  const onScanSuccess = (decodedText) => {
    const now = Date.now();
    if (decodedText === lastScanRef.current.code && now - lastScanRef.current.time < 3000) return;
    lastScanRef.current = { code: decodedText, time: now };
    processCode(decodedText);
  };

  const startScanner = async () => {
    try {
      const scanner = new Html5Qrcode('presensi-qr-reader');
      await scanner.start({ facingMode: 'environment' }, { fps: 10, qrbox: 250 }, onScanSuccess);
      scannerRef.current = scanner;
      setScanning(true);
    } catch (err) {
      toast.error('Gagal menyalakan kamera: ' + err.message);
    }
  };

  const stopScanner = async () => {
    if (!scannerRef.current) return;
    try {
      await scannerRef.current.stop();
      scannerRef.current.clear();
      scannerRef.current = null;
      setScanning(false);
    } catch (err) {
      toast.error('Gagal mematikan kamera: ' + err.message);
    }
  };

  const checkOut = async (visitId) => {
    try {
      await visitApi.checkOut({ visit_id: visitId });
      toast.success('Presensi keluar berhasil');
      await loadVisits();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memproses checkout');
    }
  };

  const handleManual = (event) => {
    event.preventDefault();
    const code = manualCode.trim();
    if (!code) return;
    processCode(code);
    setManualCode('');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-[#1E3A8A] rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <UserCheck size={26} /> Presensi Pengunjung
        </h2>
        <p className="text-violet-100 text-sm mt-1">Pindai QR kartu anggota untuk mencatat kunjungan hari ini</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="bg-white shadow-sm border border-slate-200 rounded-xl p-5 text-slate-800">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Camera size={18} className="text-[#1E3A8A]" /> Kamera
            </h3>
            <button onClick={scanning ? stopScanner : startScanner} className={`btn ${scanning ? 'btn-danger' : 'btn-primary bg-[#1E3A8A] hover:bg-blue-900 text-white'} text-xs`}>
              <Power size={14} /> {scanning ? 'Matikan' : 'Nyalakan'}
            </button>
          </div>
          <div id="presensi-qr-reader" className="rounded-lg overflow-hidden bg-black" style={{ minHeight: 300 }} />
          <form onSubmit={handleManual} className="mt-4 pt-4 border-t">
            <label htmlFor="presensi-manual-code" className="text-xs text-slate-600 font-semibold mb-2 block">Atau input kode anggota:</label>
            <div className="flex gap-2">
              <input
                id="presensi-manual-code"
                value={manualCode}
                onChange={(event) => setManualCode(event.target.value)}
                placeholder="QR / nomor kartu"
                className="input flex-1 text-sm bg-slate-50 border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900"
              />
              <button type="submit" disabled={processing} className="btn-primary bg-[#1E3A8A] hover:bg-blue-900 text-white text-xs disabled:opacity-60">
                {processing ? 'Memproses...' : 'Kirim'}
              </button>
            </div>
          </form>
        </section>

        <section className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 text-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2"><QrCode size={18} /> Pengunjung Hari Ini</h3>
            <span className="text-xs text-slate-500">{visits.length} pengunjung</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-xs uppercase text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 pr-3">Nama</th>
                  <th className="py-3 px-3">Jam Masuk</th>
                  <th className="py-3 px-3">Jam Keluar</th>
                  <th className="py-3 pl-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-slate-800">
                {visits.map((visit) => (
                  <tr key={visit.id} className="bg-white text-slate-800 hover:bg-slate-50 transition">
                    <td className="py-3 pr-3 font-medium text-slate-900">{visit.user_name}</td>
                    <td className="py-3 px-3 text-slate-600">{formatJam(visit.check_in)}</td>
                    <td className="py-3 px-3 text-slate-600">{formatJam(visit.check_out)}</td>
                    <td className="py-3 pl-3">
                      {visit.check_out ? (
                        <span className="text-xs rounded-full bg-emerald-100 text-emerald-700 px-2 py-1">Selesai</span>
                      ) : (
                        <button onClick={() => checkOut(visit.id)} className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700">
                          <LogOut size={14} /> Checkout
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {!loading && visits.length === 0 && (
                  <tr><td colSpan="4" className="py-8 text-center text-slate-500">Belum ada pengunjung hari ini</td></tr>
                )}
                {loading && (
                  <tr><td colSpan="4" className="py-8 text-center text-slate-500">Memuat daftar pengunjung...</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
