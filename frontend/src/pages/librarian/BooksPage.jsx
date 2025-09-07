import React, { useState, useEffect } from "react";
import { BentoGrid, BentoGridItem } from "../../components/ui/bento-grid";
import AddBook from "./AddBook";
import BookIssuePopUp from "../../bookcomponents/BookIssuePopUp";
import ViewBooksPopup from "../../bookcomponents/ViewBooksPopup";
import DeleteBooksPopup from "../../bookcomponents/DeleteBooksPopup";
import EditBooksPopup from "../../bookcomponents/EditBooksPopup";
import { IconBook2 } from "@tabler/icons-react";
import BookReturnPopUp from "../../bookcomponents/BookReturnPopUp";
import axios from "axios";

const booksActions = [
  {
    title: "Add Book",
    description: "Add a new book to the library collection.",
  },
  {
    title: "Issue Book",
    description: "Issue a book to a member.",
  },
  {
    title: "Return Book",
    description: "Process the return of a borrowed book.",
  },
  {
    title: "View/Search Book",
    description: "View or search for books in the library.",
  },
];


const BooksPage = () => {
  const [showAddBook, setShowAddBook] = useState(false);
  const [showBookActions, setShowBookActions] = useState(false);
  const [showDeleteBook, setShowDeleteBook] = useState(false);
  const [showEditBook, setShowEditBook] = useState(false);
  const [showBookIssuePopUp, setShowBookIssuePopUp] = useState(false);
  const [showReturnBookPopUp, setShowReturnBookPopUp] = useState(false);
  const [showViewBooks, setShowViewBooks] = useState(false);
  const [bookStats, setBookStats] = useState({
    totalBooks: 0,
    availableBooks: 0,
    issuedBooks: 0,
    issuedToday: 0
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookStats = async () => {
      try {
        const token = localStorage.getItem("librarian_token");
        const response = await axios.get("http://localhost:3000/api/librarian/books/stats", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setBookStats({
          totalBooks: response.data.totalBooks || 0,
          availableBooks: response.data.availableBooks || 0,
          issuedBooks: response.data.issuedBooks || 0,
          issuedToday: response.data.issuedToday || 0
        });
      } catch (err) {
        console.error("Error fetching book stats:", err);
        setError("Failed to load book statistics");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookStats();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    // Implement search functionality
    console.log("Searching for:", searchQuery);
  };

  return (
    <div className="flex flex-col items-center justify-center bg-chartreuse-yellow-50 py-12 px-4 md:px-12 min-h-0 h-full" style={{height: '100vh'}}>
      {/* Desktop (md+): BentoGrid */}
      <div className="hidden md:grid w-full max-w-5xl grid-cols-1 md:grid-cols-3 gap-6 flex-grow px-1">
        {/* Top row: 3 boxes */}
        <BentoGridItem
          title={
            <span className="flex flex-col gap-4">
              <span className="text-xl font-bold mb-1">Book Actions</span>
              <button
                className="flex items-center justify-center gap-3 w-full py-2 rounded-md bg-chartreuse-yellow-500 hover:bg-chartreuse-yellow-400 text-chartreuse-yellow-950 font-semibold text-left transition-all duration-150 shadow-lg"
                onClick={e => { e.stopPropagation(); setShowAddBook(true); }}
              >
                <IconBook2 className="h-5 w-5 shrink-0" />
                Add Book
              </button>
              <button
                className="flex items-center justify-center gap-3 w-full py-2 rounded-md bg-red-500/90 hover:bg-red-600 text-white font-semibold text-left transition-all duration-150 shadow-lg"
                onClick={e => { e.stopPropagation(); setShowDeleteBook(true); }}
              >
                {/* Trash SVG icon */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M1 7h22M10 3h4a2 2 0 012 2v2H8V5a2 2 0 012-2z" /></svg>
                Delete Book
              </button>
              <button
                className="flex items-center justify-center gap-3 w-full py-2 rounded-md bg-yellow-700 hover:bg-yellow-800 text-white font-semibold text-left transition-all duration-150 shadow-lg"
                onClick={e => { e.stopPropagation(); setShowEditBook(true); }}
              >
                {/* Edit SVG icon */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M11 5h2m-1 0v2m0 4v8m-4 4h8a2 2 0 002-2v-2a2 2 0 00-2-2H7a2 2 0 00-2 2v2a2 2 0 002 2z" /></svg>
                Edit Book
              </button>
            </span>
          }
          description={null}
          className="bg-chartreuse-yellow-100 border-chartreuse-yellow-300 shadow-lg w-full max-w-[95vw] md:max-w-none"
        />
        <BentoGridItem
          title={
            <span className="flex flex-col gap-4">
              <span className="text-xl font-bold mb-1">Issue Book</span>
              <div className="flex flex-col gap-2 text-sm">
                <span className="flex justify-between"><span>Books Issued:</span><span className="font-semibold">32</span></span>
                <span className="flex justify-between"><span>Books Available:</span><span className="font-semibold">68</span></span>
                <span className="flex justify-between"><span>Issued Today:</span><span className="font-semibold">5</span></span>
              </div>
              <button
                className="mt-4 flex items-center justify-center gap-2 w-full py-2 rounded-md bg-chartreuse-yellow-600 hover:bg-chartreuse-yellow-700 text-white font-semibold text-center transition-all duration-150 shadow-lg"
                onClick={e => { e.stopPropagation(); setShowBookIssuePopUp(true); }}
              >
                Issue Book
              </button>
            </span>
          }
          description={null}
          className="bg-chartreuse-yellow-200 border-chartreuse-yellow-400 shadow-lg"
        />
        <BentoGridItem
          title={<span className="flex flex-col gap-4">
            <span className="text-xl font-bold mb-1">Issue Book</span>
            <div className="flex flex-col gap-2 text-sm">
              <span className="flex justify-between"><span>Books Issued:</span><span className="font-semibold">32</span></span>
              <span className="flex justify-between"><span>Books Available:</span><span className="font-semibold">68</span></span>
              <span className="flex justify-between"><span>Issued Today:</span><span className="font-semibold">5</span></span>
            </div>
            <button
              className="mt-4 flex items-center justify-center gap-2 w-full py-2 rounded-md bg-chartreuse-yellow-600 hover:bg-chartreuse-yellow-700 text-white font-semibold text-center transition-all duration-150 shadow-lg"
              onClick={e => { e.stopPropagation(); setShowReturnBookPopUp(true); }}
            >
             Return Book
            </button>
          </span>}
          description={<span className="block mt-4">Process the return of a borrowed book.</span>}
          className="bg-chartreuse-yellow-100 border-chartreuse-yellow-300 shadow-lg"
        />
        <BentoGridItem
          title={
            <div className="flex flex-col gap-6 w-full h-full">
              <h3 className="text-2xl font-bold text-chartreuse-yellow-800 mb-2">Book Inventory</h3>
              
              {isLoading ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-chartreuse-yellow-500"></div>
                </div>
              ) : error ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-red-500 text-center">{error}</div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-chartreuse-yellow-50 p-4 rounded-lg border border-chartreuse-yellow-200 shadow-md">
                    <p className="text-sm text-chartreuse-yellow-600">Total Books</p>
                    <p className="text-2xl font-bold text-chartreuse-yellow-800">{bookStats.totalBooks}</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200 shadow-md">
                    <p className="text-sm text-green-600">Available</p>
                    <p className="text-2xl font-bold text-green-800">{bookStats.availableBooks}</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 shadow-md">
                    <p className="text-sm text-blue-600">Issued</p>
                    <p className="text-2xl font-bold text-blue-800">{bookStats.issuedBooks}</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 shadow-md">
                    <p className="text-sm text-purple-600">Issued Today</p>
                    <p className="text-2xl font-bold text-purple-800">{bookStats.issuedToday}</p>
                  </div>
                </div>
              )}
              
              <div className="mt-auto pt-4 flex justify-center">
                <button
                  className="px-8 py-2.5 bg-chartreuse-yellow-600 hover:bg-chartreuse-yellow-700 text-white font-medium rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  onClick={() => setShowViewBooks(true)}
                >
                  View All Books
                </button>
              </div>
            </div>
          }
          className="bg-chartreuse-yellow-50 border-chartreuse-yellow-200 shadow-lg md:col-span-3 p-6"
        />
      </div>
      {/* Mobile (below md): custom divs */}
      <div className="block md:hidden w-full flex flex-col gap-6 px-1">
        <div
          className="w-full rounded-xl border border-chartreuse-yellow-300 shadow-lg bg-chartreuse-yellow-100 p-5 flex flex-col gap-4 items-center cursor-pointer"
          onClick={() => setShowBookActions(true)}
        >
          <span className="text-xl font-bold mb-1">Book Actions</span>
        </div>
        <div className="w-full rounded-xl border border-chartreuse-yellow-400 shadow-lg bg-chartreuse-yellow-200 p-5 flex flex-col gap-4 items-center">
          <span className="text-lg font-semibold">Issue Book</span>
          <span className="text-neutral-700 text-center text-sm">Issue a book to a member.</span>
        </div>
        <div className="w-full rounded-xl border border-chartreuse-yellow-300 shadow-lg bg-chartreuse-yellow-100 p-5 flex flex-col gap-4 items-center">
          <span className="text-lg font-semibold">Return Book</span>
          <span className="text-neutral-700 text-center text-sm">Process the return of a borrowed book.</span>
        </div>
        <div className="w-full rounded-xl border border-chartreuse-yellow-200 shadow-lg bg-chartreuse-yellow-50 p-5 flex flex-col gap-4 items-center">
          <span className="text-lg font-semibold">View/Search Book</span>
          <span className="text-neutral-700 text-center text-sm">View or search for books in the library.</span>
        </div>
      </div>

      {/* Mobile Book Actions modal */}
      {showBookActions && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 md:hidden">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-xs p-8 relative flex flex-col gap-4 items-center">
            <button
              onClick={() => setShowBookActions(false)}
              className="absolute top-3 right-4 text-xl text-chartreuse-yellow-700 hover:text-chartreuse-yellow-900"
            >
              &times;
            </button>
            <span className="text-lg font-bold text-chartreuse-yellow-700 mb-2">Book Actions</span>
            <button
              className="flex items-center justify-center gap-3 w-full py-2 rounded-md bg-chartreuse-yellow-500 hover:bg-chartreuse-yellow-400 text-chartreuse-yellow-950 font-semibold text-center transition-all duration-150 shadow-lg"
              onClick={() => { setShowAddBook(true); setShowBookActions(false); }}
            >
              <IconBook2 className="h-5 w-5 shrink-0" />
              Add Book
            </button>
            <button
              className="flex items-center justify-center gap-3 w-full py-2 rounded-md bg-red-500/90 hover:bg-red-600 text-white font-semibold text-center transition-all duration-150 shadow-lg"
              onClick={() => { setShowDeleteBook(true); setShowBookActions(false); }}
            >
              {/* Trash SVG icon */}
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M1 7h22M10 3h4a2 2 0 012 2v2H8V5a2 2 0 012-2z" /></svg>
              Delete Book
            </button>
            <button
              className="flex items-center justify-center gap-3 w-full py-2 rounded-md bg-yellow-700 hover:bg-yellow-800 text-white font-semibold text-center transition-all duration-150 shadow-lg"
              onClick={() => { setShowEditBook(true); setShowBookActions(false); }}
            >
              {/* Edit SVG icon */}
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M11 5h2m-1 0v2m0 4v8m-4 4h8a2 2 0 002-2v-2a2 2 0 00-2-2H7a2 2 0 00-2 2v2a2 2 0 002 2z" /></svg>
              Edit Book
            </button>
          </div>
        </div>
      )}
      {/* Book Issue PopUp Modal */}
      {showBookIssuePopUp && (
        <BookIssuePopUp onClose={() => setShowBookIssuePopUp(false)} />
      )}
      {/* Book Return PopUp Modal */}
      {showReturnBookPopUp && (
        <BookReturnPopUp onClose={() => setShowReturnBookPopUp(false)} />
      )}
      {/* Add Book Modal */}
      {showAddBook && (
        <AddBook onClose={() => setShowAddBook(false)} />
      )}
      {/* Delete Book Placeholder */}
      {showDeleteBook && (
  <DeleteBooksPopup isOpen={showDeleteBook} onClose={() => setShowDeleteBook(false)} />
)}
      {/* Edit Book Placeholder */}
      {showEditBook && (
  <EditBooksPopup isOpen={showEditBook} onClose={() => setShowEditBook(false)} />
)}
      {/* View Books Popup */}
      <ViewBooksPopup 
        isOpen={showViewBooks}
        onClose={() => setShowViewBooks(false)}
        libraryId={localStorage.getItem("library_id")}
      />
    </div>
  );
};

export default BooksPage;
