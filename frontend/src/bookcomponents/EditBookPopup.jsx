import React, { useState } from 'react';
import axios from 'axios';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { cn } from '../components/lib/utils';

const EditBookPopup = ({ book, isOpen, onClose, onBookUpdated }) => {
  const [form, setForm] = useState({
    title: book?.title || '',
    author: book?.author || '',
    isbn: book?.isbn || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen || !book) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('librarian_token');
      const res = await axios.put(
        `http://localhost:3000/api/librarian/books/${book._id}`,
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess(res.data.message || 'Book updated successfully!');
      if (onBookUpdated) onBookUpdated();
      setTimeout(() => onClose(), 800);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update book. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-8 relative flex flex-col gap-4 items-center">
        <button
          onClick={onClose}
          className="absolute top-3 right-4 text-xl text-chartreuse-yellow-700 hover:text-chartreuse-yellow-900"
        >
          &times;
        </button>
        <span className="text-lg font-bold text-chartreuse-yellow-700 mb-2">Edit Book</span>
        <form className="flex flex-col gap-4 w-full" onSubmit={handleSubmit}>
          <div>
            <Label htmlFor="title">Book Title</Label>
            <Input
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="author">Author</Label>
            <Input
              id="author"
              name="author"
              value={form.author}
              onChange={handleChange}
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="isbn">ISBN</Label>
            <Input
              id="isbn"
              name="isbn"
              value={form.isbn}
              onChange={handleChange}
              required
              className="mt-1"
            />
          </div>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          {success && <div className="text-green-600 text-sm">{success}</div>}
          <button
            type="submit"
            className={cn(
              'w-full py-2 rounded-md bg-chartreuse-yellow-500 hover:bg-chartreuse-yellow-400 text-chartreuse-yellow-950 font-semibold text-center transition-all duration-150 shadow-lg hover:shadow-xl',
              loading && 'opacity-60 cursor-not-allowed'
            )}
            disabled={loading}
          >
            {loading ? 'Updating...' : 'Update Book'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditBookPopup;
