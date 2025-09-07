import React, { useRef, useState } from 'react';
import axios from 'axios';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';

const IssueBook = () => {
  const [showQr, setShowQr] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const qrRef = useRef(null);
  const navigate = useNavigate();

  // Handle QR scan result
  const handleQrScan = async (decodedText) => {
    setShowQr(false);
    setError('');
    setSuccess('');
    try {
      const qrData = JSON.parse(decodedText);
      const bookId = qrData.bookId || qrData.book_id || qrData.id;
      if (!bookId) throw new Error('QR does not contain bookId.');
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:3000/api/user/borrowbook', { bookId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess('Book issued successfully!');
      setTimeout(() => {
        setSuccess('');
        navigate('/user/dashboard/borrowed');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to issue book.');
    }
  };

  // Start QR scanner
  const startQrScanner = () => {
    setShowQr(true);
    setTimeout(() => {
      if (qrRef.current) {
        const scanner = new Html5QrcodeScanner(
          qrRef.current.id,
          { fps: 10, qrbox: 250 },
          false
        );
        scanner.render(
          (decodedText) => {
            scanner.clear();
            handleQrScan(decodedText);
          },
          (error) => {}
        );
      }
    }, 500);
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Issue a Book</h2>
      <button
        className="mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        onClick={startQrScanner}
        type="button"
      >
        Scan Book QR to Issue
      </button>
      {showQr && (
        <div className="mb-4">
          <div ref={qrRef} id="qr-reader" style={{ width: 300 }} />
          <button onClick={() => setShowQr(false)} className="mt-2 px-3 py-1 bg-gray-400 text-white rounded">Cancel</button>
        </div>
      )}
      {error && <div className="text-red-600 mt-2">{error}</div>}
      {success && (
        <div className="text-green-600 font-semibold mt-4 text-center text-lg bg-green-100 p-4 rounded shadow">
          {success}
        </div>
      )}
    </div>
  );
};

export default IssueBook;
