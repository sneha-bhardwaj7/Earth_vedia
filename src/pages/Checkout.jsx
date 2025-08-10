"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useCart } from "../components/contexts/CartContext"
import { useAuth } from "../components/contexts/AuthContext"
import { Check, CreditCard, Home, MapPin, ShoppingBag, Truck, X, Tag, Percent, Edit, Trash2 } from "lucide-react"
import { toast } from "react-toastify"
import { doc, getDoc, setDoc, updateDoc, runTransaction, collection, query, where, getDocs } from "firebase/firestore"
import { db } from "../config/firebase"
const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
import { sendEmailToUser } from '../services/emailService'; // adjust path


import { PaymentButton } from "../components/common/PaymentButton" // ✅ Add this line

import AddressForm from "./AddressForm"

export default function Checkout() {
  const { state: cartState, clearCart } = useCart()
  const { currentUser } = useAuth()

  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [addresses, setAddresses] = useState([])
  const [selectedAddress, setSelectedAddress] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState("credit_card")
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [editingId, setEditingId] = useState("")
  const [pincodeCities, setPincodeCities] = useState([])
  const [userProfile, setUserProfile] = useState({
    name: "",
    photoURL: "",
  })
  // Coupon related states
  const [couponCode, setCouponCode] = useState("")
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponLoading, setCouponLoading] = useState(false)
  const [showCouponInput, setShowCouponInput] = useState(false)

  // Address form data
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

  // Calculate order totals with dynamic tax rates
  const subtotal = cartState.totalAmount
  const tax = cartState.items.reduce((total, item) => {
    const itemTaxRate = item.taxRate || 5 // Default to 5% if not specified
    return total + (item.price * item.quantity * itemTaxRate) / 100
  }, 0)

  // Calculate coupon discount based on coupon type
  const couponDiscount = appliedCoupon ?
    appliedCoupon.discountType === "percentage" ?
      Math.min(
        (subtotal * appliedCoupon.discountValue) / 100,
        appliedCoupon.maxDiscountAmount || Infinity
      ) :
      appliedCoupon.discountValue
    : 0

  const finalTotal = subtotal + tax - couponDiscount

  // Fetch user profile
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!currentUser) return

      try {
        const userRef = doc(db, "user", currentUser.uid)
        const docSnap = await getDoc(userRef)

        if (docSnap.exists()) {
          const data = docSnap.data()
          setUserProfile({
            name: data.name || "",
            photoURL: data.photoURL || "",
          })
        }
      } catch (error) {
        console.error("Error fetching user profile:", error)
      }
    }
    fetchUserProfile()
  }, [currentUser])

  // Fetch user addresses
  useEffect(() => {
    const fetchAddresses = async () => {
      if (!currentUser) return
      setLoading(true)
      try {
        const userRef = doc(db, "user", currentUser.uid)
        const docSnap = await getDoc(userRef)
        if (docSnap.exists()) {
          const userAddresses = docSnap.data().addresses || []
          setAddresses(userAddresses)
          // Set default address if available
          const defaultAddr = userAddresses.find((a) => a.isDefault)
          if (defaultAddr) setSelectedAddress(defaultAddr)
        }
      } catch (error) {
        toast.error("Failed to load addresses")
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchAddresses()
  }, [currentUser])

  // Redirect if no items in cart
  useEffect(() => {
    if (cartState.items.length === 0) {
      navigate("/cart")
    }
  }, [cartState.items.length, navigate])

  const generateRandomSKU = () => {
    return "GLOMITTI" + Math.random().toString(36).substring(2, 10).toUpperCase()
  }

  // Coupon functions
  const removeCoupon = () => {
    setAppliedCoupon(null)
    toast.info("Coupon removed")
  }

  function deepCleanUndefined(obj) {
    if (Array.isArray(obj)) {
      return obj.map(deepCleanUndefined);
    } else if (typeof obj === 'object' && obj !== null) {
      return Object.fromEntries(
        Object.entries(obj)
          .filter(([_, value]) => value !== undefined)
          .map(([key, value]) => [key, deepCleanUndefined(value)])
      );
    } else {
      return obj;
    }
  }

  const generateSequentialOrderId = async () => {
    try {
      const counterRef = doc(db, "counters", "orders")

      const orderId = await runTransaction(db, async (transaction) => {
        const counterDoc = await transaction.get(counterRef)

        if (!counterDoc.exists()) {
          throw new Error("Order counter document does not exist")
        }

        const currentCount = counterDoc.data().lastOrderNumber || 0
        const newOrderNumber = currentCount + 1
        const paddedOrderId = "VYANKYA" + newOrderNumber.toString().padStart(6, "0")

        transaction.update(counterRef, { lastOrderNumber: newOrderNumber })

        return paddedOrderId
      })

      return orderId
    } catch (error) {
      console.error("Error generating order ID:", error)
      return "ORD-" + Date.now()
    }
  }


  const validateCoupon = async (code) => {
    try {
      setCouponLoading(true)
      const couponsRef = collection(db, "coupons")
      const q = query(
        couponsRef,
        where("code", "==", code.toUpperCase()),
        where("active", "==", true)
      )
      const querySnapshot = await getDocs(q)

      if (querySnapshot.empty) {
        throw new Error("Invalid coupon code")
      }

      const couponDoc = querySnapshot.docs[0]
      const couponData = couponDoc.data()
      const currentDate = new Date()

      // Check coupon validity period
      if (couponData.startDate?.toDate() > currentDate) {
        throw new Error("This coupon is not yet valid")
      }

      if (couponData.endDate?.toDate() < currentDate) {
        throw new Error("This coupon has expired")
      }

      // Check minimum order amount
      if (couponData.minOrderAmount && subtotal < couponData.minOrderAmount) {
        throw new Error(`Minimum order amount of ₹${couponData.minOrderAmount} required`)
      }

      // Check usage limits
      if (couponData.maxUses && couponData.currentUses >= couponData.maxUses) {
        throw new Error("This coupon has reached its usage limit")
      }

      if (couponData.singleUse) {
        // Check if user has already used this coupon
        const ordersRef = collection(db, "orders")
        const userOrdersQuery = query(
          ordersRef,
          where("uid", "==", currentUser.uid),
          where("appliedCoupon.code", "==", couponData.code)
        )
        const userOrders = await getDocs(userOrdersQuery)
        if (!userOrders.empty) {
          throw new Error("You have already used this coupon")
        }
      }

      return {
        id: couponDoc.id,
        ...couponData
      }
    } catch (error) {
      console.error("Coupon validation error:", error)
      throw error
    } finally {
      setCouponLoading(false)
    }
  }

  const applyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code")
      return
    }
    if (!currentUser) {
      toast.error("Please login to apply coupon")
      return
    }
    try {
      const coupon = await validateCoupon(couponCode)
      setAppliedCoupon(coupon)
      setShowCouponInput(false)
      setCouponCode("")

      const discountAmount = coupon.discountType === "percentage" ?
        Math.min(
          (subtotal * coupon.discountValue) / 100,
          coupon.maxDiscountAmount || Infinity
        ) :
        coupon.discountValue

      toast.success(`Coupon applied! You saved ₹${discountAmount.toFixed(2)}`)
    } catch (error) {
      toast.error(error.message)
    }
  }

  // Address form functions
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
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
  const parseSafeJson = async (res) => {
    const contentType = res.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return await res.json();
    } else {
      const text = await res.text();
      console.warn("⚠️ Non-JSON response:", text);
      throw new Error("Expected JSON, got non-JSON");
    }
  };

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

  //   const saveAddress = async () => {
  //     if (!validateForm()) return
  //     setLoading(true)
  //     try {
  //       const userRef = doc(db, "user", currentUser.uid)
  //       const docSnap = await getDoc(userRef)
  //       const currentAddresses = docSnap.exists() ? docSnap.data().addresses || [] : []
  //       const addressId = editMode ? editingId : Date.now().toString()
  //       const newAddress = {
  //         ...formData,
  //         id: addressId,
  //         isDefault: editMode ? addresses.find((a) => a.id === editingId)?.isDefault : currentAddresses.length === 0,
  //       }

  //       const updatedAddresses = editMode
  //         ? currentAddresses.map((addr) => (addr.id === editingId ? newAddress : addr))
  //         : [...currentAddresses, newAddress]
  // console.log("🔥 orderData about to be saved to Firestore:", orderData);

  //       await setDoc(userRef, { addresses: updatedAddresses }, { merge: true })
  //       toast.success(editMode ? "Address updated!" : "Address added!")
  //       setAddresses(updatedAddresses)
  //       setShowAddressForm(false)
  //       resetForm()
  //     } catch (error) {
  //       toast.error("Error saving address")
  //       console.error(error)
  //     } finally {
  //       setLoading(false)
  //     }
  //   }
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
        : [...currentAddresses, newAddress]

      await setDoc(userRef, { addresses: updatedAddresses }, { merge: true })
      toast.success(editMode ? "Address updated!" : "Address added!")
      setAddresses(updatedAddresses)
      setShowAddressForm(false)
      resetForm()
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
    setShowAddressForm(true)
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

      if (selectedAddress?.id === addr.id) {
        setSelectedAddress(updatedAddresses.find((a) => a.isDefault) || null)
      }
    } catch (error) {
      toast.error("Error deleting address")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }




  const placeOrder = async (paymentMethod = "COD", paymentId = null) => {
    const orderId = await generateSequentialOrderId();

    const orderItems = cartState.items.map((item) => ({
      productId: item.productId,
      name: item.name,
      sku: item.sku || generateRandomSKU(),
      quantity: item.quantity,
      price: item.price,
      originalPrice: item.originalPrice,
      imageUrl: item.image,
      color: item.selectedColor?.name || null,
      size: item.selectedSize?.size || null,
      taxRate: item.taxRate || 5,
      taxAmount: (item.price * item.quantity * (item.taxRate || 5)) / 100,
      units: item.quantity || 1,
      selling_price: item.price,
    }));

    const orderData = {
      orderId,
      uid: currentUser.uid,
      userAddress: selectedAddress,
      subtotal,
      tax,
      couponDiscount,
      appliedCoupon: appliedCoupon
        ? {
          id: appliedCoupon.id,
          code: appliedCoupon.code,
          discountType: appliedCoupon.discountType,
          discountValue: appliedCoupon.discountValue,
          discountAmount: couponDiscount,
        }
        : null,
      totalAmount: finalTotal,
      status: "Pending",
      createdAt: new Date().toISOString(),
      paymentMethod,
      paymentId,
      cartList: cartState.items,
      orderItems,
    };

    try {
      // Save to Firestore
      const cleanOrderData = deepCleanUndefined(orderData);
      console.log("🔥 Clean Order Data to Firestore:", cleanOrderData);

      await setDoc(doc(db, "orders", orderId), cleanOrderData);


      if (appliedCoupon) {
        const couponRef = doc(db, "coupons", appliedCoupon.id);
        await updateDoc(couponRef, {
          currentUses: (appliedCoupon.currentUses || 0) + 1,
          [`userUsage.${currentUser.uid}`]: (appliedCoupon.userUsage?.[currentUser.uid] || 0) + 1,
        });
      }

      clearCart();
      toast.success(`Order #${orderId} placed successfully!`, { autoClose: 4000 });

      navigate("/orders", {
        state: {
          orderId,
          items: cartState.items,
          address: selectedAddress,
          paymentMethod,
          total: finalTotal,
          appliedCoupon,
        },
      });
    } catch (error) {
      toast.error("Error saving order");
      console.error(error);
    }
    return orderId; // ✅ add this

  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error("Please select a delivery address");
      return;
    }

    if (paymentMethod === "credit_card") {
      handleOnlinePayment(); // Razorpay logic
    } else {
      handleCODOrder(); // Cash on Delivery logic
    }
  };
  const handleCODOrder = async () => {
    setLoading(true);
    try {
      const orderId = await generateSequentialOrderId();

      const orderItems = cartState.items.map((item) => ({
        productId: item.productId,
        name: item.name,
        sku: item.sku || generateRandomSKU(),
        quantity: item.quantity,
        price: item.price,
        originalPrice: item.originalPrice,
        imageUrl: item.image,
        color: item.selectedColor?.name || null,
        size: item.selectedSize?.size || null,
        taxRate: item.taxRate || 5,
        taxAmount: (item.price * item.quantity * (item.taxRate || 5)) / 100,
        units: item.quantity || 1,
        selling_price: item.price,
      }));

      const orderData = {
        orderId,
        uid: currentUser.uid,
        userAddress: selectedAddress,
        subtotal,
        tax,
        couponDiscount,
        appliedCoupon: appliedCoupon
          ? {
            id: appliedCoupon.id,
            code: appliedCoupon.code,
            discountType: appliedCoupon.discountType,
            discountValue: appliedCoupon.discountValue,
            discountAmount: couponDiscount,
          }
          : null,
        totalAmount: finalTotal,
        status: "Pending",
        createdAt: new Date().toISOString(),
        paymentMethod: "Cash on Delivery",
        cartList: cartState.items,
        orderItems,
      };

      const cleanOrderData = deepCleanUndefined(orderData);
      console.log("🔥 Clean Order Data to Firestore:", cleanOrderData);

      await setDoc(doc(db, "orders", orderId), cleanOrderData);

      // Update coupon usage
      if (appliedCoupon) {
        const couponRef = doc(db, "coupons", appliedCoupon.id);
        await updateDoc(couponRef, {
          currentUses: (appliedCoupon.currentUses || 0) + 1,
          [`userUsage.${currentUser.uid}`]: (appliedCoupon.userUsage?.[currentUser.uid] || 0) + 1,
        });
      }

      clearCart();
      toast.success(`Dear ${userProfile.name || "Customer"}, your order #${orderId} has been successfully placed.`, {
        autoClose: 4000,
      });

      // Call handleOrderSuccess and await it to ensure email is sent before navigating
      await handleOrderSuccess(orderData); // ✅ Await this call

      // Move navigation here, after all critical async operations are done
      navigate("/orders", {
        state: {
          orderId,
          items: cartState.items,
          address: selectedAddress,
          paymentMethod: "Cash on Delivery",
          total: finalTotal,
          appliedCoupon,
        },
      });

    } catch (error) {
      toast.error("Failed to place order");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  const verifyPayment = async (response, order) => {
    try {
      const verifyRes = await fetch("http://localhost:5000/payment/success", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderCreationId: order.id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpayOrderId: response.razorpay_order_id,
          razorpaySignature: response.razorpay_signature,
        }),
      });

      const result = await verifyRes.json();

      if (result.msg === "success") {
        console.log("✅ Payment verified!");

        // ✅ Place order only after payment is verified
        await placeOrder(); // make sure placeOrder is defined above this
      } else {
        console.error("❌ Payment verification failed:", result);
        toast.error("Payment verification failed");
      }
    } catch (error) {
      console.error("❌ Error verifying payment:", error);
      toast.error("Error verifying payment");
    }
  };

  const handleOnlinePayment = async () => {
    if (!selectedAddress) {
      toast.error("Please select a delivery address.");
      return;
    }

    try {
      setLoading(true);

      // ✅ Create Razorpay Order - Using deployed Firebase Function URL
      const razorpayOrderRes = await fetch(
        "https://us-central1-mittiglow-58326.cloudfunctions.net/createRazorpayOrder",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: finalTotal * 100 }) // amount in paisa
        }
      );

      const orderData = await razorpayOrderRes.json();

      if (!orderData.id) {
        toast.error("Failed to create Razorpay order");
        setLoading(false);
        return;
      }

      // 2. Open Razorpay Checkout
      const options = {
        key: razorpayKey, // stored in frontend .env
        amount: orderData.amount,
        currency: "INR",
        name: "Your Store Name",
        description: "Order Payment",
        order_id: orderData.id,
        handler: async function (response) {
          try {
            const verifyRes = await fetch(
              "https://us-central1-mittiglow-58326.cloudfunctions.net/verifyRazorpayPayment",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderCreationId: orderData.id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              }
            );


            const verifyData = await parseSafeJson(verifyRes);

            if (verifyData.msg === "success") {
              // Create the orderData object here to pass to placeOrder and handleOrderSuccess
              const finalOrderData = {
                orderId: await generateSequentialOrderId(), // Generate a new orderId for this successful order
                uid: currentUser.uid,
                userAddress: selectedAddress,
                subtotal,
                tax,
                couponDiscount,
                appliedCoupon: appliedCoupon ? {
                  id: appliedCoupon.id,
                  code: appliedCoupon.code,
                  discountType: appliedCoupon.discountType,
                  discountValue: appliedCoupon.discountValue,
                  discountAmount: couponDiscount,
                } : null,
                totalAmount: finalTotal,
                status: "Completed", // Set status to Completed for online payments
                createdAt: new Date().toISOString(),
                paymentMethod: "Online Payment",
                paymentId: response.razorpay_payment_id,
                cartList: cartState.items,
                orderItems: cartState.items.map((item) => ({ // Map cart items to order items
                  productId: item.productId,
                  name: item.name,
                  sku: item.sku || generateRandomSKU(),
                  quantity: item.quantity,
                  price: item.price,
                  originalPrice: item.originalPrice,
                  imageUrl: item.image,
                  color: item.selectedColor?.name || null,
                  size: item.selectedSize?.size || null,
                  taxRate: item.taxRate || 5,
                  taxAmount: (item.price * item.quantity * (item.taxRate || 5)) / 100,
                  units: item.quantity || 1,
                  selling_price: item.price,
                })),
              };

              // Now call placeOrder with the complete orderData
              await placeOrder("Online Payment", response.razorpay_payment_id);

              // And then call handleOrderSuccess with the same complete orderData
              await handleOrderSuccess(finalOrderData);

              navigate("/orders");
            } else {
              toast.error("Payment verification failed");
            }
          } catch (error) {
            console.error("❌ Error verifying payment:", error);
            toast.error("Something went wrong while verifying payment");
          } finally {
            setLoading(false);
          }
        }

        ,
        prefill: {
          name: currentUser?.displayName || "",
          email: currentUser?.email || "",
          contact: currentUser?.phoneNumber || "",
        },

        theme: {
          color: "#F37254",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

      rzp.on("payment.failed", function (response) {
        toast.error("Payment failed: " + response.error.description);
        setLoading(false);
      });

    } catch (error) {
      console.error("Error during payment:", error);
      toast.error("Payment failed. Try again.");
      setLoading(false);
    }
  };

  const handleOrderSuccess = async (orderData) => {
    const { orderId, totalAmount, paymentMethod, userAddress } = orderData; // userAddress is already available here

    // Construct the email payload using the actual orderData
    const emailPayload = {
      orderId,
      totalAmount,
      paymentMethod,
      userAddress: userAddress // ✅ Pass the entire userAddress object
    };

    try {
      await sendEmailToUser(emailPayload); // Pass the correctly structured payload
      console.log("✅ Confirmation email sent successfully!");
    } catch (err) {
      console.error("❌ Error while sending confirmation email:", err);
      toast.error("Failed to send order confirmation email."); // Inform the user
    }
  };

  const completeOrder = async (paymentResponse = null) => {
    const orderId = await generateSequentialOrderId();

    const orderItems = cartState.items.map((item) => ({
      productId: item.productId,
      name: item.name,
      sku: item.sku || generateRandomSKU(),
      quantity: item.quantity,
      price: item.price,
      originalPrice: item.originalPrice,
      imageUrl: item.image,
      color: item.selectedColor?.name || null,
      size: item.selectedSize?.size || null,
      taxRate: item.taxRate || 5,
      taxAmount: (item.price * item.quantity * (item.taxRate || 5)) / 100,
      units: item.quantity || 1,
      selling_price: item.price,
    }));

    const orderData = {
      orderId,
      uid: currentUser.uid,
      userAddress: selectedAddress,
      subtotal,
      tax,
      couponDiscount,
      appliedCoupon: appliedCoupon
        ? {
          id: appliedCoupon.id,
          code: appliedCoupon.code,
          discountType: appliedCoupon.discountType,
          discountValue: appliedCoupon.discountValue,
          discountAmount: couponDiscount,
        }
        : null,
      totalAmount: finalTotal,
      status: "Pending",
      createdAt: new Date().toISOString(),
      paymentMethod,
      cartList: cartState.items,
      orderItems,
      paymentInfo: paymentResponse || null, // Save Razorpay response if any
    };
    const cleanOrderData = deepCleanUndefined(orderData);
    console.log("🔥 Clean Order Data to Firestore:", cleanOrderData);

    await setDoc(doc(db, "orders", orderId), cleanOrderData);


    if (appliedCoupon) {
      const couponRef = doc(db, "coupons", appliedCoupon.id);
      await updateDoc(couponRef, {
        currentUses: (appliedCoupon.currentUses || 0) + 1,
        [`userUsage.${currentUser.uid}`]: (appliedCoupon.userUsage?.[currentUser.uid] || 0) + 1,
      });
    }

    clearCart();

    const message = `Dear ${userProfile.name || "Customer"}, your order #${orderId} has been successfully placed.`;
    toast.success(message, { autoClose: 4000 });

    navigate("/order-confirmation", {
      state: {
        orderId,
        items: cartState.items,
        address: selectedAddress,
        paymentMethod,
        total: finalTotal,
        appliedCoupon,
      },
    });
  };




  if (loading && !showAddressForm) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Checkout Progress with connecting lines */}
          <div className="flex justify-between items-center mb-8 relative">
            {/* Progress line background */}
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -z-10"></div>
            {/* Active progress line */}
            <div className="absolute top-1/2 left-0 h-1 bg-orange-600 -z-10" style={{ width: "50%" }}></div>

            <div className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-full bg-orange-600 text-white flex items-center justify-center mb-2">
                <Check className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium">Cart</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-full bg-orange-600 text-white flex items-center justify-center mb-2">
                2
              </div>
              <span className="text-sm font-medium">Details</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center mb-2">
                3
              </div>
              <span className="text-sm font-medium">Payment</span>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Delivery and Payment */}
            <div className="lg:col-span-2 space-y-6">
              {/* Delivery Address */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">Delivery Address</h2>
                  <button
                    onClick={() => {
                      resetForm()
                      setShowAddressForm(true)
                    }}
                    className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium"
                  >
                    Add New Address
                  </button>
                </div>

                {addresses.length > 0 ? (
                  <div className="space-y-4">
                    {addresses.map((address) => (
                      <div
                        key={address.id}
                        className={`border rounded-lg p-4 cursor-pointer transition-all ${selectedAddress?.id === address.id
                          ? "border-orange-500 bg-orange-50"
                          : "border-gray-200 hover:border-gray-300"
                          }`}
                        onClick={() => setSelectedAddress(address)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3 flex-1">
                            <div
                              className={`p-2 rounded-full ${address.addressType === "home"
                                ? "bg-blue-100 text-blue-600"
                                : "bg-purple-100 text-purple-600"
                                }`}
                            >
                              {address.addressType === "home" ? (
                                <Home className="w-4 h-4" />
                              ) : (
                                <MapPin className="w-4 h-4" />
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-gray-900">
                                  {address.name} {address.lastname}
                                </h3>
                                {address.isDefault && (
                                  <span className="px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded font-medium">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 mb-1">{address.address}</p>
                              <p className="text-sm text-gray-600 mb-1">
                                {address.city}, {address.state} - {address.pinCode}
                              </p>
                              <p className="text-sm text-gray-500">Phone: {address.number}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 ml-4">
                            {selectedAddress?.id === address.id && (
                              <div className="text-orange-600 mr-2">
                                <Check className="w-5 h-5" />
                              </div>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                editAddress(address)
                              }}
                              className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-50 text-blue-600 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
                            >
                              <Edit className="w-3 h-3" />
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                deleteAddress(address)
                              }}
                              className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-50 text-red-600 border border-red-200 rounded-md hover:bg-red-100 transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No saved addresses found</p>
                    <button
                      onClick={() => {
                        resetForm()
                        setShowAddressForm(true)
                      }}
                      className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors"
                    >
                      Add Your First Address
                    </button>
                  </div>
                )}
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h2>
                <div className="space-y-3">
                  <div
                    className={`border rounded-lg p-4 cursor-pointer ${paymentMethod === "credit_card" ? "border-orange-500 bg-orange-50" : "border-gray-200"
                      }`}
                    onClick={() => setPaymentMethod("credit_card")}
                  >
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-5 h-5 text-gray-700" />
                      <span className="font-medium">Credit/Debit Card</span>
                      {paymentMethod === "credit_card" && (
                        <div className="ml-auto text-orange-600">
                          <Check className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div
                    className={`border rounded-lg p-4 cursor-pointer ${paymentMethod === "cod" ? "border-orange-500 bg-orange-50" : "border-gray-200"
                      }`}
                    onClick={() => setPaymentMethod("cod")}
                  >
                    <div className="flex items-center gap-3">
                      <Truck className="w-5 h-5 text-gray-700" />
                      <span className="font-medium">Cash on Delivery</span>
                      {paymentMethod === "cod" && (
                        <div className="ml-auto text-orange-600">
                          <Check className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>

            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>

                {/* Items List */}
                <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                  {cartState.items.map((item) => (
                    <div key={item.cartItemId} className="flex items-start gap-3">
                      <div className="w-16 h-16 flex-shrink-0 border rounded-md overflow-hidden">
                        <img
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-800 truncate">{item.name}</h3>
                        <div className="flex gap-2 mt-1">
                          {item.selectedColor && (
                            <span className="text-xs px-1.5 py-0.5 bg-gray-100 rounded">{item.selectedColor.name}</span>
                          )}
                          {item.selectedSize && (
                            <span className="text-xs px-1.5 py-0.5 bg-gray-100 rounded">{item.selectedSize.size}</span>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-sm text-gray-600">Qty: {item.quantity}</span>
                          <span className="font-medium text-orange-600">
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coupon Section */}
                <div className="mb-6">
                  {!appliedCoupon ? (
                    <div className="border border-dashed border-gray-300 rounded-lg p-4">
                      {!showCouponInput ? (
                        <button
                          onClick={() => setShowCouponInput(true)}
                          className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium w-full"
                        >
                          <Tag className="w-4 h-4" />
                          <span>Apply Coupon Code</span>
                        </button>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Enter coupon code"
                              value={couponCode}
                              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                              disabled={couponLoading}
                            />
                            <button
                              onClick={applyCoupon}
                              disabled={couponLoading || !couponCode.trim()}
                              className="px-4 py-2 bg-orange-600 text-white rounded-md text-sm font-medium hover:bg-orange-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                            >
                              {couponLoading ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                "Apply"
                              )}
                            </button>
                          </div>
                          <button
                            onClick={() => {
                              setShowCouponInput(false)
                              setCouponCode("")
                            }}
                            className="text-sm text-gray-500 hover:text-gray-700"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                            <Percent className="w-4 h-4 text-green-600" />
                          </div>
                          <div>
                            <p className="font-medium text-green-800">{appliedCoupon.code}</p>
                            <p className="text-sm text-green-600">
                              {appliedCoupon.discountType === "percentage"
                                ? `${appliedCoupon.discountValue}% off`
                                : `₹${appliedCoupon.discountValue} off`
                              } • You saved ₹{couponDiscount.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={removeCoupon}
                          className="text-green-600 hover:text-green-800"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal ({cartState.totalItems} items)</span>
                    <span className="font-medium">₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-medium text-green-600">Free</span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        Coupon Discount (
                        {appliedCoupon.discountType === "percentage"
                          ? `${appliedCoupon.discountValue}% off`
                          : `₹${appliedCoupon.discountValue} off`
                        })
                      </span>
                      <span className="font-medium text-green-600">-₹{couponDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax</span>
                    <span className="font-medium">₹{tax.toFixed(2)}</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total</span>
                    <div className="text-right">
                      {appliedCoupon && (
                        <div className="text-sm text-gray-500 line-through">₹{(subtotal + tax).toFixed(2)}</div>
                      )}
                      <span className="text-lg font-bold text-orange-600">₹{finalTotal.toFixed(2)}</span>
                    </div>
                  </div>
                  {appliedCoupon && (
                    <div className="text-sm text-green-600 text-right mt-1">You saved ₹{couponDiscount.toFixed(2)}</div>
                  )}
                </div>

                <button
                  onClick={handlePlaceOrder}
                  disabled={!selectedAddress || loading}
                  aria-disabled={!selectedAddress || loading}
                  type="button"

                  className={`w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors duration-200 ${!selectedAddress || loading
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-orange-600 text-white hover:bg-orange-700'
                    }`}
                >
                  {loading ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 
              5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 
              3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    `Pay ₹${finalTotal.toFixed(2)}`
                  )}
                </button>



              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Address Form Modal */}
      {showAddressForm && (
        <>
          <div
            className="fixed inset-0 bg-gray-900 bg-opacity-50 backdrop-blur-sm z-40"
            onClick={() => setShowAddressForm(false)}
            aria-hidden="true"
          ></div>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white z-10 px-6 pt-6 pb-4 border-b">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {editMode ? "Edit Address" : "Add New Address"}
                  </h3>
                  <button
                    onClick={() => setShowAddressForm(false)}
                    className="text-gray-400 hover:text-gray-500 focus:outline-none"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <form
                className="p-6 space-y-6"
                onSubmit={(e) => {
                  e.preventDefault()
                  saveAddress()
                }}
              >
                {/* PIN Code Section */}
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                  <label className="block text-sm font-semibold text-orange-800 mb-2">PIN Code Lookup</label>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      name="pinCode"
                      value={formData.pinCode}
                      onChange={handleInputChange}
                      maxLength={6}
                      placeholder="Enter 6-digit PIN code"
                      className="flex-1 rounded-md border border-orange-200 px-3 py-2 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
                    />
                    <button
                      type="button"
                      onClick={checkPincode}
                      className="bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 font-medium"
                    >
                      Verify
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* First Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter first name"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
                    />
                  </div>

                  {/* Last Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                    <input
                      type="text"
                      name="lastname"
                      value={formData.lastname}
                      onChange={handleInputChange}
                      placeholder="Enter last name"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter email address"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
                    />
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number *</label>
                    <input
                      type="text"
                      name="number"
                      value={formData.number}
                      onChange={handleInputChange}
                      maxLength={10}
                      placeholder="Enter 10-digit mobile number"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
                    />
                  </div>

                  {/* City */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                    <select
                      name="city"
                      value={formData.city}
                      onChange={(e) => onCityChange(e.target.value)}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200 bg-white"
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address Type *</label>
                    <select
                      name="addressType"
                      value={formData.addressType}
                      onChange={handleInputChange}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200 bg-white"
                    >
                      <option value="">Select Type</option>
                      <option value="home">🏠 Home</option>
                      <option value="work">🏢 Work</option>
                    </select>
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Complete Address *</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Enter your complete address including landmarks"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200 resize-none"
                  ></textarea>
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Saving..." : editMode ? "Update Address" : "Save Address"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
