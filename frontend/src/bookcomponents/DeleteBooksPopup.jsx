import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconSearch, IconTrash } from '@tabler/icons-react';
import DeleteBookPopup from './DeleteBookPopup';

const ITEMS_PER_PAGE = 8;

const DeleteBooksPopup = ({ isOpen, onClose }) => {
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (isOpen) fetchBooks();
    // eslint-disable-next-line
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
      setError('Failed to load books. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (bookId) => {
    setDeleteLoading(bookId);
    try {
      const token = localStorage.getItem('librarian_token');
      await axios.delete(`http://localhost:3000/api/librarian/books/${bookId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMsg('Book deleted successfully!');
      fetchBooks();
    } catch (err) {
      setError('Failed to delete book.');
    } finally {
      setDeleteLoading(null);
      setShowDeletePopup(false);
      setSelectedBook(null);
      setTimeout(() => setSuccessMsg(''), 1200);
    }
  };

  const openDeletePopup = (book) => {
    setSelectedBook(book);
    setShowDeletePopup(true);
  };

  const closeDeletePopup = () => {
    setShowDeletePopup(false);
    setSelectedBook(null);
  };


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col" style={{ minHeight: '500px', maxHeight: '80vh' }}>
        <div className="p-6 border-b border-gray-200 flex-shrink-0 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Delete Books</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>
        <div className="p-4">
          <form onSubmit={e => { e.preventDefault(); fetchBooks(); }} className="relative mb-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search by title, author, or ISBN..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-chartreuse-yellow-500 focus:border-transparent"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              <IconSearch className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            </div>
          </form>
          {successMsg && <div className="text-green-600 mb-2">{successMsg}</div>}
          {error && <div className="text-red-600 mb-2">{error}</div>}
          <div className="overflow-x-auto h-[48vh]">
            {loading ? (
              <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-chartreuse-yellow-500"></div>
              </div>
            ) : (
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
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${book.status === 'available' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {book.status === 'available' ? 'Available' : 'Borrowed'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
  className="text-red-600 hover:text-red-900"
  onClick={() => openDeletePopup(book)}
  disabled={deleteLoading === book._id}
>
  {deleteLoading === book._id ? 'Deleting...' : <IconTrash className="h-5 w-5" />}
</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {/* Pagination */}
          <div className="flex justify-between items-center mt-4">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Previous
            </button>
            <span className="text-sm text-gray-700">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Next
            </button>
          </div>
          {/* DeleteBookPopup Modal */}
          {showDeletePopup && selectedBook && (
            <DeleteBookPopup
              isOpen={showDeletePopup}
              onClose={closeDeletePopup}
              loading={deleteLoading === selectedBook._id}
              onDelete={() => handleDelete(selectedBook._id)}
            />
          )}
        </div>
        {/* DeleteBookPopup Modal */}
        {showDeletePopup && selectedBook && (
          <DeleteBookPopup
            isOpen={showDeletePopup}
            onClose={closeDeletePopup}
            loading={deleteLoading === selectedBook._id}
            onDelete={() => handleDelete(selectedBook._id)}
            book={selectedBook}
          />
        )}
      </div>
    </div>
  );
}



export default DeleteBooksPopup;
