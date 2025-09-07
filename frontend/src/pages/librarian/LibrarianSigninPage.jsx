import React, { useState } from "react";
import axios from "axios";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { cn } from "../../components/lib/utils";
import { useNavigate } from "react-router-dom";

const LibrarianSigninPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await axios.post("/api/librarian/signin", form);
      setSuccess(res.data.message || "Sign in successful!");
      if (res.data.token) {
        localStorage.setItem("librarian_token", res.data.token);
      }
      setForm({ email: "", password: "" });
      setTimeout(() => navigate("/librarian/dashboard"), 700);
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
          Librarian Sign In
        </h2>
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
            placeholder="Enter your password"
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
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
};

export default LibrarianSigninPage;
