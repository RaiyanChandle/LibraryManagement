import React from "react";
import { useNavigate } from "react-router-dom";

const LandingPage = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-chartreuse-yellow-50">
      <div className="w-full max-w-md bg-white border border-chartreuse-yellow-200 rounded-xl shadow-lg p-8 flex flex-col items-center">
        <h1 className="text-3xl font-bold text-chartreuse-yellow-700 mb-2 text-center">
          Library Management System
        </h1>
        <p className="text-base text-chartreuse-yellow-900 mb-8 text-center">
          Efficiently organize, track, and manage your library resources.
        </p>
        <button
          className="w-full py-3 rounded-md bg-chartreuse-yellow-500 hover:bg-chartreuse-yellow-400 text-chartreuse-yellow-950 font-semibold text-center transition-all duration-150"
          onClick={() => navigate("/select-role")}
        >
          Get Started
        </button>
      </div>
    </div>
  );
};

export default LandingPage;
