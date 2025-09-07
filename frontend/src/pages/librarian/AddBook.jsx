import React, { useState } from "react";
import axios from "axios";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { cn } from "../../components/lib/utils";

const AddBook = ({ onClose, onBookAdded }) => {
  const [form, setForm] = useState({
    title: "",
    author: "",
    isbn: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const token = localStorage.getItem("librarian_token");
      const res = await axios.post("http://localhost:3000/api/librarian/book", {
        ...form,
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSuccess(res.data.message || "Book added successfully!");
      setForm({ title: "", author: "", isbn: "" });
      if (onBookAdded) onBookAdded();
    } catch (err) {
      setError(
        err.response?.data?.message || "An error occurred. Please try again."
      );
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
          Add a New Book
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              type="text"
              placeholder="Book title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <Label htmlFor="author">Author</Label>
            <Input
              id="author"
              name="author"
              type="text"
              placeholder="Author name"
              value={form.author}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <Label htmlFor="isbn">ISBN</Label>
            <Input
              id="isbn"
              name="isbn"
              type="text"
              placeholder="ISBN number"
              value={form.isbn}
              onChange={handleChange}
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
            {loading ? "Adding..." : "Add Book"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddBook;
