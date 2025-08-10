"use client"; // Added "use client" directive at the very top

import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../config/firebase";
import { useAuth } from "../components/contexts/AuthContext";
import AddressPage from "./AddressPage";
import Wishlist from "./Wishlist";
import OrdersPage from "./OrderPage";

export default function UserProfile() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const [activeSection, setActiveSection] = useState(
    queryParams.get("section") || "profile"
  );

  const [profile, setProfile] = useState({
    name: "",
    phone: "",
    gender: "",
    photoURL: "",
  });
  const [originalProfile, setOriginalProfile] = useState({});
  const [editing, setEditing] = useState({
    name: false,
    phone: false,
    gender: false,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      loadProfile();
    }
  }, [currentUser]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const userRef = doc(db, "user", currentUser.uid);
      const docSnap = await getDoc(userRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setProfile((prev) => ({
          ...prev,
          name: data.name || "",
          phone: data.phone || "",
          gender: data.gender || "",
          photoURL: data.photoURL || "",
        }));
        setOriginalProfile(data);
      }
    } catch (error) {
      toast.error("Failed to load profile");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const onFileSelected = async (e) => {
    const file = e.target.files[0];
    if (!file || !currentUser) return;

    setLoading(true);
    try {
      const filePath = `user/${currentUser.uid}/profile.jpg`;
      const fileRef = ref(storage, filePath);

      await uploadBytes(fileRef, file);
      const downloadURL = await getDownloadURL(fileRef);

      const userRef = doc(db, "user", currentUser.uid);
      await setDoc(userRef, { photoURL: downloadURL }, { merge: true });

      setProfile((prev) => ({ ...prev, photoURL: downloadURL }));
      toast.success("Profile photo updated!");
    } catch (error) {
      toast.error("Failed to upload photo");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const editField = (field) => {
    setEditing((prev) => ({
      ...prev,
      [field]: true,
    }));
  };

  const isAnyEditing = () => {
    return Object.values(editing).some((value) => value);
  };

  const cancelEdit = () => {
    setProfile(originalProfile);
    setEditing({
      name: false,
      phone: false,
      gender: false,
    });
  };

  const saveProfile = async () => {
    if (!currentUser) return;

    setLoading(true);
    try {
      const userRef = doc(db, "user", currentUser.uid);
      await setDoc(userRef, profile, { merge: true });

      toast.success("Profile updated successfully!");
      setOriginalProfile(profile);
      setEditing({
        name: false,
        phone: false,
        gender: false,
      });
    } catch (error) {
      toast.error("Failed to update profile");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const switchSection = (section) => {
    setActiveSection(section);
    navigate(`?section=${section}`, { replace: true });
  };

  if (!currentUser) {
    navigate("/login");
    return null;
  }

  if (loading && activeSection === "profile") {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-[#E8F5E9] to-[#F1F8E9]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#3CA047]"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row font-sans min-h-screen mt-0 bg-gradient-to-br from-[#E8F5E9] to-[#F1F8E9]">
      {/* Sidebar */}
      <div className="w-full lg:w-80 bg-white shadow-xl rounded-r-2xl lg:rounded-r-3xl transition-all duration-300">
        <div className="px-8 py-6 bg-gradient-to-r from-[#3CA047] to-[#78D184] text-white rounded-tr-2xl lg:rounded-tr-3xl shadow-md">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/30 rounded-full flex items-center justify-center border border-white/50 animate-pulse-slow">
              <span className="text-xl font-bold">
                {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-bold drop-shadow-sm">Hello!</h2>
              <p className="text-[#DCE7D0] text-sm">
                {profile.name || "User"}
              </p>
            </div>
          </div>
        </div>

        <nav className="py-4">
          <ul className="space-y-2">
            <li>
              <button
                onClick={() => switchSection("profile")}
                className={`w-full text-left px-8 py-4 transition-all duration-300 flex items-center space-x-3 text-lg font-medium group
                  ${
                    activeSection === "profile"
                      ? "bg-[#E8F5E9] text-[#3CA047] border-r-4 border-[#3CA047] font-semibold shadow-inner-right"
                      : "text-gray-700 hover:bg-[#F1F8E9] hover:text-[#3CA047]"
                  }`}
              >
                <svg
                  className="w-6 h-6 group-hover:scale-110 transition-transform duration-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span>Profile Information</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => switchSection("address")}
                className={`w-full text-left px-8 py-4 transition-all duration-300 flex items-center space-x-3 text-lg font-medium group
                  ${
                    activeSection === "address"
                      ? "bg-[#E8F5E9] text-[#3CA047] border-r-4 border-[#3CA047] font-semibold shadow-inner-right"
                      : "text-gray-700 hover:bg-[#F1F8E9] hover:text-[#3CA047]"
                  }`}
              >
                <svg
                  className="w-6 h-6 group-hover:scale-110 transition-transform duration-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span>Manage Addresses</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => switchSection("orders")}
                className={`w-full text-left px-8 py-4 transition-all duration-300 flex items-center space-x-3 text-lg font-medium group
                  ${
                    activeSection === "orders" // Corrected from "order" to "orders"
                      ? "bg-[#E8F5E9] text-[#3CA047] border-r-4 border-[#3CA047] font-semibold shadow-inner-right"
                      : "text-gray-700 hover:bg-[#F1F8E9] hover:text-[#3CA047]"
                  }`}
              >
                <svg
                  className="w-6 h-6 group-hover:scale-110 transition-transform duration-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
                <span>Orders</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => switchSection("wishlist")}
                className={`w-full text-left px-8 py-4 transition-all duration-300 flex items-center space-x-3 text-lg font-medium group
                  ${
                    activeSection === "wishlist"
                      ? "bg-[#E8F5E9] text-[#3CA047] border-r-4 border-[#3CA047] font-semibold shadow-inner-right"
                      : "text-gray-700 hover:bg-[#F1F8E9] hover:text-[#3CA047]"
                  }`}
              >
                <svg
                  className="w-6 h-6 group-hover:scale-110 transition-transform duration-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
                <span>Wishlist</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>

      {/* Main Section */}
      <div className="flex-1 p-6 lg:p-8 animate-fade-in-up">
        {/* Profile Info */}
        {activeSection === "profile" && (
          <div className="bg-white rounded-2xl shadow-xl p-8 transform hover:scale-[1.005] transition-transform duration-300">
            <div className="flex items-center space-x-4 mb-8 border-b pb-4 border-gray-100">
              <div className="w-2 h-8 bg-gradient-to-b from-[#3CA047] to-[#78D184] rounded-full"></div>
              <h2 className="text-3xl font-bold text-gray-800">
                Profile Information
              </h2>
            </div>

            {/* Profile Image */}
            <div className="flex justify-center mb-8">
              <label className="relative cursor-pointer group">
                <input
                  type="file"
                  onChange={onFileSelected}
                  accept="image/*"
                  className="hidden"
                />
                <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-[#E8F5E9] to-[#F1F8E9] border-4 border-[#78D184] flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-105">
                  {profile.photoURL ? (
                    <img
                      src={profile.photoURL || "/placeholder.svg"}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center">
                      <svg
                        className="w-8 h-8 text-[#3CA047] mx-auto mb-2 opacity-80"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                      <span className="text-[#3CA047] text-sm font-medium">
                        Upload Photo
                      </span>
                    </div>
                  )}
                </div>
                <div className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </div>
              </label>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveProfile();
              }}
              className="space-y-6"
            >
              {/* Name */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                    <svg
                      className="w-4 h-4 text-[#3CA047]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    <span>Full Name</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => editField("name")}
                    className="text-[#3CA047] text-sm font-semibold hover:text-[#2A7D37] transition-colors duration-200 flex items-center space-x-1"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                    <span>Edit</span>
                  </button>
                </div>
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleInputChange}
                  readOnly={!editing.name}
                  className={`w-full border-2 px-4 py-3 rounded-lg transition-all duration-200 focus:outline-none ${
                    editing.name
                      ? "border-[#78D184] bg-white focus:border-[#3CA047] focus:ring-2 focus:ring-[#A7D9A7]"
                      : "border-gray-200 bg-gray-100 cursor-not-allowed"
                  }`}
                  placeholder="Enter your full name"
                />
              </div>

              {/* Phone */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                    <svg
                      className="w-4 h-4 text-[#3CA047]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                    <span>Mobile Number</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => editField("phone")}
                    className="text-[#3CA047] text-sm font-semibold hover:text-[#2A7D37] transition-colors duration-200 flex items-center space-x-1"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                    <span>Edit</span>
                  </button>
                </div>
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleInputChange}
                  readOnly={!editing.phone}
                  className={`w-full border-2 px-4 py-3 rounded-lg transition-all duration-200 focus:outline-none ${
                    editing.phone
                      ? "border-[#78D184] bg-white focus:border-[#3CA047] focus:ring-2 focus:ring-[#A7D9A7]"
                      : "border-gray-200 bg-gray-100 cursor-not-allowed"
                  }`}
                  placeholder="Enter your mobile number"
                />
              </div>

              {/* Gender */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                <div className="flex justify-between items-center mb-4">
                  <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                    <svg
                      className="w-4 h-4 text-[#3CA047]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                      />
                    </svg>
                    <span>Your Gender</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => editField("gender")}
                    className="text-[#3CA047] text-sm font-semibold hover:text-[#2A7D37] transition-colors duration-200 flex items-center space-x-1"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                    <span>Edit</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {["male", "female", "other"].map((gender) => (
                    <label
                      key={gender}
                      className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                        profile.gender === gender
                          ? "border-[#3CA047] bg-[#E8F5E9] shadow-md"
                          : "border-gray-200 bg-white hover:border-[#78D184]"
                      } ${!editing.gender ? "cursor-not-allowed opacity-60" : ""}`}
                    >
                      <input
                        type="radio"
                        disabled={!editing.gender}
                        name="gender"
                        value={gender}
                        checked={profile.gender === gender}
                        onChange={handleInputChange}
                        className="mr-3 text-[#3CA047] focus:ring-[#3CA047] focus:ring-offset-0 transition-colors duration-200"
                      />
                      <span className="font-medium capitalize text-gray-800">
                        {gender}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Save / Cancel */}
              {isAnyEditing() && (
                <div className="flex flex-col sm:flex-row justify-end gap-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-all duration-200 transform hover:-translate-y-0.5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-[#3CA047] to-[#78D184] hover:from-[#2A7D37] hover:to-[#57C769] text-white px-8 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2 transform hover:-translate-y-0.5"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span>Save Changes</span>
                  </button>
                </div>
              )}
            </form>
          </div>
        )}

        {/* Address Section */}
        {activeSection === "address" && <AddressPage />}
        {activeSection === "orders" && <OrdersPage />}
        {activeSection === "wishlist" && <Wishlist />}
      </div>
      {/* Custom styles for animations if not already in your global CSS */}
      <style jsx>{`
        @keyframes pulse-slow {
          0%,
          100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.05);
            opacity: 0.8;
          }
        }
        .animate-pulse-slow {
          animation: pulse-slow 2s infinite ease-in-out;
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
        }

        .shadow-inner-right {
          box-shadow: inset -4px 0 6px -1px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
}