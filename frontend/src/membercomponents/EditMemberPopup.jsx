import React, { useState } from 'react';
import axios from 'axios';

const EditMemberPopup = ({ isOpen, onClose, member, onMemberUpdated }) => {
  const [form, setForm] = useState({
    name: member?.name || '',
    email: member?.email || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen || !member) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('librarian_token');
      await axios.put(`http://localhost:3000/api/librarian/members/${member._id}`,
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess('Member updated successfully!');
      onMemberUpdated && onMemberUpdated();
    } catch (err) {
      setError('Failed to update member.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-8 relative flex flex-col gap-4 items-center">
        <span className="text-lg font-bold text-yellow-700 mb-2">Edit Member</span>
        <form className="w-full flex flex-col gap-4" onSubmit={handleSubmit}>
          <label className="text-base text-gray-700 font-semibold">Name
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-chartreuse-yellow-500"
              required
            />
          </label>
          <label className="text-base text-gray-700 font-semibold">Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-chartreuse-yellow-500"
              required
            />
          </label>

          {error && <div className="text-red-600 text-sm">{error}</div>}
          {success && <div className="text-green-600 text-sm">{success}</div>}
          <div className="flex gap-4 mt-2">
            <button
              type="submit"
              className="px-6 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditMemberPopup;
