import React, { useRef, useState } from 'react';
import { IconPrinter, IconDownload } from '@tabler/icons-react';
import html2canvas from 'html2canvas';

const QRCodePopup = ({ qrCode, bookTitle, isbn, onClose }) => {
  const qrRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    if (!qrRef.current) return;
    
    try {
      setIsDownloading(true);
      const canvas = await html2canvas(qrRef.current, {
        scale: 2, // Higher scale for better quality
        backgroundColor: null,
        logging: false
      });
      
      const link = document.createElement('a');
      link.download = `book_${isbn}_qr.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Error downloading QR code:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  if (!qrCode) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-800">Book #{isbn}</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        
        <div className="flex flex-col items-center mb-6">
          <div 
            ref={qrRef}
            className="bg-white p-4 rounded-lg border border-gray-200 mb-4 flex flex-col items-center"
          >
            <img 
              src={qrCode} 
              alt={`QR Code for ${bookTitle}`} 
              className="w-48 h-48 object-contain"
            />
            <p className="mt-2 text-sm text-gray-600 text-center max-w-xs break-words">
ISBN: {isbn}
            </p>
          </div>
          
          <div className="flex space-x-4">
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <IconDownload className="w-5 h-5 mr-2" />
              {isDownloading ? 'Downloading...' : 'Download'}
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center px-4 py-2 bg-chartreuse-yellow-600 text-white rounded-lg hover:bg-chartreuse-yellow-700 transition-colors"
            >
              <IconPrinter className="w-5 h-5 mr-2" />
              Print
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRCodePopup;
