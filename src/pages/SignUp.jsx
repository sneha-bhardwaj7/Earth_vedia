import { useState } from "react";

export default function SignUp() {
  const [number, setNumber] = useState("");

  const handleSignup = (e) => {
    e.preventDefault();
    if (number.length === 10 && /^[0-9]+$/.test(number)) {
      alert(`Signed up with mobile number: ${number}`);
    } else {
      alert("Please enter a valid 10-digit mobile number");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-orange-50">
      <form
        onSubmit={handleSignup}
        className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-orange-300"
      >
        <h2 className="text-3xl font-bold mb-6 text-center text-orange-600">
          Sign Up
        </h2>

        <label className="block mb-4">
          <span className="text-orange-700 font-medium">Mobile Number</span>
          <input
            type="text"
            maxLength={10}
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            className="mt-1 block w-full px-4 py-2 border border-orange-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="Enter 10-digit number"
          />
        </label>

        <button
          type="submit"
          className="w-full bg-orange-500 text-white py-2 px-4 rounded-xl hover:bg-orange-600 transition"
        >
          Sign Up
        </button>
      </form>
    </div>
  );
}
 