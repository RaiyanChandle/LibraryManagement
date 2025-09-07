import React, { useState, useEffect } from "react";
import axios from "axios";

const BookReturnPopUp = ({ onClose, onReturned }) => {
  const [members, setMembers] = useState([]);
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [bookSearch, setBookSearch] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [loading, setLoading] = useState(false);
  const [returnLoading, setReturnLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchMembers();
  }, []);

  useEffect(() => {
    if (selectedMember) {
      fetchBorrowedBooks(selectedMember._id);
    } else {
      setBorrowedBooks([]);
    }
  }, [selectedMember]);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("librarian_token");
      const res = await axios.get("http://localhost:3000/api/librarian/members", {
        params: { limit: 1000 },
        headers: { Authorization: `Bearer ${token}` },
      });
      setMembers(res.data.members || []);
    } catch (err) {
      setError("Failed to load members");
    } finally {
      setLoading(false);
    }
  };

  const fetchBorrowedBooks = async (memberId) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("librarian_token");
      const res = await axios.get(`http://localhost:3000/api/librarian/member/${memberId}/borrowed`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBorrowedBooks(res.data.borrowedBooks || []);
    } catch (err) {
      setError("Failed to load borrowed books");
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async () => {
    if (!selectedMember || !selectedBook) return;
    setReturnLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("librarian_token");
      await axios.put(
        "http://localhost:3000/api/librarian/return",
        { bookId: selectedBook._id, userId: selectedMember._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess("Book returned successfully!");
      setSelectedBook(null);
      fetchBorrowedBooks(selectedMember._id);
      if (onReturned) onReturned();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to return book");
    } finally {
      setReturnLoading(false);
    }
  };

  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
      (m.memberId && m.memberId.toLowerCase().includes(memberSearch.toLowerCase()))
  );
  const filteredBooks = borrowedBooks.filter(
    (b) =>
      b.title.toLowerCase().includes(bookSearch.toLowerCase()) ||
      (b.isbn && b.isbn.toLowerCase().includes(bookSearch.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-5xl min-w-[900px] min-h-[700px] h-[700px] p-10 relative flex flex-col gap-8">
        <button
          onClick={onClose}
          className="absolute top-3 right-4 text-xl text-chartreuse-yellow-700 hover:text-chartreuse-yellow-900"
        >
          &times;
        </button>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Return Book</h2>
        <div className="flex flex-col md:flex-row gap-6">
          {/* Member Selection */}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Select Member</h3>
            <input
              type="text"
              className="w-full px-2 py-2 border border-gray-300 rounded mb-2 text-base"
              placeholder="Search by Member ID or Name"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
            />
            <div className="h-56 overflow-y-auto border rounded">
              <table className="min-w-full table-fixed text-base">
                <colgroup>
                  <col width="120" />
                  <col width="220" />
                  <col width="80" />
                </colgroup>
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-3 py-2 font-semibold">Member ID</th>
                    <th className="px-3 py-2 font-semibold">Name</th>
                    <th className="px-3 py-2 font-semibold">Select</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((m) => (
                    <tr key={m._id} className={selectedMember?._id === m._id ? "bg-chartreuse-yellow-100" : ""}>
                      <td className="px-3 py-2">{m.memberId}</td>
                      <td className="px-3 py-2">{m.name}</td>
                      <td className="px-3 py-2 text-center">
                        <button
                          className={`px-3 py-1 rounded ${selectedMember?._id === m._id ? "bg-chartreuse-yellow-600 text-white" : "bg-gray-200 text-gray-800"}`}
                          onClick={() => setSelectedMember(m)}
                        >
                          {selectedMember?._id === m._id ? "Selected" : "Select"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredMembers.length === 0 && (
                    <tr><td colSpan={3} className="px-3 py-2 text-center text-gray-400">No members found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          {/* Book Selection */}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Select Book to Return</h3>
            <input
              type="text"
              className="w-full px-2 py-2 border border-gray-300 rounded mb-2 text-base"
              placeholder="Search by ISBN or Book Name"
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
            />
            <div className="h-56 overflow-y-auto border rounded">
              <table className="min-w-full table-fixed text-base">
                <colgroup>
                  <col width="120" />
                  <col width="220" />
                  <col width="80" />
                </colgroup>
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-3 py-2 font-semibold">ISBN</th>
                    <th className="px-3 py-2 font-semibold">Title</th>
                    <th className="px-3 py-2 font-semibold">Select</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBooks.map((b) => (
                    <tr key={b._id} className={selectedBook?._id === b._id ? "bg-chartreuse-yellow-100" : ""}>
                      <td className="px-3 py-2">{b.isbn}</td>
                      <td className="px-3 py-2">{b.title}</td>
                      <td className="px-3 py-2 text-center">
                        <button
                          className={`px-3 py-1 rounded ${selectedBook?._id === b._id ? "bg-chartreuse-yellow-600 text-white" : "bg-gray-200 text-gray-800"}`}
                          onClick={() => setSelectedBook(b)}
                        >
                          {selectedBook?._id === b._id ? "Selected" : "Select"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredBooks.length === 0 && (
                    <tr><td colSpan={3} className="px-3 py-2 text-center text-gray-400">No borrowed books found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-4 mt-4">
          <button
            className="px-5 py-2 bg-white text-gray-700 rounded border border-gray-300 text-base font-normal hover:bg-gray-100"
            onClick={onClose}
            disabled={returnLoading}
          >
            Cancel
          </button>
          <button
            className="px-5 py-2 bg-chartreuse-yellow-600 text-white rounded border border-chartreuse-yellow-700 text-base font-semibold hover:bg-chartreuse-yellow-700 hover:text-white disabled:bg-chartreuse-yellow-200 disabled:text-gray-400 transition-all"
            onClick={handleReturn}
            disabled={!selectedMember || !selectedBook || returnLoading}
          >
            {returnLoading ? "Returning..." : "Return Book"}
          </button>
        </div>
        {error && <div className="text-red-600 text-center mt-2">{error}</div>}
        {success && <div className="text-green-600 text-center mt-2">{success}</div>}
      </div>
    </div>
  );
};

export default BookReturnPopUp;
