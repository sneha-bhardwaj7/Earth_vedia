"use client"

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { collection, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from "../components/contexts/AuthContext";
import { Home, MapPin, X } from 'lucide-react';

export default function AddressForm({ modalView = false, initialAction = "manage", onClose, onAddressSelect }) {
  const { currentUser } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(initialAction === "add");
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [pincodeCities, setPincodeCities] = useState([]);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [resolvedLocation, setResolvedLocation] = useState('');
  const [locationError, setLocationError] = useState('');
  const [fetchedCoords, setFetchedCoords] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    lastname: '',
    email: '',
    city: '',
    pinCode: '',
    number: '',
    address: '',
    state: '',
    addressType: 'home'
  });

  useEffect(() => {
    if (currentUser) {
      fetchAddresses();
    }
  }, [currentUser]);

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const userRef = doc(db, 'user', currentUser.uid);
      const docSnap = await getDoc(userRef);
      if (docSnap.exists()) {
        setAddresses(docSnap.data().addresses || []);
      }
    } catch (error) {
      toast.error('Failed to load addresses');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // ... (keep all your existing methods like handleInputChange, validateForm, saveAddress, etc.)

  const handleInputChange = (e) => {
  const { name, value } = e.target;

  setFormData(prev => ({
    ...prev,
    [name]: value
  }));

  if (name === "pinCode" && value.length === 6 && /^\d{6}$/.test(value)) {
    checkPincode(value);
  }

  // Optional: Clear city/state if pinCode becomes invalid
  if (name === "pinCode" && value.length < 6) {
    setFormData(prev => ({
      ...prev,
      city: '',
      state: ''
    }));
  }
};


  const toggleForm = () => {
    setShowForm(!showForm);
    if (!showForm) {
      resetForm();
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      lastname: '',
      email: '',
      city: '',
      pinCode: '',
      number: '',
      address: '',
      state: '',
      addressType: ''
    });
    setEditMode(false);
    setEditingId('');
    setPincodeCities([]);
  };

  const validateForm = () => {
    if (!formData.name) {
      toast.error('First name is required');
      return false;
    }
    if (!formData.lastname) {
      toast.error('Last name is required');
      return false;
    }
    if (!formData.email || !/^\S+@\S+\.\S+$/.test(formData.email)) {
      toast.error('Valid email is required');
      return false;
    }
    if (!formData.pinCode || !/^\d{6}$/.test(formData.pinCode)) {
      toast.error('Valid 6-digit PIN code is required');
      return false;
    }
    if (!formData.number || !/^\d{10}$/.test(formData.number)) {
      toast.error('Valid 10-digit phone number is required');
      return false;
    }
    if (!formData.address) {
      toast.error('Address is required');
      return false;
    }
    if (!formData.addressType) {
      toast.error('Address type is required');
      return false;
    }
    return true;
  };

  const saveAddress = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const userRef = doc(db, 'user', currentUser.uid);
      const docSnap = await getDoc(userRef);
      let currentAddresses = docSnap.exists() ? docSnap.data().addresses || [] : [];

      const addressId = editMode ? editingId : Date.now().toString();
      const newAddress = {
        ...formData,
        id: addressId,
        isDefault: editMode
          ? addresses.find(a => a.id === editingId)?.isDefault
          : currentAddresses.length === 0
      };

      let updatedAddresses = editMode
        ? currentAddresses.map(addr => addr.id === editingId ? newAddress : addr)
        : [
          ...currentAddresses.map(a => ({ ...a, isDefault: false })),
          newAddress
        ];

      await setDoc(userRef, { addresses: updatedAddresses }, { merge: true });
      toast.success(editMode ? 'Address updated!' : 'Address added!');
      setAddresses(updatedAddresses);
      toggleForm();
    } catch (error) {
      toast.error('Error saving address');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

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
      addressType: addr.addressType
    });
    setEditMode(true);
    setEditingId(addr.id);
    setPincodeCities([{ Name: addr.city, State: addr.state }]);
    setShowForm(true);
  };

  const deleteAddress = async (addr) => {
    if (!window.confirm('Are you sure you want to delete this address?')) return;

    setLoading(true);
    try {
      const userRef = doc(db, 'user', currentUser.uid);
      const docSnap = await getDoc(userRef);
      if (!docSnap.exists()) return;

      let updatedAddresses = docSnap.data().addresses.filter(a => a.id !== addr.id);
      if (addr.isDefault && updatedAddresses.length > 0) {
        updatedAddresses[0].isDefault = true;
      }

      await updateDoc(userRef, { addresses: updatedAddresses });
      toast.success('Address deleted');
      setAddresses(updatedAddresses);
    } catch (error) {
      toast.error('Error deleting address');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const setDefaultAddress = async (selectedAddr) => {
    setLoading(true);
    try {
      const userRef = doc(db, 'user', currentUser.uid);
      const updatedAddresses = addresses.map(a => ({
        ...a,
        isDefault: a.id === selectedAddr.id
      }));

      await updateDoc(userRef, { addresses: updatedAddresses });
      toast.success('Default address updated');
      setAddresses(updatedAddresses);
    } catch (error) {
      toast.error('Failed to update default address');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

 const checkPincode = async (pincode) => {
  if (pincode.length !== 6 || isNaN(Number(pincode))) {
    toast.error('Invalid pincode');
    setFormData(prev => ({ ...prev, city: '', state: '' }));
    return;
  }

  setLoading(true);
  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
    const data = await response.json();

    if (data[0]?.Status === 'Success' && data[0]?.PostOffice?.length) {
      setPincodeCities(data[0].PostOffice);
      const info = data[0].PostOffice[0];

      setFormData(prev => ({
        ...prev,
        city: info.Name || '',
        state: info.State || ''
      }));
    } else {
      toast.error('Invalid pincode');
      setFormData(prev => ({ ...prev, city: '', state: '' }));
    }
  } catch (error) {
    toast.error('Error fetching PIN data');
    console.error(error);
  } finally {
    setLoading(false);
  }
};


  const onCityChange = (cityName) => {
    const selected = pincodeCities.find(p => p.Name === cityName);
    if (selected) {
      setFormData(prev => ({
        ...prev,
        city: selected.Name,
        state: selected.State
      }));
    }
  };

  const openLocationModal = () => {
    setShowLocationModal(true);
    setIsFetchingLocation(true);
    setResolvedLocation('');
    setLocationError('');
    getCurrentLocation();
  };

  const closeLocationModal = () => {
    setShowLocationModal(false);
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setIsFetchingLocation(false);
      setLocationError('Geolocation is not supported');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setFetchedCoords({ lat, lng });
        reverseGeocode(lat, lng);
      },
      (err) => {
        setIsFetchingLocation(false);
        setLocationError('Unable to fetch location');
      }
    );
  };

  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
      const data = await response.json();
      const address = data.address;
      setResolvedLocation(`${address.road || ''}, ${address.city || address.town || ''}, ${address.postcode || ''}`);
    } catch (error) {
      setLocationError('Could not fetch address from location');
      console.error(error);
    } finally {
      setIsFetchingLocation(false);
    }
  };

  const useLocation = () => {
    if (!fetchedCoords || !resolvedLocation) return;

    const addressParts = resolvedLocation.split(',');
    setFormData(prev => ({
      ...prev,
      address: addressParts.slice(0, -2).join(',').trim(),
      city: addressParts[addressParts.length - 2]?.trim() || '',
      pinCode: addressParts[addressParts.length - 1]?.trim() || '',
    }));

    closeLocationModal();
  };

  if (!currentUser) {
    navigate('/login');
    return null;
  }

  if (loading && !showForm) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  // Modify the return to work in modal view
  return (
    <div className={modalView ? "" : "container mx-auto px-4 py-8 max-w-4xl"}>
      {!modalView && (
        <h5 className="text-xl font-semibold mb-4">Manage Addresses</h5>
      )}

      {!modalView && !showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 mb-6 px-4 py-2 border rounded hover:bg-blue-50 text-blue-600 font-medium"
        >
          <span className="text-xl">+</span>
          <span>Add a New Address</span>
        </button>
      )}

      {/* Address Form */}
      {showForm && (
        <section className={modalView ? "" : "bg-white py-8 md:py-12"}>
          <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); saveAddress(); }}>
            {!modalView && <h2 className="text-2xl font-bold text-gray-800">Address Details</h2>}

            <div className="flex items-center gap-1">
              <button
                type="button"
                className="text-blue-600 text-sm underline hover:text-blue-800"
                onClick={openLocationModal}
              >
                Use Current Location
              </button>
            </div>

            {/* Rest of your form fields... */}


            <div className="flex gap-4 items-center">
              <input
                type="text"
                name="pinCode"
                value={formData.pinCode}
                onChange={handleInputChange}
                maxLength={6}
                minLength={6}
                placeholder="Enter Pincode"
                className="flex-1 rounded border px-4 py-2 text-sm"
              />
             
            </div>
            {formData.pinCode && !/^\d{6}$/.test(formData.pinCode) && (
              <p className="text-red-500 text-xs">Enter a valid 6-digit PIN code</p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* First Name */}
              <div>
                <label className="text-sm font-medium text-gray-700">First Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="First Name"
                  className="w-full rounded border px-4 py-2 text-sm"
                />
                {!formData.name && (
                  <p className="text-red-500 text-xs">First name is required</p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label className="text-sm font-medium text-gray-700">Last Name *</label>
                <input
                  type="text"
                  name="lastname"
                  value={formData.lastname}
                  onChange={handleInputChange}
                  placeholder="Last Name"
                  className="w-full rounded border px-4 py-2 text-sm"
                />
                {!formData.lastname && (
                  <p className="text-red-500 text-xs">Last name is required</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="text-sm font-medium text-gray-700">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Email"
                  className="w-full rounded border px-4 py-2 text-sm"
                />
                {formData.email && !/^\S+@\S+\.\S+$/.test(formData.email) && (
                  <p className="text-red-500 text-xs">Enter a valid email address</p>
                )}
              </div>

              {/* Mobile Number */}
              <div>
                <label className="text-sm font-medium text-gray-700">Mobile Number *</label>
                <input
                  type="text"
                  name="number"
                  value={formData.number}
                  onChange={handleInputChange}
                  maxLength={10}
                  placeholder="Phone"
                  className="w-full rounded border px-4 py-2 text-sm"
                />
                {formData.number && !/^\d{10}$/.test(formData.number) && (
                  <p className="text-red-500 text-xs">Enter a valid 10-digit phone number</p>
                )}
              </div>

              {/* City */}
              <div>
                <label className="text-sm font-medium text-gray-700">City *</label>
                <select
                  name="city"
                  value={formData.city}
                  onChange={(e) => onCityChange(e.target.value)}
                  className="w-full rounded border px-4 py-2 text-sm"
                >
                  <option value="">Select City</option>
                  {pincodeCities.map((po, index) => (
                    <option key={index} value={po.Name}>{po.Name}</option>
                  ))}
                </select>
              </div>

              {/* Pin Code */}
              <div>
                <label className="text-sm font-medium text-gray-700">Pin Code *</label>
                <input
                  type="text"
                  name="pinCode"
                  value={formData.pinCode}
                  onChange={handleInputChange}
                  maxLength={6}
                  minLength={6}
                  placeholder="PIN"
                  className="w-full rounded border px-4 py-2 text-sm"
                />
              </div>

              {/* Address */}
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-gray-700">Address *</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Your Address"
                  className="w-full rounded border px-4 py-2 text-sm"
                ></textarea>
                {!formData.address && (
                  <p className="text-red-500 text-xs">Address is required</p>
                )}
              </div>

              {/* Address Type */}
              <div>
                <label className="text-sm font-medium text-gray-700">Address Type *</label>
                <select
                  name="addressType"
                  value={formData.addressType}
                  onChange={handleInputChange}
                  className="w-full rounded border px-4 py-2 text-sm"
                >
                  <option value="">Select Type</option>
                  <option value="home">Home</option>
                  <option value="work">Work</option>
                </select>
                {!formData.addressType && (
                  <p className="text-red-500 text-xs">Address type is required</p>
                )}
              </div>
            </div>


            <div className="text-right">
              <button
                type="submit"
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editMode ? 'Update Address' : 'Save Address'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  if (modalView) onClose();
                }}
                className="bg-red-600 text-white m-2 px-6 py-2 rounded hover:bg-red-700"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Saved Addresses */}
      {!showForm && (
        <div className="mt-4">
          {addresses.length === 0 ? (
            <p className="text-center py-4">No addresses added yet.</p>
          ) : (
            <div className="space-y-3">
              {addresses.map(addr => (
                <div key={addr.id} className="p-4 border rounded shadow-sm bg-white">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-full ${addr.addressType === 'home' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
                      {addr.addressType === 'home' ? <Home className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">{addr.name} {addr.lastname}</h3>
                      <p className="text-sm text-gray-600">{addr.address}, {addr.city}, {addr.state} - {addr.pinCode}</p>
                      <p className="text-sm text-gray-600">Phone: {addr.number}</p>
                      <div className="flex items-center justify-between mt-2">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            checked={addr.isDefault}
                            onChange={() => setDefaultAddress(addr)}
                            name="defaultAddress"
                          />
                          <span className="text-sm">Default</span>
                        </label>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              editAddress(addr);
                              setShowForm(true);
                            }}
                            className="text-blue-600 hover:underline text-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteAddress(addr)}
                            className="text-red-600 hover:underline text-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                    {modalView && (
                      <button
                        onClick={() => onAddressSelect(addr)}
                        className="bg-orange-600 text-white px-3 py-1 rounded text-sm"
                      >
                        Select
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showLocationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-sm shadow-lg text-center relative">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Confirm Your Location</h2>

            {isFetchingLocation ? (
              <>
                <p className="mb-4 text-gray-700 font-medium">Fetching your location...</p>
                <div className="flex justify-center items-center space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </>
            ) : resolvedLocation ? (
              <>
                <p className="text-gray-700">We found this address:</p>
                <p className="text-sm text-gray-600 my-2 font-medium">{resolvedLocation}</p>
                <div className="mt-6 flex justify-center gap-4">
                  <button
                    onClick={useLocation}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={closeLocationModal}
                    className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 transition"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : locationError && (
              <p className="text-red-600 text-sm mt-2">{locationError}</p>
            )}
          </div>
        </div>
      )}
      {/* Location Modal (keep your existing location modal implementation) */}
    </div>
  );
}