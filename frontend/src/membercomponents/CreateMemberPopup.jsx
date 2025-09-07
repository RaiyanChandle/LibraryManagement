import React, { useState } from 'react';
import axios from 'axios';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { cn } from '../components/lib/utils';

const CreateMemberPopup = ({ onClose, onMemberCreated }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('librarian_token');
      const res = await axios.post('http://localhost:3000/api/librarian/members', {
        name, email, password
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess(res.data.message || "Member created successfully!");
      setName("");
      setEmail("");
      setPassword("");
      if (onMemberCreated) onMemberCreated(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-4 text-xl text-chartreuse-yellow-700 hover:text-chartreuse-yellow-900"
        >
          &times;
        </button>
        <h2 className="text-2xl font-bold text-chartreuse-yellow-700 mb-4 text-center">
          Add a New Member
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="Member name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="Email address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <div className="text-red-600 text-sm text-center">{error}</div>}
          {success && <div className="text-green-700 text-sm text-center">{success}</div>}
          <button
            type="submit"
            className={cn(
              "w-full py-2 rounded-md bg-chartreuse-yellow-500 hover:bg-chartreuse-yellow-400 text-chartreuse-yellow-950 font-semibold text-center transition-all duration-150 shadow-lg hover:shadow-xl shadow-[#728b00]/40 hover:shadow-[#728b00]/60",
              loading && "opacity-60 cursor-not-allowed"
            )}
            disabled={loading}
          >
            {loading ? "Creating..." : "Add Member"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateMemberPopup;
