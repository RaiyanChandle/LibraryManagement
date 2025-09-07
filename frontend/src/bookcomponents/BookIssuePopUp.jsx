

import React, { useState, useEffect } from "react";
import axios from "axios";

const BookIssuePopUp = ({ onClose, onIssued, mode = 'issue' }) => {
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [bookSearch, setBookSearch] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [loading, setLoading] = useState(false);
  const [issueLoading, setIssueLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchMembers();
    if (mode === 'return') {
      setBooks([]);
      setBorrowedBooks([]);
    } else {
      fetchBooks();
    }
    // eslint-disable-next-line
  }, [mode]);

  useEffect(() => {
    if (mode === 'return' && selectedMember) {
      fetchBorrowedBooks(selectedMember._id);
    }
  }, [mode, selectedMember]);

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

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("librarian_token");
      const res = await axios.get("http://localhost:3000/api/librarian/books", {
        params: { limit: 1000, status: "available" },
        headers: { Authorization: `Bearer ${token}` },
      });
      setBooks((res.data.books || []).filter(b => b.status === "available"));
    } catch (err) {
      setError("Failed to load books");
    } finally {
      setLoading(false);
    }
  };

  const fetchBorrowedBooks = async (memberId) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("librarian_token");
      const res = await axios.get(`http://localhost:3000/api/librarian/members`, {
        params: { memberId },
        headers: { Authorization: `Bearer ${token}` },
      });
      const member = (res.data.members || []).find(m => m._id === memberId);
      setBorrowedBooks(member && member.borrowedBooks ? member.borrowedBooks : []);
    } catch (err) {
      setError("Failed to load borrowed books");
    } finally {
      setLoading(false);
    }
  };

  const handleIssue = async () => {
    if (!selectedMember || !selectedBook) return;
    setIssueLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("librarian_token");
      await axios.post(
        "http://localhost:3000/api/librarian/issue",
        { bookId: selectedBook._id, userId: selectedMember._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess("Book issued successfully!");
      setSelectedMember(null);
      setSelectedBook(null);
      fetchBooks(); // Reload available books
      if (onIssued) onIssued();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to issue book");
    } finally {
      setIssueLoading(false);
    }
  };

  const handleReturn = async () => {
    if (!selectedMember || !selectedBook) return;
    setIssueLoading(true);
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
      // Reload borrowed books for this member
      fetchBorrowedBooks(selectedMember._id);
      if (onIssued) onIssued();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to return book");
    } finally {
      setIssueLoading(false);
    }
  };

  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
      (m.memberId && m.memberId.toLowerCase().includes(memberSearch.toLowerCase()))
  );
  const filteredBooks = (mode === 'issue' ? books : borrowedBooks).filter(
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
        <h2 className="text-2xl font-bold text-gray-800 mb-4">{mode === 'issue' ? 'Issue Book' : 'Return Book'}</h2>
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
                  <col style={{width:'30%'}} />
                  <col style={{width:'50%'}} />
                  <col style={{width:'20%'}} />
                </colgroup>
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-3 py-2 text-left font-medium text-gray-700 whitespace-nowrap">Member ID</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-700 whitespace-nowrap">Name</th>
                    <th className="px-3 py-2 text-center font-medium text-gray-700 whitespace-nowrap">Select</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((member) => (
                    <tr key={member._id} className={selectedMember?._id === member._id ? "bg-gray-200" : "hover:bg-gray-50"}>
                      <td className="px-3 py-2 font-mono">{member.memberId}</td>
                      <td className="px-3 py-2">{member.name}</td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          className={`px-3 py-1 rounded border text-xs font-medium transition-all duration-150 ${selectedMember?._id === member._id ? 'bg-chartreuse-yellow-600 text-white border-chartreuse-yellow-700 shadow' : 'bg-white text-chartreuse-yellow-700 border-chartreuse-yellow-400 hover:bg-chartreuse-yellow-50 hover:border-chartreuse-yellow-600'}`}
                          onClick={() => setSelectedMember(member)}
                        >
                          {selectedMember?._id === member._id ? 'Selected' : 'Select'}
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
            <h3 className="text-lg font-semibold text-gray-700 mb-2">{mode === 'issue' ? 'Select Book (Available Only)' : 'Select Book to Return'}</h3>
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
                  <col style={{width:'30%'}} />
                  <col style={{width:'50%'}} />
                  <col style={{width:'20%'}} />
                </colgroup>
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-3 py-2 text-left font-medium text-gray-700 whitespace-nowrap">ISBN</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-700 whitespace-nowrap">Book Name</th>
                    <th className="px-3 py-2 text-center font-medium text-gray-700 whitespace-nowrap">Select</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBooks.map((book) => (
                    <tr key={book._id} className={selectedBook?._id === book._id ? "bg-gray-200" : "hover:bg-gray-50"}>
                      <td className="px-3 py-2 font-mono">{book.isbn}</td>
                      <td className="px-3 py-2">{book.title}</td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          className={`px-3 py-1 rounded border text-xs font-medium transition-all duration-150 ${selectedBook?._id === book._id ? 'bg-chartreuse-yellow-600 text-white border-chartreuse-yellow-700 shadow' : 'bg-white text-chartreuse-yellow-700 border-chartreuse-yellow-400 hover:bg-chartreuse-yellow-50 hover:border-chartreuse-yellow-600'}`}
                          onClick={() => setSelectedBook(book)}
                        >
                          {selectedBook?._id === book._id ? 'Selected' : 'Select'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredBooks.length === 0 && (
                    <tr><td colSpan={3} className="px-3 py-2 text-center text-gray-400">No books found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        {error && <div className="text-red-600 text-center mt-2">{error}</div>}
        {success && <div className="text-green-600 text-center mt-2">{success}</div>}
        <div className="flex justify-end gap-4 mt-4">
          <button
            className="px-5 py-2 bg-white text-gray-700 rounded border border-gray-300 text-base font-normal hover:bg-gray-100"
            onClick={onClose}
            disabled={issueLoading}
          >
            Cancel
          </button>
          <button
            className="px-5 py-2 bg-chartreuse-yellow-600 text-white rounded border border-chartreuse-yellow-700 text-base font-semibold hover:bg-chartreuse-yellow-700 hover:text-white disabled:bg-chartreuse-yellow-200 disabled:text-gray-400 transition-all"
            onClick={mode === 'issue' ? handleIssue : handleReturn}
            disabled={!selectedMember || !selectedBook || issueLoading}
          >
            {issueLoading ? (mode === 'issue' ? "Issuing..." : "Returning...") : (mode === 'issue' ? "Issue Book" : "Return Book")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookIssuePopUp;
