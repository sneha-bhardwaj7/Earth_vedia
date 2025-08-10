"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  MapPin,
  Calendar,
  Eye,
  RotateCcw,
  ShoppingCart,
  X,
  Loader2,
  ArrowLeft,
  AlertCircle,
  User,
  Phone,
  CreditCard,
  Tag,
} from "lucide-react"
import { useAuth } from "../components/contexts/AuthContext"
import { collection, query, where, getDocs } from "firebase/firestore"
import { db } from "../config/firebase"
import { toast } from "react-toastify"

export default function OrderPage() {
  const { currentUser } = useAuth()
  const [orders, setOrders] = useState([])
  const [activeFilter, setActiveFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [trackingModalOpen, setTrackingModalOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    const fetchOrders = async () => {
      if (!currentUser) {
        setLoading(false)
        return
      }
      try {
        const q = query(collection(db, "orders"), where("uid", "==", currentUser.uid))
        const querySnapshot = await getDocs(q)
        const ordersData = []
        querySnapshot.forEach((doc) => {
          const order = doc.data()
          ordersData.push({
            id: doc.id,
            ...order,
            createdOn: normalizeFirestoreDate(order.createdOn),
            updatedAt: normalizeFirestoreDate(order.updatedAt),
          })
        })
        const sortedOrders = ordersData.sort((a, b) => {
          return new Date(b.createdOn).getTime() - new Date(a.createdOn).getTime()
        })
        setOrders(sortedOrders)
      } catch (error) {
        console.error("Error fetching orders:", error)
        toast.error("Failed to load orders. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [currentUser])

  const normalizeFirestoreDate = (timestamp) => {
    if (timestamp instanceof Date) return timestamp
    if (timestamp?.toDate) return timestamp.toDate()
    if (typeof timestamp === "string" || typeof timestamp === "number") {
      const parsedDate = new Date(timestamp)
      if (!isNaN(parsedDate.getTime())) return parsedDate
    }
    return new Date()
  }

  const getFriendlyStatusLabel = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "Order Placed Successfully"
      case "processing":
        return "Processing Your Order"
      case "shipped":
        return "Shipped"
      case "pickup exception":
        return "Courier Pickup Delayed"
      case "in transit":
        return "In Transit"
      case "out for delivery":
        return "Out for Delivery"
      case "delivery attempted":
        return "Delivery Attempted"
      case "delivered":
        return "Delivered"
      case "rto initiated":
      case "return initiated":
      case "returned":
        return "Returned"
      case "cancelled":
        return "Cancelled"
      default:
        return "Processing"
    }
  }

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "shipped":
        return <Truck className="w-4 h-4 text-orange-500" />
      case "processing":
      case "pending":
        return <Package className="w-4 h-4 text-blue-500" />
      case "cancelled":
        return <X className="w-4 h-4 text-red-500" />
      case "returned":
        return <RotateCcw className="w-4 h-4 text-purple-500" />
      case "pickup exception":
        return <AlertCircle className="w-4 h-4 text-yellow-500" />
      default:
        return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "text-green-600 bg-green-50 border-green-200"
      case "shipped":
        return "text-orange-600 bg-orange-50 border-orange-200"
      case "processing":
      case "pending":
        return "text-blue-600 bg-blue-50 border-blue-200"
      case "cancelled":
        return "text-red-600 bg-red-50 border-red-200"
      case "returned":
        return "text-purple-600 bg-purple-50 border-purple-200"
      case "pickup exception":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const filterOrders = (status) => {
    if (status === "all") return orders
    if (status.includes("||")) {
      const statuses = status.split("||").map((s) => s.trim().toLowerCase())
      return orders.filter((order) => statuses.includes(order.status?.toLowerCase() || ""))
    }
    return orders.filter((order) => (order.status?.toLowerCase() || "") === status.toLowerCase())
  }

  const filteredOrders = filterOrders(activeFilter)

  const handleCancelOrder = async (orderId) => {
    if (window.confirm("Are you sure you want to cancel this order?")) {
      try {
        setOrders(orders.map((order) => (order.id === orderId ? { ...order, status: "cancelled" } : order)))
        toast.success("Order cancelled successfully")
      } catch (error) {
        console.error("Error cancelling order:", error)
        toast.error("Failed to cancel order")
      }
    }
  }

  const handleTrackOrder = (orderId) => {
    const order = orders.find((o) => o.id === orderId)
    setSelectedOrder(order)
    setTrackingModalOpen(true)
  }

  const handleBuyAgain = (orderItems) => {
    console.log("Buy again:", orderItems)
    toast.success("Items added to cart for repurchase")
  }

  const formatDate = (dateString) => {
    if (!dateString) return "N/A"
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A"
    const date = new Date(dateString)
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#3CA047] to-[#78D184] flex items-center justify-center">
        <div className="flex items-center gap-3 text-white bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-2xl">
          <Loader2 className="w-8 h-8 animate-spin" />
          <span className="text-xl font-medium">Loading your orders...</span>
        </div>
      </div>
    )
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#3CA047] to-[#78D184]">
        <div className="px-4 py-8">
          <div className="text-center py-16">
            <div className="bg-white rounded-2xl p-8 max-w-md mx-auto shadow-2xl">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Please log in</h2>
              <p className="text-gray-600 mb-6">You need to be logged in to view your orders.</p>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#3CA047] to-[#78D184] text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all duration-200"
              >
                Log In
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#3CA047] to-[#78D184]">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white/10 backdrop-blur-sm border-b border-white/20 px-4 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-white hover:text-white/80">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-lg font-semibold text-white">My Orders</h1>
          <div className="w-6 h-6"></div>
        </div>
      </div>

      <div className="px-4 lg:px-8 py-4 lg:py-8">
        <div className="max-w-6xl mx-auto">
          {/* Desktop Header */}
          <div className="hidden lg:block mb-8">
            <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">My Orders</h1>
            <p className="text-white/90 text-lg drop-shadow">Track, return and buy things again</p>
          </div>

          {/* Mobile Header Content */}
          <div className="lg:hidden mb-6">
            <h1 className="text-3xl font-bold text-white mb-1 drop-shadow-lg">My Orders</h1>
            <p className="text-sm text-white/90 drop-shadow">Track, return and buy things again</p>
          </div>

          {/* Filter Tabs */}
          <div className="mb-6 lg:mb-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-1 border border-white/20">
              <nav className="hidden lg:flex space-x-2">
                {[
                  { key: "all", label: "All Orders", count: orders.length },
                  {
                    key: "processing||pending",
                    label: "Processing",
                    count: orders.filter((o) => ["processing", "pending"].includes(o.status?.toLowerCase())).length,
                  },
                  {
                    key: "shipped",
                    label: "Shipped",
                    count: orders.filter((o) => o.status?.toLowerCase() === "shipped").length,
                  },
                  {
                    key: "delivered",
                    label: "Delivered",
                    count: orders.filter((o) => o.status?.toLowerCase() === "delivered").length,
                  },
                  {
                    key: "cancelled",
                    label: "Cancelled",
                    count: orders.filter((o) => o.status?.toLowerCase() === "cancelled").length,
                  },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveFilter(tab.key)}
                    className={`py-3 px-6 rounded-xl font-medium text-sm transition-all duration-200 ${
                      activeFilter === tab.key
                        ? "bg-white text-[#3CA047] shadow-lg"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </nav>

              {/* Mobile Tabs */}
              <nav className="lg:hidden flex space-x-2 overflow-x-auto scrollbar-hide">
                {[
                  { key: "all", label: "All", count: orders.length },
                  {
                    key: "processing||pending",
                    label: "Processing",
                    count: orders.filter((o) => ["processing", "pending"].includes(o.status?.toLowerCase())).length,
                  },
                  {
                    key: "shipped",
                    label: "Shipped",
                    count: orders.filter((o) => o.status?.toLowerCase() === "shipped").length,
                  },
                  {
                    key: "delivered",
                    label: "Delivered",
                    count: orders.filter((o) => o.status?.toLowerCase() === "delivered").length,
                  },
                  {
                    key: "cancelled",
                    label: "Cancelled",
                    count: orders.filter((o) => o.status?.toLowerCase() === "cancelled").length,
                  },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveFilter(tab.key)}
                    className={`py-2 px-4 rounded-lg font-medium text-sm whitespace-nowrap transition-all duration-200 ${
                      activeFilter === tab.key
                        ? "bg-white text-[#3CA047] shadow-lg"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Empty State or Orders List */}
          {orders.length === 0 || filteredOrders.length === 0 ? (
            <div className="text-center py-12 lg:py-16">
              <div className="bg-white rounded-2xl p-8 max-w-md mx-auto shadow-2xl">
                <Package className="w-16 h-16 lg:w-24 lg:h-24 mx-auto text-gray-300 mb-6" />
                <h2 className="text-lg lg:text-xl font-semibold text-gray-900 mb-2">No orders found</h2>
                <p className="text-sm lg:text-base text-gray-500 mb-6">You haven't placed any orders yet.</p>
                <Link
                  to="/products"
                  className="inline-block bg-gradient-to-r from-[#3CA047] to-[#78D184] text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all duration-200"
                >
                  Start Shopping
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4 lg:space-y-6">
              {filteredOrders.map((order) => (
                <div key={order.id} className="bg-white rounded-2xl shadow-xl border border-white/20 overflow-hidden">
                  {/* Order Header */}
                  <div className="px-4 lg:px-6 py-3 lg:py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
                    <div className="flex flex-col space-y-2 lg:space-y-0 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex items-center space-x-3 lg:space-x-4">
                        <div>
                          <p className="text-sm font-medium text-gray-900 flex items-center gap-2">
                            <Package className="w-4 h-4 text-[#3CA047]" />
                            Order #{order.orderId || order.id}
                          </p>
                          <div className="flex items-center space-x-3 lg:space-x-4 mt-1">
                            <div className="flex items-center text-xs lg:text-sm text-gray-500">
                              <Calendar className="w-3 h-3 lg:w-4 lg:h-4 mr-1" />
                              {formatDate(order.createdOn)}
                            </div>
                            {order.userAddress?.city && (
                              <div className="flex items-center text-xs lg:text-sm text-gray-500">
                                <MapPin className="w-3 h-3 lg:w-4 lg:h-4 mr-1" />
                                {order.userAddress.city}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between lg:justify-end space-x-3 lg:space-x-4">
                        <span
                          className={`inline-flex items-center px-2 lg:px-3 py-1 rounded-full text-xs lg:text-sm font-medium border ${getStatusColor(order.status)}`}
                        >
                          {getStatusIcon(order.status)}
                          <span className="ml-1 lg:ml-2 capitalize">{getFriendlyStatusLabel(order.status)}</span>
                        </span>
                        <span className="text-base lg:text-lg font-semibold text-gray-900 flex items-center gap-1">
                          <CreditCard className="w-4 h-4 text-[#3CA047]" />₹{order.totalAmount?.toFixed(2) || "0.00"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="px-4 lg:px-6 py-3 lg:py-4">
                    <div className="space-y-3 lg:space-y-4">
                      {order.cartList?.map((item, index) => (
                        <div key={index} className="flex items-center space-x-3 lg:space-x-4">
                          <div className="flex-shrink-0">
                            <img
                              src={item.image || "/placeholder.svg"}
                              alt={item.name}
                              className="w-16 h-16 lg:w-20 lg:h-20 object-cover rounded-lg border border-gray-200 shadow-sm"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-gray-900 truncate">{item.name}</h4>
                            <p className="text-xs lg:text-sm text-gray-500 mt-1">
                              {item.size?.size && `Size: ${item.size.size}`}
                              {item.color?.name && ` | Color: ${item.color.name}`}
                            </p>
                            <p className="text-xs lg:text-sm text-gray-500">Qty: {item.quantity}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Order Actions */}
                  <div className="px-4 lg:px-6 py-3 lg:py-4 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
                    <div className="flex flex-col space-y-3 lg:space-y-0 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex items-center space-x-2 text-xs lg:text-sm text-gray-600">
                        {order.status?.toLowerCase() === "delivered" && (
                          <span className="text-green-600 flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" />
                            Delivered on {formatDate(order.updatedAt)}
                          </span>
                        )}
                        {order.status?.toLowerCase() === "shipped" && (
                          <span className="text-orange-600 flex items-center gap-1">
                            <Truck className="w-4 h-4" />
                            Shipped on {formatDate(order.updatedAt)}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 lg:gap-3">
                        <button
                          onClick={() => handleTrackOrder(order.id)}
                          className="flex items-center gap-1 lg:gap-2 text-[#3CA047] hover:text-[#2A7D37] text-xs lg:text-sm font-medium transition-colors bg-[#3CA047]/10 px-3 py-1 rounded-lg hover:bg-[#3CA047]/20"
                        >
                          <Eye className="w-3 h-3 lg:w-4 lg:h-4" />
                          View Details
                        </button>
                        {order.status?.toLowerCase() === "delivered" && (
                          <>
                            <button className="flex items-center gap-1 lg:gap-2 text-blue-600 hover:text-blue-700 text-xs lg:text-sm font-medium transition-colors bg-blue-50 px-3 py-1 rounded-lg hover:bg-blue-100">
                              <RotateCcw className="w-3 h-3 lg:w-4 lg:h-4" />
                              Return
                            </button>
                            <button
                              onClick={() => handleBuyAgain(order.cartList)}
                              className="flex items-center gap-1 lg:gap-2 text-purple-600 hover:text-purple-700 text-xs lg:text-sm font-medium transition-colors bg-purple-50 px-3 py-1 rounded-lg hover:bg-purple-100"
                            >
                              <ShoppingCart className="w-3 h-3 lg:w-4 lg:h-4" />
                              Buy Again
                            </button>
                          </>
                        )}
                        {(order.status?.toLowerCase() === "processing" ||
                          order.status?.toLowerCase() === "pending") && (
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            className="flex items-center gap-1 lg:gap-2 text-red-600 hover:text-red-700 text-xs lg:text-sm font-medium transition-colors bg-red-50 px-3 py-1 rounded-lg hover:bg-red-100"
                          >
                            <X className="w-3 h-3 lg:w-4 lg:h-4" />
                            Cancel Order
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {trackingModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-[#3CA047] to-[#78D184]">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Package className="w-5 h-5" />
                Order Details
              </h3>
              <button onClick={() => setTrackingModalOpen(false)} className="text-white hover:text-white/80">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              {/* Order Summary */}
              <div className="mb-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 flex items-center gap-1">
                      <Package className="w-4 h-4" />
                      Order Number
                    </h4>
                    <p className="text-lg font-semibold">#{selectedOrder.orderId || selectedOrder.id}</p>
                  </div>
                  <div className="text-right">
                    <h4 className="text-sm font-medium text-gray-500">Status</h4>
                    <p className="text-lg font-semibold capitalize">{getFriendlyStatusLabel(selectedOrder.status)}</p>
                  </div>
                </div>
                <div className="flex justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Order Date
                    </h4>
                    <p className="text-sm">{formatDateTime(selectedOrder.createdOn)}</p>
                  </div>
                  <div className="text-right">
                    <h4 className="text-sm font-medium text-gray-500 flex items-center gap-1 justify-end">
                      <CreditCard className="w-4 h-4" />
                      Total Amount
                    </h4>
                    <p className="text-sm">₹{selectedOrder.totalAmount?.toFixed(2) || "0.00"}</p>
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="mb-6 border-t border-gray-200 pt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#3CA047]" />
                  Shipping Address
                </h4>
                {selectedOrder.userAddress && (
                  <div className="text-sm bg-gray-50 p-4 rounded-lg">
                    <p className="font-medium flex items-center gap-1">
                      <User className="w-4 h-4 text-[#3CA047]" />
                      {selectedOrder.userAddress.name} {selectedOrder.userAddress.lastname}
                    </p>
                    <p className="mt-1">{selectedOrder.userAddress.address}</p>
                    <p>
                      {selectedOrder.userAddress.city}, {selectedOrder.userAddress.state}
                    </p>
                    <p>{selectedOrder.userAddress.pinCode}</p>
                    <p className="flex items-center gap-1 mt-2">
                      <Phone className="w-4 h-4 text-[#3CA047]" />
                      {selectedOrder.userAddress.number}
                    </p>
                  </div>
                )}
              </div>

              {/* Order Items */}
              <div className="mb-6 border-t border-gray-200 pt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#3CA047]" />
                  Order Items
                </h4>
                <div className="space-y-4">
                  {selectedOrder.cartList?.map((item, index) => (
                    <div key={index} className="flex items-start space-x-4 bg-gray-50 p-4 rounded-lg">
                      <div className="flex-shrink-0">
                        <img
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-lg border border-gray-200 shadow-sm"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900">{item.name}</h4>
                        <p className="text-sm text-gray-500 mt-1">
                          {item.size?.size && `Size: ${item.size.size}`}
                          {item.color?.name && ` | Color: ${item.color.name}`}
                        </p>
                        <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                        <p className="text-sm font-medium text-gray-900 mt-1">
                          ₹{(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#3CA047]" />
                  Order Summary
                </h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="text-gray-500">Subtotal</div>
                    <div className="text-right">₹{selectedOrder.subtotal?.toFixed(2) || "0.00"}</div>
                    <div className="text-gray-500">Shipping</div>
                    <div className="text-right">₹0.00</div>
                    <div className="text-gray-500">Tax</div>
                    <div className="text-right">₹{selectedOrder.tax?.toFixed(2) || "0.00"}</div>
                    {selectedOrder.couponDiscount > 0 && (
                      <>
                        <div className="text-gray-500 flex items-center gap-1">
                          <Tag className="w-3 h-3" />
                          Discount
                        </div>
                        <div className="text-right text-green-600">
                          -₹{selectedOrder.couponDiscount?.toFixed(2) || "0.00"}
                        </div>
                      </>
                    )}
                    <div className="font-medium border-t pt-2">Total</div>
                    <div className="font-medium text-right border-t pt-2">
                      ₹{selectedOrder.totalAmount?.toFixed(2) || "0.00"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100 flex justify-end">
              <button
                onClick={() => setTrackingModalOpen(false)}
                className="px-6 py-2 bg-gradient-to-r from-[#3CA047] to-[#78D184] text-white rounded-lg hover:shadow-lg transition-all duration-200 flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
