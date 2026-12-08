import React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { QrCode, Camera, Power, Check, RotateCcw, HandHelping, BookOpen, Keyboard, Calendar } from 'lucide-react';
import { scanApi, loanApi, bookApi } from '../../api/endpoints';
import toast from 'react-hot-toast';

export default function ScanQR() {
  const [scanning, setScanning] = useState(false);
  const [user, setUser] = useState(null);
  const [book, setBook] = useState(null);
  const [availableBooks, setAvailableBooks] = useState([]);
  const [manualCode, setManualCode] = useState('');
  
  // State untuk Tanggal
  const today = new Date().toISOString().split('T')[0];
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  const defaultJatuhTempo = nextWeek.toISOString().split('T')[0];

  const [tglPinjam, setTglPinjam] = useState(today);
  const [tglJatuhTempo, setTglJatuhTempo] = useState(defaultJatuhTempo);
  
  const [processing, setProcessing] = useState(false);
  
  const qrRef = useRef(null);
  const scannerRef = useRef(null);
  const lastScanRef = useRef({ code: '', time: 0 });

  useEffect(() => {
    fetchAvailableBooks();
    return () => stopScanner();
  }, []);

  const fetchAvailableBooks = async () => {
    try {
      const res = await bookApi.list({ limit: 1000 });
      const available = res.data.data.filter(b => b.stok_tersedia > 0);
      setAvailableBooks(available);
    } catch (err) {
      console.error('Gagal ambil buku:', err);
    }
  };

  const startScanner = async () => {
    try {
      const html5Qr = new Html5Qrcode('qr-reader');
      scannerRef.current = html5Qr;
      await html5Qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 250 },
        onScanSuccess
      );
      setScanning(true);
    } catch (err) {
      toast.error('Gagal nyalakan kamera: ' + err.message);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && scanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (e) {}
    }
    setScanning(false);
  };

  const onScanSuccess = (decodedText) => {
    const now = Date.now();
    if (decodedText === lastScanRef.current.code && now - lastScanRef.current.time < 3000) return;
    lastScanRef.current = { code: decodedText, time: now };
    processUserCode(decodedText);
  };

  const processUserCode = async (code) => {
    try {
      const res = await scanApi.user(code);
      if (res.data.success) {
        setUser(res.data.data);
        toast.success(`Anggota: ${res.data.data.user.name}`);
        stopScanner(); 
      }
    } catch (e) {
      toast.error('Kartu/QR tidak dikenali');
    }
  };

  const handleManual = () => {
    if (manualCode.trim()) {
      processUserCode(manualCode.trim());
      setManualCode('');
    }
  };

  const handlePilihBuku = (e) => {
    const bookId = e.target.value;
    if (!bookId) {
      setBook(null);
      return;
    }
    const selected = availableBooks.find(b => b.id.toString() === bookId);
    setBook(selected || null);
  };

  const handleProsesPinjam = async () => {
    if (!user) return toast.error('Identifikasi Anggota dulu!');
    if (!book) return toast.error('Pilih buku yang akan dipinjam!');
    if (!tglPinjam || !tglJatuhTempo) return toast.error('Tanggal pinjam & jatuh tempo wajib diisi!');
    
    setProcessing(true);
    try {
      const jam = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      
      // Kirim tanggal manual ke backend
      await loanApi.store({ 
        user_id: user.user.id, 
        book_id: book.id, 
        tanggal_pinjam: tglPinjam,
        tanggal_jatuh_tempo: tglJatuhTempo
      });
      
      toast.success(`Peminjaman berhasil diproses pukul ${jam}!`);
      setBook(null);
      fetchAvailableBooks();
      
      const res = await scanApi.user(user.user.no_kartu);
      if (res.data.success) setUser(res.data.data);
      
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memproses');
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setUser(null);
    setBook(null);
    setTglPinjam(today);
    setTglJatuhTempo(defaultJatuhTempo);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-[#1E3A8A] rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <QrCode size={26} /> Scan / Input Nomor Anggota
        </h2>
        <p className="text-blue-100 text-sm mt-1">Pindai kartu atau ketik nomor anggota, lalu pilih buku</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className={`bg-white shadow-sm rounded-xl text-slate-800 p-4 border-2 transition ${user ? 'border-emerald-500 bg-emerald-50' : 'border-[#1E3A8A]'}`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full text-white flex items-center justify-center font-bold ${user ? 'bg-emerald-500' : 'bg-[#1E3A8A]'}`}>
              {user ? <Check size={20} /> : '1'}
            </div>
            <div>
              <p className="font-bold text-slate-900 text-sm">Identifikasi Anggota</p>
              <p className="text-xs text-slate-500">{user ? user.user.name : 'Scan QR / Ketik No. Anggota'}</p>
            </div>
          </div>
        </div>
        <div className={`bg-white shadow-sm rounded-xl text-slate-800 p-4 border-2 transition ${book ? 'border-emerald-500 bg-emerald-50' : user ? 'border-[#1E3A8A]' : 'border-slate-200 opacity-50'}`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full text-white flex items-center justify-center font-bold ${book ? 'bg-emerald-500' : user ? 'bg-[#1E3A8A]' : 'bg-slate-300'}`}>
              {book ? <Check size={20} /> : '2'}
            </div>
            <div>
              <p className="font-bold text-slate-900 text-sm">Pilih Buku</p>
              <p className="text-xs text-slate-500">{book ? book.judul : 'Pilih dari dropdown'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Camera size={18} className="text-[#1E3A8A]" /> Kamera (QR)
            </h3>
            <button onClick={scanning ? stopScanner : startScanner} className={`btn ${scanning ? 'btn-danger' : 'btn-primary bg-[#1E3A8A] hover:bg-blue-900 text-white'} text-xs`}>
              <Power size={14} /> {scanning ? 'Matikan' : 'Nyalakan'}
            </button>
          </div>
          <div id="qr-reader" ref={qrRef} className="rounded-lg overflow-hidden bg-black" style={{ minHeight: 250 }} />
          
          <div className="mt-5 pt-5 border-t border-slate-200">
            <label className="label text-sm font-bold text-slate-700 flex items-center gap-2 mb-2">
              <Keyboard size={18} /> Kamera Rusak? Input Manual:
            </label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={manualCode} 
                onChange={(e) => setManualCode(e.target.value)} 
                placeholder="Ketik Nomor Anggota (Cth: PKU-2026-0001)" 
                className="input flex-1 text-sm font-mono bg-slate-50 border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900"
                onKeyDown={(e) => e.key === 'Enter' && handleManual()} 
              />
              <button onClick={handleManual} className="btn-primary bg-[#1E3A8A] hover:bg-blue-900 text-white text-sm px-6">Kirim</button>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 text-slate-800">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-slate-900">Proses Peminjaman</h3>
            {(user || book) && (
              <button onClick={reset} className="text-xs text-slate-500 hover:text-rose-600 flex items-center gap-1">
                <RotateCcw size={14} /> Reset
              </button>
            )}
          </div>

          {!user && (
            <div className="text-center py-10 text-slate-500">
              <QrCode size={48} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">Scan kartu atau ketik nomor anggota untuk memulai</p>
            </div>
          )}

          {user && (
            <div className="mb-4 p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-lg">
              <p className="text-xs text-emerald-600 font-semibold uppercase">Anggota Teridentifikasi</p>
              <p className="font-bold text-slate-900 text-lg">{user.user.name}</p>
              <p className="text-sm text-slate-600 font-mono mt-1">No. Anggota: <b>{user.user.no_kartu || '-'}</b></p>
            </div>
          )}

          {user && (
            <div className="space-y-4 pt-3 border-t">
              <div>
                <label className="label text-sm font-bold text-slate-700 flex items-center gap-2">
                  <BookOpen size={16} /> Pilih Buku yang Dipinjam
                </label>
                <select onChange={handlePilihBuku} value={book?.id || ''} className="input mt-1 bg-slate-50 border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900">
                  <option value="">-- Pilih Buku (Ketik untuk mencari) --</option>
                  {availableBooks.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.judul} (Stok: {b.stok_tersedia})
                    </option>
                  ))}
                </select>
              </div>

              {book && (
                <div className="p-3 bg-blue-50 rounded-lg flex items-center gap-3 mb-4">
                  <BookOpen className="text-blue-500" size={24} />
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{book.judul}</p>
                    <p className="text-xs text-slate-500">{book.penulis} - Stok tersedia: {book.stok_tersedia}</p>
                  </div>
                </div>
              )}

              {/* INPUT TANGGAL MANUAL */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label text-slate-700 text-xs flex items-center gap-1"><Calendar size={12}/> Tgl Pinjam</label>
                  <input 
                    type="date" 
                    value={tglPinjam} 
                    onChange={(e) => setTglPinjam(e.target.value)} 
                    className="input bg-slate-50 border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900"
                  />
                </div>
                <div>
                  <label className="label text-slate-700 text-xs flex items-center gap-1"><Calendar size={12}/> Jatuh Tempo</label>
                  <input 
                    type="date" 
                    value={tglJatuhTempo} 
                    onChange={(e) => setTglJatuhTempo(e.target.value)} 
                    className="input bg-slate-50 border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-900"
                  />
                </div>
              </div>

              <button onClick={handleProsesPinjam} disabled={processing || !book} className="btn-success w-full disabled:opacity-50 disabled:cursor-not-allowed py-3 mt-2">
                {processing ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : <HandHelping size={18} />}
                {processing ? 'Memproses...' : 'Proses Peminjaman'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}