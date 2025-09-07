import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconSearch, IconEdit, IconTrash, IconQrcode } from '@tabler/icons-react';
import QRCodePopup from './QRCodePopup';
import EditBookPopup from './EditBookPopup';
import DeleteBookPopup from './DeleteBookPopup';

const ITEMS_PER_PAGE = 8; // Show 8 books per page

const ViewBooksPopup = ({ isOpen, onClose, libraryId }) => {
  const [showEditBook, setShowEditBook] = useState(false);
  const [editBookData, setEditBookData] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteBookId, setDeleteBookId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedQR, setSelectedQR] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchBooks();
    }
  }, [isOpen, currentPage, searchQuery]);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('librarian_token');
      const response = await axios.get(`http://localhost:3000/api/librarian/books`, {
        params: {
          page: currentPage,
          limit: ITEMS_PER_PAGE,
          search: searchQuery || undefined,
        },
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setBooks(response.data.books);
      setTotalPages(Math.ceil(response.data.totalCount / ITEMS_PER_PAGE));
    } catch (err) {
      console.error('Error fetching books:', err);
      setError('Failed to load books. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page on new search
    fetchBooks();
  };

  const handleDelete = async (bookId) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        const token = localStorage.getItem('librarian_token');
        await axios.delete(`http://localhost:3000/api/librarian/books/${bookId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchBooks(); // Refresh the list
      } catch (err) {
        console.error('Error deleting book:', err);
        alert('Failed to delete book. Please try again.');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl h-[90vh] flex flex-col" style={{ minHeight: '700px', maxHeight: '90vh' }}>
        <div className="p-6 border-b border-gray-200 flex-shrink-0">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">Book Inventory</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
          
          <form onSubmit={handleSearch} className="relative mb-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Search by title, author, or ISBN..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-yellow-500 focus:border-transparent"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <IconSearch className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            </div>
          </form>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-chartreuse-yellow-500"></div>
            </div>
          ) : error ? (
            <div className="text-red-500 text-center p-8">{error}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ISBN No</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Book Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Author</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {books.map((book) => (
                    <tr key={book._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{book.isbn}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{book.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{book.author}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          book.status === 'available' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {book.status === 'available' ? 'Available' : 'Borrowed'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-3">
                          <button className="text-blue-600 hover:text-blue-900" onClick={() => { setEditBookData(book); setShowEditBook(true); }}>
                            <IconEdit className="h-5 w-5" />
                          </button>
                          <button 
                            className="text-red-600 hover:text-red-900"
                            onClick={() => { setDeleteBookId(book._id); setShowDeleteConfirm(true); }}
                          >
                            <IconTrash className="h-5 w-5" />
                          </button>
                          <button 
                            className="text-gray-600 hover:text-blue-600 transition-colors"
                            onClick={() => setSelectedQR({
                              qrCode: book.qrCode,
                              title: book.title,
                              isbn: book.isbn
                            })}
                          >
                            <IconQrcode className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          </div>
        </div>

        {/* Pagination */}
        <div className="bg-white px-6 py-3 flex-shrink-0 border-t border-gray-200">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(currentPage * ITEMS_PER_PAGE, books.length + ((currentPage - 1) * ITEMS_PER_PAGE))}
                </span>{' '}
                of <span className="font-medium">{books.length + ((currentPage - 1) * ITEMS_PER_PAGE)}</span> results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px w-full justify-center" aria-label="Pagination">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                >
                  <span className="sr-only">Previous</span>
                  &larr;
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        currentPage === pageNum
                          ? 'z-10 bg-chartreuse-yellow-50 border-chartreuse-yellow-500 text-chartreuse-yellow-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                >
                  <span className="sr-only">Next</span>
                  &rarr;
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
      
      {/* QR Code Popup */}
      {selectedQR && (
        <QRCodePopup
          qrCode={selectedQR.qrCode}
          bookTitle={selectedQR.title}
          isbn={selectedQR.isbn}
          onClose={() => setSelectedQR(null)}
        />
      )}
      {showEditBook && (
        <EditBookPopup
          book={editBookData}
          isOpen={showEditBook}
          onClose={() => setShowEditBook(false)}
          onBookUpdated={fetchBooks}
        />
      )}
      {showDeleteConfirm && (
        <DeleteBookPopup
          isOpen={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          loading={deleteLoading}
          onDelete={async () => {
            setDeleteLoading(true);
            await handleDelete(deleteBookId);
            setDeleteLoading(false);
            setShowDeleteConfirm(false);
          }}
          book={books.find(b => b._id === deleteBookId)}
        />
      )}
    </div>
  );
};

export default ViewBooksPopup;
