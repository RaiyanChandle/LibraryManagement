import React, { useState } from "react";
import axios from "axios";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { cn } from "../../components/lib/utils";

const LibrarianSignupPage = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await axios.post("/api/librarian/signup", form);
      setSuccess(res.data.message || "Signup successful!");
      setForm({ name: "", email: "", password: "" });
    } catch (err) {
      setError(
        err.response?.data?.message || "An error occurred. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-chartreuse-yellow-50">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white border border-chartreuse-yellow-200 rounded-xl shadow-lg p-8 flex flex-col gap-6"
      >
        <h2 className="text-2xl font-bold text-chartreuse-yellow-700 mb-2 text-center">
          Librarian Signup
        </h2>
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            name="name"
            type="text"
            placeholder="Enter your name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Enter a password"
            value={form.password}
            onChange={handleChange}
            required
          />
        </div>
        {error && (
          <div className="text-red-600 text-sm text-center">{error}</div>
        )}
        {success && (
          <div className="text-green-700 text-sm text-center">{success}</div>
        )}
        <button
          type="submit"
          className={cn(
            "w-full py-2 rounded-md bg-chartreuse-yellow-500 hover:bg-chartreuse-yellow-400 text-chartreuse-yellow-950 font-semibold text-center transition-all duration-150 shadow-lg hover:shadow-xl shadow-[#728b00]/40 hover:shadow-[#728b00]/60",
            loading && "opacity-60 cursor-not-allowed"
          )}
          disabled={loading}
        >
          {loading ? "Signing up..." : "Sign Up"}
        </button>
      </form>
    </div>
  );
};

export default LibrarianSignupPage;
