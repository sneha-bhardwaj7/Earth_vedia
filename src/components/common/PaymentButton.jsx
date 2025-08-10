// components/common/PaymentButton.jsx
import React from "react"
import axios from "axios"

export const PaymentButton = ({ amount, selectedAddress, onSuccess }) => {
  function loadScript(src) {
    return new Promise((resolve) => {
      const script = document.createElement("script")
      script.src = src
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handlePayment = async () => {
    if (!selectedAddress) {
      alert("Please select a delivery address.")
      return
    }

    const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js")

    if (!res) {
      alert("Failed to load Razorpay SDK.")
      return
    }

    try {
      const result = await axios.post("http://localhost:5000/payment/orders", {
        amount: amount * 100, // in paisa
      })

      const { amount: orderAmount, id: order_id, currency } = result.data

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID, // make sure this is defined in .env file in frontend!
        amount: orderAmount,
        currency,
        name: "Your Brand",
        description: "Test Payment",
        order_id,
        handler: async function (response) {
          const verifyRes = await axios.post("http://localhost:5000/payment/success", {
            orderCreationId: order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpayOrderId: response.razorpay_order_id,
            razorpaySignature: response.razorpay_signature,
          })

          if (verifyRes.data.msg === "success") {
            onSuccess()
          } else {
            alert("Payment verification failed")
          }
        },
        prefill: {
          name: "Customer Name",
          email: "customer@example.com",
          contact: "9999999999",
        },
        theme: {
          color: "#F97316",
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err) {
      console.error("Payment initiation failed", err)
    }
  }

  return (
    <button
      onClick={handlePayment}
      className="w-full py-3 rounded-lg font-semibold bg-orange-600 text-white hover:bg-orange-700"
    >
      Pay ₹{amount.toFixed(2)} Online
    </button>
  )
}
