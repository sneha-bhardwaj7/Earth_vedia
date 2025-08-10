"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore"
import { db } from "../config/firebase"
import { useAuth } from "../components/contexts/AuthContext"
import {
  MapPin,
  Home,
  Building,
  Check,
  Edit,
  Trash2,
  X,
  Mail,
  Phone,
  Package,
  AlertCircle,
  Loader2,
  Plus,
  Save,
  Navigation,
} from "lucide-react"

export default function AddressPage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [editingId, setEditingId] = useState("")
  const [pincodeCities, setPincodeCities] = useState([])
  const [showLocationModal, setShowLocationModal] = useState(false)
  const [isFetchingLocation, setIsFetchingLocation] = useState(false)
  const [resolvedLocation, setResolvedLocation] = useState("")
  const [locationError, setLocationError] = useState("")
  const [fetchedCoords, setFetchedCoords] = useState(null)
  const [formData, setFormData] = useState({
    name: "",
    lastname: "",
    email: "",
    city: "",
    pinCode: "",
    number: "",
    address: "",
    state: "",
    addressType: "",
  })

  useEffect(() => {
    if (currentUser) {
      fetchAddresses()
    }
  }, [currentUser])

  const fetchAddresses = async () => {
    setLoading(true)
    try {
      const userRef = doc(db, "user", currentUser.uid)
      const docSnap = await getDoc(userRef)
      if (docSnap.exists()) {
        setAddresses(docSnap.data().addresses || [])
      }
    } catch (error) {
      toast.error("Failed to load addresses")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const toggleForm = () => {
    setShowForm(!showForm)
    if (!showForm) {
      resetForm()
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      lastname: "",
      email: "",
      city: "",
      pinCode: "",
      number: "",
      address: "",
      state: "",
      addressType: "",
    })
    setEditMode(false)
    setEditingId("")
    setPincodeCities([])
  }

  const validateForm = () => {
    if (!formData.name) {
      toast.error("First name is required")
      return false
    }
    if (!formData.lastname) {
      toast.error("Last name is required")
      return false
    }
    if (!formData.email || !/^\S+@\S+\.\S+$/.test(formData.email)) {
      toast.error("Valid email is required")
      return false
    }
    if (!formData.pinCode || !/^\d{6}$/.test(formData.pinCode)) {
      toast.error("Valid 6-digit PIN code is required")
      return false
    }
    if (!formData.number || !/^\d{10}$/.test(formData.number)) {
      toast.error("Valid 10-digit phone number is required")
      return false
    }
    if (!formData.address) {
      toast.error("Address is required")
      return false
    }
    if (!formData.addressType) {
      toast.error("Address type is required")
      return false
    }
    return true
  }

  const saveAddress = async () => {
    if (!validateForm()) return
    setLoading(true)
    try {
      const userRef = doc(db, "user", currentUser.uid)
      const docSnap = await getDoc(userRef)
      const currentAddresses = docSnap.exists() ? docSnap.data().addresses || [] : []

      const addressId = editMode ? editingId : Date.now().toString()
      const newAddress = {
        ...formData,
        id: addressId,
        isDefault: editMode ? addresses.find((a) => a.id === editingId)?.isDefault : currentAddresses.length === 0,
      }

      const updatedAddresses = editMode
        ? currentAddresses.map((addr) => (addr.id === editingId ? newAddress : addr))
        : [...currentAddresses.map((a) => ({ ...a, isDefault: false })), newAddress]

      await setDoc(userRef, { addresses: updatedAddresses }, { merge: true })
      toast.success(editMode ? "Address updated!" : "Address added!")
      setAddresses(updatedAddresses)
      toggleForm()
    } catch (error) {
      toast.error("Error saving address")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const editAddress = (addr) => {
    setFormData({
      name: addr.name,
      lastname: addr.lastname,
      email: addr.email,
      city: addr.city,
      pinCode: addr.pinCode,
      number: addr.number,
      address: addr.address,
      state: addr.state,
      addressType: addr.addressType,
    })
    setEditMode(true)
    setEditingId(addr.id)
    setPincodeCities([{ Name: addr.city, State: addr.state }])
    setShowForm(true)
  }

  const deleteAddress = async (addr) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return
    setLoading(true)
    try {
      const userRef = doc(db, "user", currentUser.uid)
      const docSnap = await getDoc(userRef)
      if (!docSnap.exists()) return

      const updatedAddresses = docSnap.data().addresses.filter((a) => a.id !== addr.id)

      if (addr.isDefault && updatedAddresses.length > 0) {
        updatedAddresses[0].isDefault = true
      }

      await updateDoc(userRef, { addresses: updatedAddresses })
      toast.success("Address deleted")
      setAddresses(updatedAddresses)
    } catch (error) {
      toast.error("Error deleting address")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const setDefaultAddress = async (selectedAddr) => {
    setLoading(true)
    try {
      const userRef = doc(db, "user", currentUser.uid)
      const updatedAddresses = addresses.map((a) => ({
        ...a,
        isDefault: a.id === selectedAddr.id,
      }))
      await updateDoc(userRef, { addresses: updatedAddresses })
      toast.success("Default address updated")
      setAddresses(updatedAddresses)
    } catch (error) {
      toast.error("Failed to update default address")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const checkPincode = async () => {
    const pincode = formData.pinCode
    if (pincode.length !== 6 || isNaN(Number(pincode))) {
      toast.error("Invalid PIN code")
      setFormData((prev) => ({ ...prev, city: "", state: "" }))
      return
    }
    setLoading(true)
    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`)
      const data = await response.json()
      if (data[0]?.Status === "Success" && data[0]?.PostOffice?.length) {
        setPincodeCities(data[0].PostOffice)
        const info = data[0].PostOffice[0]
        setFormData((prev) => ({
          ...prev,
          city: info.Name || "",
          state: info.State || "",
          pinCode: pincode || "",
        }))
      } else {
        toast.error("No data found for PIN")
      }
    } catch (error) {
      toast.error("Error fetching PIN data")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const onCityChange = (cityName) => {
    const selected = pincodeCities.find((p) => p.Name === cityName)
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        city: selected.Name,
        state: selected.State,
      }))
    }
  }

  const openLocationModal = () => {
    setShowLocationModal(true)
    setIsFetchingLocation(true)
    setResolvedLocation("")
    setLocationError("")
    getCurrentLocation()
  }

  const closeLocationModal = () => {
    setShowLocationModal(false)
  }

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setIsFetchingLocation(false)
      setLocationError("Geolocation is not supported")
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        setFetchedCoords({ lat, lng })
        reverseGeocode(lat, lng)
      },
      (err) => {
        setIsFetchingLocation(false)
        setLocationError("Unable to fetch location")
        toast.error("Please enable location services in your browser settings.")
      },
    )
  }

  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`)
      const data = await response.json()
      const address = data.address
      setResolvedLocation(`${address.road || ""}, ${address.city || address.town || ""}, ${address.postcode || ""}`)
    } catch (error) {
      setLocationError("Could not fetch address from location")
      console.error(error)
    } finally {
      setIsFetchingLocation(false)
    }
  }

  const useLocationData = () => {
    if (!fetchedCoords || !resolvedLocation) return
    const addressParts = resolvedLocation.split(",")
    setFormData((prev) => ({
      ...prev,
      address: addressParts.slice(0, -2).join(",").trim(),
      city: addressParts[addressParts.length - 2]?.trim() || "",
      pinCode: addressParts[addressParts.length - 1]?.trim() || "",
    }))
    closeLocationModal()
  }

  if (!currentUser) {
    navigate("/login")
    return null
  }

  if (loading && !showForm) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-b from-[#3CA047] to-[#78D184]">
        <div className="text-center bg-white rounded-2xl p-8 shadow-2xl">
          <Loader2 className="animate-spin h-16 w-16 text-[#3CA047] mx-auto mb-4" />
          <p className="text-[#3CA047] font-semibold text-lg">Loading your saved addresses...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#3CA047] to-[#78D184] font-sans">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in-down">
          <h1 className="text-5xl font-extrabold text-white mb-4 tracking-tight drop-shadow-lg">
            Your Delivery Locations
          </h1>
          <p className="text-lg text-white/90 max-w-2xl mx-auto drop-shadow">
            Effortlessly manage your addresses for seamless and quick deliveries.
          </p>
        </div>

        {/* Add New Address Button */}
        <div className="mb-10 text-center animate-fade-in-up">
          <button
            onClick={toggleForm}
            className={`inline-flex items-center justify-center gap-3 px-10 py-4 rounded-full font-bold text-lg shadow-xl transition-all duration-300 transform hover:scale-105 ${
              showForm
                ? "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white"
                : "bg-white hover:bg-gray-50 text-[#3CA047] shadow-2xl"
            }`}
          >
            {showForm ? <X className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
            <span>{showForm ? (editMode ? "Cancel Edit" : "Close Form") : "Add New Address"}</span>
          </button>
        </div>

        {/* Address Form */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-2xl mb-12 overflow-hidden border border-white/20 animate-slide-in-down">
            <div className="bg-gradient-to-r from-[#3CA047] to-[#78D184] px-8 py-6 shadow-md">
              <h2 className="text-3xl font-bold text-white text-center drop-shadow">
                {editMode ? "Edit Existing Address" : "Add New Delivery Address"}
              </h2>
            </div>
            <form
              className="p-8 space-y-7"
              onSubmit={(e) => {
                e.preventDefault()
                saveAddress()
              }}
            >
              {/* Location Button */}
              <div className="text-center">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#3CA047] to-[#78D184] text-white border-2 border-transparent rounded-lg hover:shadow-lg transition-all duration-200 font-medium transform hover:-translate-y-0.5"
                  onClick={openLocationModal}
                >
                  <Navigation className="w-5 h-5" />
                  Use Current Location
                </button>
              </div>

              {/* PIN Code Section */}
              <div className="bg-gradient-to-r from-[#3CA047]/10 to-[#78D184]/10 p-6 rounded-xl border border-[#3CA047]/20 shadow-inner">
                <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#3CA047]" />
                  PIN Code Lookup *
                </label>
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  <input
                    type="text"
                    name="pinCode"
                    value={formData.pinCode}
                    onChange={handleInputChange}
                    maxLength={6}
                    minLength={6}
                    placeholder="Enter 6-digit PIN code"
                    className="flex-1 rounded-lg border-2 border-[#78D184] px-4 py-3 text-lg focus:border-[#3CA047] focus:outline-none focus:ring-2 focus:ring-[#3CA047]/20 transition-all duration-200 shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={checkPincode}
                    disabled={loading}
                    className="bg-gradient-to-r from-[#3CA047] to-[#78D184] text-white px-8 py-3 rounded-lg hover:shadow-lg font-semibold transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    {loading ? "Verifying..." : "Verify"}
                  </button>
                </div>
                {formData.pinCode && !/^\d{6}$/.test(formData.pinCode) && (
                  <p className="text-red-500 text-sm mt-2 font-medium animate-pulse flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    Enter a valid 6-digit PIN code
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* First Name */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">First Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter first name"
                    className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 text-lg focus:border-[#3CA047] focus:outline-none focus:ring-2 focus:ring-[#3CA047]/20 transition-all duration-200"
                  />
                  {!formData.name && <p className="text-red-500 text-sm mt-1 animate-pulse">First name is required</p>}
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Last Name *</label>
                  <input
                    type="text"
                    name="lastname"
                    value={formData.lastname}
                    onChange={handleInputChange}
                    placeholder="Enter last name"
                    className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 text-lg focus:border-[#3CA047] focus:outline-none focus:ring-2 focus:ring-[#3CA047]/20 transition-all duration-200"
                  />
                  {!formData.lastname && (
                    <p className="text-red-500 text-sm mt-1 animate-pulse">Last name is required</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#3CA047]" />
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter email address"
                    className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 text-lg focus:border-[#3CA047] focus:outline-none focus:ring-2 focus:ring-[#3CA047]/20 transition-all duration-200"
                  />
                  {formData.email && !/^\S+@\S+\.\S+$/.test(formData.email) && (
                    <p className="text-red-500 text-sm mt-1 animate-pulse">Enter a valid email address</p>
                  )}
                </div>

                {/* Mobile Number */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#3CA047]" />
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    name="number"
                    value={formData.number}
                    onChange={handleInputChange}
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 text-lg focus:border-[#3CA047] focus:outline-none focus:ring-2 focus:ring-[#3CA047]/20 transition-all duration-200"
                  />
                  {formData.number && !/^\d{10}$/.test(formData.number) && (
                    <p className="text-red-500 text-sm mt-1 animate-pulse">Enter a valid 10-digit phone number</p>
                  )}
                </div>

                {/* City */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">City *</label>
                  <select
                    name="city"
                    value={formData.city}
                    onChange={(e) => onCityChange(e.target.value)}
                    className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 text-lg focus:border-[#3CA047] focus:outline-none focus:ring-2 focus:ring-[#3CA047]/20 transition-all duration-200 bg-white"
                  >
                    <option value="">Select City</option>
                    {pincodeCities.map((po, index) => (
                      <option key={index} value={po.Name}>
                        {po.Name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Address Type */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Address Type *</label>
                  <select
                    name="addressType"
                    value={formData.addressType}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 text-lg focus:border-[#3CA047] focus:outline-none focus:ring-2 focus:ring-[#3CA047]/20 transition-all duration-200 bg-white"
                  >
                    <option value="">Select Type</option>
                    <option value="home">Home</option>
                    <option value="work">Work</option>
                  </select>
                  {!formData.addressType && (
                    <p className="text-red-500 text-sm mt-1 animate-pulse">Address type is required</p>
                  )}
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Complete Address *</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Enter your complete address including landmarks"
                  className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 text-lg focus:border-[#3CA047] focus:outline-none focus:ring-2 focus:ring-[#3CA047]/20 transition-all duration-200 resize-none"
                ></textarea>
                {!formData.address && <p className="text-red-500 text-sm mt-1 animate-pulse">Address is required</p>}
              </div>

              {/* Submit Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-[#3CA047] to-[#78D184] text-white px-8 py-4 rounded-xl hover:shadow-lg font-bold text-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin h-5 w-5" />
                      Saving...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Save className="w-5 h-5" />
                      {editMode ? "Update Address" : "Save Address"}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleForm}
                  className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white px-8 py-4 rounded-xl hover:from-red-600 hover:to-red-700 font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <X className="w-5 h-5" />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Saved Addresses */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-white/20">
          <div className="bg-gradient-to-r from-[#3CA047] to-[#78D184] px-8 py-6 shadow-md">
            <h2 className="text-3xl font-bold text-white flex items-center gap-3 drop-shadow">
              <MapPin className="w-8 h-8" />
              Saved Addresses ({addresses.length})
            </h2>
          </div>
          <div className="p-8">
            {addresses.length === 0 ? (
              <div className="text-center py-16 animate-fade-in">
                <Package className="w-24 h-24 text-gray-300 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-gray-600 mb-3">No addresses saved yet</h3>
                <p className="text-gray-500 text-lg">Add your first address to get started with deliveries</p>
              </div>
            ) : (
              <div className="space-y-6">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`p-6 rounded-2xl border-2 shadow-lg transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1 ${
                      addr.isDefault
                        ? "border-[#3CA047] bg-gradient-to-r from-[#3CA047]/5 to-[#78D184]/5"
                        : "border-gray-200 bg-white hover:border-[#78D184]"
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                          {addr.addressType === "home" ? (
                            <Home className="w-6 h-6 text-blue-600" />
                          ) : (
                            <Building className="w-6 h-6 text-purple-600" />
                          )}
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wide ${
                              addr.addressType === "home"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-purple-100 text-purple-800"
                            }`}
                          >
                            {addr.addressType}
                          </span>
                          {addr.isDefault && (
                            <span className="px-3 py-1 bg-gradient-to-r from-[#3CA047] to-[#78D184] text-white rounded-full text-sm font-bold uppercase tracking-wide shadow-sm flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              Default
                            </span>
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-3">
                          {addr.name} {addr.lastname}
                        </h3>
                        <div className="space-y-2 text-gray-700">
                          <p className="font-semibold text-lg">{addr.address}</p>
                          <p className="text-md">
                            {addr.city}, {addr.state} - {addr.pinCode}
                          </p>
                          <div className="flex flex-col sm:flex-row gap-2 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Mail className="w-4 h-4" />
                              {addr.email}
                            </span>
                            <span className="flex items-center gap-1">
                              <Phone className="w-4 h-4" />
                              {addr.number}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-4 lg:items-end">
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            checked={addr.isDefault}
                            onChange={() => setDefaultAddress(addr)}
                            name="defaultAddress"
                            className="w-5 h-5 text-[#3CA047] focus:ring-[#3CA047] focus:ring-2 transition-colors duration-200"
                          />
                          <span className="text-sm font-bold text-gray-700">Set as Default</span>
                        </label>
                        <div className="flex gap-3">
                          <button
                            onClick={() => editAddress(addr)}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 border-2 border-blue-200 rounded-lg hover:bg-blue-100 hover:border-blue-300 font-semibold transition-all duration-200 transform hover:scale-105"
                          >
                            <Edit className="w-4 h-4" />
                            Edit
                          </button>
                          <button
                            onClick={() => deleteAddress(addr)}
                            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border-2 border-red-200 rounded-lg hover:bg-red-100 hover:border-red-300 font-semibold transition-all duration-200 transform hover:scale-105"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Location Modal */}
        {showLocationModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform scale-95 animate-scale-in">
              <div className="bg-gradient-to-r from-[#3CA047] to-[#78D184] px-6 py-4 shadow-md">
                <h2 className="text-xl font-bold text-white text-center flex items-center justify-center gap-2 drop-shadow">
                  <MapPin className="w-6 h-6" />
                  Confirm Your Location
                </h2>
              </div>
              <div className="p-6 text-center">
                {isFetchingLocation ? (
                  <div className="space-y-4">
                    <div className="flex justify-center">
                      <Loader2 className="animate-spin h-16 w-16 text-[#3CA047]" />
                    </div>
                    <p className="text-gray-700 font-semibold text-lg animate-pulse">Fetching your location...</p>
                    <p className="text-gray-500 text-sm">Please allow location access when prompted.</p>
                  </div>
                ) : resolvedLocation ? (
                  <div className="space-y-6">
                    <div className="bg-gradient-to-r from-[#3CA047]/10 to-[#78D184]/10 p-4 rounded-xl border-2 border-[#3CA047]/20 shadow-sm">
                      <p className="text-[#3CA047] font-bold mb-2 text-lg flex items-center justify-center gap-2">
                        <MapPin className="w-5 h-5" />
                        Location Found!
                      </p>
                      <p className="text-gray-700 font-semibold">{resolvedLocation}</p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={useLocationData}
                        className="flex-1 bg-gradient-to-r from-[#3CA047] to-[#78D184] text-white px-6 py-3 rounded-lg hover:shadow-lg font-bold transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2"
                      >
                        <Check className="w-5 h-5" />
                        Use This Location
                      </button>
                      <button
                        onClick={closeLocationModal}
                        className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 font-bold transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2"
                      >
                        <X className="w-5 h-5" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  locationError && (
                    <div className="space-y-4">
                      <div className="bg-red-50 p-4 rounded-xl border-2 border-red-200">
                        <p className="text-red-600 font-bold text-lg flex items-center justify-center gap-2">
                          <AlertCircle className="w-5 h-5" />
                          {locationError}
                        </p>
                      </div>
                      <button
                        onClick={closeLocationModal}
                        className="w-full bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 font-bold transition-all duration-200 transform hover:scale-105"
                      >
                        Close
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
