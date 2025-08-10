// src/components/LoginPage.jsx

import { useState } from "react";

export default function Login() {
  const [number, setNumber] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    if (number.length === 10) {
      alert(`Logging in with mobile number: ${number}`);
    } else {
      alert("Please enter a valid 10-digit mobile number.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-orange-50">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-orange-300">
        <h2 className="text-2xl font-bold text-orange-600 text-center mb-6">
          Login with Mobile Number
        </h2>
        <form onSubmit={handleLogin}>
          <label className="block text-orange-700 mb-2 font-medium">
            Mobile Number
          </label>
          <input
            type="tel"
            maxLength={10}
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            className="w-full p-3 border-2 border-orange-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="Enter your 10-digit number"
          />

          <button
            type="submit"
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 mt-6 rounded-lg transition duration-300"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
