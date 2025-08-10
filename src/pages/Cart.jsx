

"use client"
import { Link, useNavigate } from "react-router-dom"
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import { useCart } from "../components/contexts/CartContext"
import { useAuth } from "../components/contexts/AuthContext"
import { toast } from "react-toastify"
import { doc, getDoc } from "firebase/firestore"
import { db } from "../config/firebase"
import { useEffect, useState } from "react"

export default function Cart() {
  const { state, updateQuantity, removeFromCart, clearCart } = useCart()
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [productStockStatus, setProductStockStatus] = useState({})
  const [loading, setLoading] = useState(true)
  const [quantityUpdates, setQuantityUpdates] = useState({})

  useEffect(() => {
    const fetchProductDetails = async () => {
      if (state.items.length === 0) {
        setLoading(false)
        return
      }

      try {
        const stockData = {}
        for (const item of state.items) {
          // Only fetch if we don't already have the stock info
          if (!item.stockStatus || !item.taxRate) {
            const productRef = doc(db, "products", item.productId)
            const productSnap = await getDoc(productRef)
            if (productSnap.exists()) {
              const productData = productSnap.data()
              stockData[item.cartItemId] = {
                stockStatus: productData.stockStatus || "in_stock",
                stock: productData.stock || 0,
                maxQuantity: Math.min(productData.stock || 10, 10),
                taxRate: productData.taxRate || 5
              }
            }
          } else {
            // Use the stock info already in the cart item
            stockData[item.cartItemId] = {
              stockStatus: item.stockStatus,
              stock: item.stock,
              maxQuantity: item.maxQuantity,
              taxRate: item.taxRate
            }
          }
        }
        setProductStockStatus(stockData)
      } catch (error) {
        toast.error("Failed to check product availability")
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    fetchProductDetails()
  }, [state.items])

  const handleQuantityChange = (cartItemId, newQuantity) => {
    setQuantityUpdates(prev => ({ ...prev, [cartItemId]: newQuantity }))
    updateQuantity(cartItemId, newQuantity, () => {
      setQuantityUpdates(prev => {
        const newUpdates = { ...prev }
        delete newUpdates[cartItemId]
        return newUpdates
      })
    })
  }

  const handleProceedToCheckout = () => {
    if (!currentUser) {
      toast.info("Please login to proceed to checkout")
      navigate("/login", { state: { from: "/cart" } })
      return
    }

    const outOfStockItems = state.items.filter(item => {
      const stockInfo = productStockStatus[item.cartItemId] || {}
      return stockInfo.stockStatus !== "in_stock"
    })

    if (outOfStockItems.length > 0) {
      toast.error("Some items in your cart are out of stock")
      return
    }

    navigate("/checkout")
  }

  const calculateTotalTax = () => {
    return state.items.reduce((total, item) => {
      const taxRate = (productStockStatus[item.cartItemId]?.taxRate || item.taxRate || 5)
      return total + (item.price * item.quantity * taxRate) / 100
    }, 0)
  }

  const calculateItemSubtotal = (item) => {
    const displayedQuantity = quantityUpdates[item.cartItemId] ?? item.quantity
    return (item.price * displayedQuantity).toFixed(2)
  }

  const calculateDiscountPercentage = (originalPrice, salePrice) => {
    if (!originalPrice || originalPrice <= salePrice) return 0
    return Math.round(((originalPrice - salePrice) / originalPrice) * 100)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  if (state.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-6 sm:p-8 text-center">
            <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Add some delicious treats to get started!</p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-orange-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-orange-700 transition-colors text-sm sm:text-base"
            >
              <ShoppingBag className="w-4 sm:w-5 h-4 sm:h-5" />
              Start Shopping
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-center gap-4 mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Shopping Cart ({state.totalItems} {state.totalItems === 1 ? 'item' : 'items'})
          </h1>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="lg:w-2/3">
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-4 sm:p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-900">Cart Items</h2>
                  <button
                    onClick={clearCart}
                    className="text-red-600 hover:text-red-700 text-xs sm:text-sm font-medium transition-colors"
                  >
                    Clear Cart
                  </button>
                </div>
              </div>

              <div className="divide-y divide-gray-200">
                {state.items.map((item) => {
                  const stockInfo = productStockStatus[item.cartItemId] || {}
                  const isOutOfStock = stockInfo.stockStatus !== "in_stock"
                  const maxQuantity = stockInfo.maxQuantity || item.maxQuantity || 10
                  const taxRate = stockInfo.taxRate || item.taxRate || 5
                  const originalPrice = item.originalPrice || item.price
                  const discountPercentage = calculateDiscountPercentage(originalPrice, item.price)
                  const displayedQuantity = quantityUpdates[item.cartItemId] ?? item.quantity
                  const itemSubtotal = calculateItemSubtotal(item)

                  return (
                    <div key={item.cartItemId} className="p-4 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="w-full sm:w-20 h-20 flex-shrink-0">
                          <img
                            src={item.image || "/placeholder.svg"}
                            alt={item.name}
                            className="w-full h-full object-contain rounded-lg"
                            onError={(e) => e.target.src = "/placeholder.svg"}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start gap-2">
                            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">
                              {item.name}
                            </h3>
                            <button
                              onClick={() => removeFromCart(item.cartItemId)}
                              className="p-1 sm:p-2 text-red-600 hover:text-red-700 transition-colors sm:hidden"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          
                          <div className="flex flex-wrap gap-2 mt-1">
                            {item.selectedColor && (
                              <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                                Color: {item.selectedColor.name}
                              </span>
                            )}
                            {item.selectedSize && (
                              <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                                Size: {item.selectedSize.size}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 mt-2">
                            <span className="font-bold text-orange-600 text-sm sm:text-base">
                              ₹{item.price.toFixed(2)}
                            </span>
                            {discountPercentage > 0 && (
                              <>
                                <span className="text-xs sm:text-sm text-gray-400 line-through">
                                  ₹{originalPrice.toFixed(2)}
                                </span>
                                <span className="text-xs bg-green-100 text-green-800 px-1 py-0.5 rounded">
                                  {discountPercentage}% OFF
                                </span>
                              </>
                            )}
                          </div>

                          <div className="text-xs text-gray-500 mt-1">
                            Tax: {taxRate}%
                          </div>

                          {/* {isOutOfStock ? (
                            <span className="text-xs text-red-600 mt-1">Out of Stock</span>
                          ) : (
                            <span className="text-xs text-green-600 mt-1">
                              In Stock ({stockInfo.stock || item.stock || 0} available)
                            </span>
                          )} */}
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4">
                          <div className="flex flex-col items-end gap-2">
                            <div className="flex items-center gap-2 sm:gap-3">
                              <button
                                onClick={() => handleQuantityChange(item.cartItemId, item.quantity - 1)}
                                disabled={item.quantity <= 1 || isOutOfStock}
                                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center transition-colors ${
                                  item.quantity <= 1 || isOutOfStock
                                    ? 'border-gray-200 text-gray-400 cursor-not-allowed' 
                                    : 'border-gray-300 hover:bg-gray-50'
                                }`}
                              >
                                <Minus className="w-3 sm:w-4 h-3 sm:h-4" />
                              </button>
                              <span className={`w-6 text-center font-medium text-sm sm:text-base ${
                                isOutOfStock ? 'text-gray-400' : ''
                              }`}>
                                {displayedQuantity}
                              </span>
                              <button
                                onClick={() => handleQuantityChange(item.cartItemId, item.quantity + 1)}
                                disabled={item.quantity >= maxQuantity || isOutOfStock}
                                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center transition-colors ${
                                  item.quantity >= maxQuantity || isOutOfStock
                                    ? 'border-gray-200 text-gray-400 cursor-not-allowed' 
                                    : 'border-gray-300 hover:bg-gray-50'
                                }`}
                              >
                                <Plus className="w-3 sm:w-4 h-3 sm:h-4" />
                              </button>
                            </div>
                            <div className="text-sm font-medium">
                              ₹{itemSubtotal}
                            </div>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.cartItemId)}
                            className="p-2 text-red-600 hover:text-red-700 transition-colors hidden sm:block"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="lg:w-1/3">
            <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 sticky top-6">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-600">Subtotal ({state.totalItems} items)</span>
                  <span className="font-medium">₹{state.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium text-green-600">Free</span>
                </div>
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium">₹{calculateTotalTax().toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 mb-4 sm:mb-6">
                <div className="flex justify-between">
                  <span className="text-base sm:text-lg font-semibold text-gray-900">Total</span>
                  <span className="text-base sm:text-lg font-bold text-orange-600">
                    ₹{(state.totalAmount + calculateTotalTax()).toFixed(2)}
                  </span>
                </div>
              </div>

              <button 
                onClick={handleProceedToCheckout}
                disabled={
                  state.items.some(item => {
                    const stockInfo = productStockStatus[item.cartItemId] || {}
                    return stockInfo.stockStatus !== "in_stock"
                  }) || loading
                }
                className={`w-full py-2 sm:py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors mb-3 text-sm sm:text-base ${
                  state.items.some(item => {
                    const stockInfo = productStockStatus[item.cartItemId] || {}
                    return stockInfo.stockStatus !== "in_stock"
                  }) || loading
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-orange-600 text-white'
                }`}
              >
                Proceed to Checkout
              </button>

              {state.items.some(item => {
                const stockInfo = productStockStatus[item.cartItemId] || {}
                return stockInfo.stockStatus !== "in_stock"
              }) && (
                <p className="text-red-500 text-xs sm:text-sm mb-3 text-center">
                  Remove out of stock items to proceed
                </p>
              )}

              <Link
                to="/"
                className="block w-full text-center text-orange-600 hover:text-orange-700 font-medium transition-colors text-sm sm:text-base"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// "use client"
// import { Link, useNavigate } from "react-router-dom"
// import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
// import { useCart } from "../components/contexts/CartContext"
// import { useAuth } from "../components/contexts/AuthContext"
// import { toast } from "react-toastify"
// import { doc, getDoc } from "firebase/firestore"
// import { db } from "../config/firebase"
// import { useEffect, useState } from "react"

// export default function Cart() {
//   const { state, updateQuantity, removeFromCart, clearCart } = useCart()
//   const { currentUser } = useAuth()
//   const navigate = useNavigate()
//   const [productStockStatus, setProductStockStatus] = useState({})
//   const [loading, setLoading] = useState(true)
//   const [quantityUpdates, setQuantityUpdates] = useState({})

//   useEffect(() => {
//     const fetchProductDetails = async () => {
//       if (state.items.length === 0) {
//         setLoading(false)
//         return
//       }

//       try {
//         const stockData = {}
//         for (const item of state.items) {
//           // For size variations, we need to check stock for the specific size
//           if (item.selectedSize) {
//             const productRef = doc(db, "products", item.productId)
//             const productSnap = await getDoc(productRef)
            
//             if (productSnap.exists()) {
//               const productData = productSnap.data()
//               // Find the specific size variation
//               const sizeVariation = productData.sizeVariations?.find(
//                 size => size.size === item.selectedSize.size
//               )
              
//               stockData[item.cartItemId] = {
//                 stockStatus: sizeVariation?.stockStatus || productData.stockStatus || "in_stock",
//                 stock: sizeVariation?.stock || productData.stock || 0,
//                 maxQuantity: Math.min(sizeVariation?.stock || productData.stock || 10, 10),
//                 taxRate: productData.taxRate || 5
//               }
//             }
//           } else {
//             // Regular product without size variations
//             const productRef = doc(db, "products", item.productId)
//             const productSnap = await getDoc(productRef)
            
//             if (productSnap.exists()) {
//               const productData = productSnap.data()
//               stockData[item.cartItemId] = {
//                 stockStatus: productData.stockStatus || "in_stock",
//                 stock: productData.stock || 0,
//                 maxQuantity: Math.min(productData.stock || 10, 10),
//                 taxRate: productData.taxRate || 5
//               }
//             }
//           }
//         }
//         setProductStockStatus(stockData)
//       } catch (error) {
//         toast.error("Failed to check product availability")
//         console.error(error)
//       } finally {
//         setLoading(false)
//       }
//     }

//     fetchProductDetails()
//   }, [state.items])

//   const handleQuantityChange = (cartItemId, newQuantity) => {
//     setQuantityUpdates(prev => ({ ...prev, [cartItemId]: newQuantity }))
//     updateQuantity(cartItemId, newQuantity, () => {
//       setQuantityUpdates(prev => {
//         const newUpdates = { ...prev }
//         delete newUpdates[cartItemId]
//         return newUpdates
//       })
//     })
//   }

//   const handleProceedToCheckout = () => {
//     if (!currentUser) {
//       toast.info("Please login to proceed to checkout")
//       navigate("/login", { state: { from: "/cart" } })
//       return
//     }

//     const outOfStockItems = state.items.filter(item => {
//       const stockInfo = productStockStatus[item.cartItemId] || {}
//       return stockInfo.stockStatus !== "in_stock"
//     })

//     if (outOfStockItems.length > 0) {
//       toast.error("Some items in your cart are out of stock")
//       return
//     }

//     navigate("/checkout")
//   }

//   const calculateTotalTax = () => {
//     return state.items.reduce((total, item) => {
//       const taxRate = productStockStatus[item.cartItemId]?.taxRate || item.taxRate || 5
//       return total + (item.price * item.quantity * taxRate) / 100
//     }, 0)
//   }

//   const calculateItemSubtotal = (item) => {
//     const displayedQuantity = quantityUpdates[item.cartItemId] ?? item.quantity
//     return (item.price * displayedQuantity).toFixed(2)
//   }

//   const calculateDiscountPercentage = (originalPrice, salePrice) => {
//     if (!originalPrice || originalPrice <= salePrice) return 0
//     return Math.round(((originalPrice - salePrice) / originalPrice) * 100)
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
//       </div>
//     )
//   }

//   if (state.items.length === 0) {
//     return (
//       <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6">
//         <div className="max-w-4xl mx-auto">
//           <div className="bg-white rounded-lg shadow-sm p-6 sm:p-8 text-center">
//             <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
//             <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
//             <p className="text-gray-600 mb-6">Add some delicious treats to get started!</p>
//             <Link
//               to="/"
//               className="inline-flex items-center gap-2 bg-orange-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-orange-700 transition-colors text-sm sm:text-base"
//             >
//               <ShoppingBag className="w-4 sm:w-5 h-4 sm:h-5" />
//               Start Shopping
//             </Link>
//           </div>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6">
//       <div className="max-w-4xl mx-auto">
//         <div className="flex flex-col sm:flex-row sm:items-center justify-center gap-4 mb-6">
//           <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
//             Shopping Cart ({state.totalItems} {state.totalItems === 1 ? 'item' : 'items'})
//           </h1>
//         </div>

//         <div className="flex flex-col lg:flex-row gap-6">
//           <div className="lg:w-2/3">
//             <div className="bg-white rounded-lg shadow-sm">
//               <div className="p-4 sm:p-6 border-b border-gray-200">
//                 <div className="flex items-center justify-between">
//                   <h2 className="text-base sm:text-lg font-semibold text-gray-900">Cart Items</h2>
//                   <button
//                     onClick={clearCart}
//                     className="text-red-600 hover:text-red-700 text-xs sm:text-sm font-medium transition-colors"
//                   >
//                     Clear Cart
//                   </button>
//                 </div>
//               </div>

//               <div className="divide-y divide-gray-200">
//                 {state.items.map((item) => {
//                   const stockInfo = productStockStatus[item.cartItemId] || {}
//                   const isOutOfStock = stockInfo.stockStatus !== "in_stock"
//                   const maxQuantity = stockInfo.maxQuantity || item.maxQuantity || 10
//                   const taxRate = stockInfo.taxRate || item.taxRate || 5
//                   const originalPrice = item.originalPrice || item.price
//                   const discountPercentage = calculateDiscountPercentage(originalPrice, item.price)
//                   const displayedQuantity = quantityUpdates[item.cartItemId] ?? item.quantity
//                   const itemSubtotal = calculateItemSubtotal(item)

//                   return (
//                     <div key={item.cartItemId} className="p-4 sm:p-6">
//                       <div className="flex flex-col sm:flex-row sm:items-center gap-4">
//                         <div className="w-full sm:w-20 h-20 flex-shrink-0">
//                           <img
//                             src={item.image || "/placeholder.svg"}
//                             alt={item.name}
//                             className="w-full h-full object-contain rounded-lg"
//                             onError={(e) => e.target.src = "/placeholder.svg"}
//                           />
//                         </div>

//                         <div className="flex-1 min-w-0">
//                           <div className="flex justify-between items-start gap-2">
//                             <h3 className="font-semibold text-gray-900 text-sm sm:text-base">
//                               {item.name}
//                             </h3>
//                             <button
//                               onClick={() => removeFromCart(item.cartItemId)}
//                               className="p-1 sm:p-2 text-red-600 hover:text-red-700 transition-colors sm:hidden"
//                             >
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           </div>
                          
//                           {/* Display size and color variations */}
//                           <div className="flex flex-wrap gap-2 mt-1">
//                             {item.selectedColor && (
//                               <span className="text-xs px-2 py-1 bg-gray-100 rounded">
//                                 Color: {item.selectedColor.name}
//                               </span>
//                             )}
//                             {item.selectedSize && (
//                               <span className="text-xs px-2 py-1 bg-gray-100 rounded">
//                                 Size: {item.selectedSize.size}
//                               </span>
//                             )}
//                           </div>

//                           {/* Price display with discount if applicable */}
//                           <div className="flex items-center gap-2 mt-2">
//                             <span className="font-bold text-orange-600 text-sm sm:text-base">
//                               ₹{item.price.toFixed(2)}
//                             </span>
//                             {discountPercentage > 0 && (
//                               <>
//                                 <span className="text-xs sm:text-sm text-gray-400 line-through">
//                                   ₹{originalPrice.toFixed(2)}
//                                 </span>
//                                 <span className="text-xs bg-green-100 text-green-800 px-1 py-0.5 rounded">
//                                   {discountPercentage}% OFF
//                                 </span>
//                               </>
//                             )}
//                           </div>

//                           <div className="text-xs text-gray-500 mt-1">
//                             Tax: {taxRate}%
//                           </div>

//                           {/* Stock status */}
//                           {isOutOfStock ? (
//                             <span className="text-xs text-red-600 mt-1">Out of Stock</span>
//                           ) : (
//                             <span className="text-xs text-green-600 mt-1">
//                               In Stock ({stockInfo.stock || item.stock || 0} available)
//                             </span>
//                           )}
//                         </div>

//                         {/* Quantity controls */}
//                         <div className="flex items-center justify-between sm:justify-end gap-4">
//                           <div className="flex flex-col items-end gap-2">
//                             <div className="flex items-center gap-2 sm:gap-3">
//                               <button
//                                 onClick={() => handleQuantityChange(item.cartItemId, item.quantity - 1)}
//                                 disabled={item.quantity <= 1 || isOutOfStock}
//                                 className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center transition-colors ${
//                                   item.quantity <= 1 || isOutOfStock
//                                     ? 'border-gray-200 text-gray-400 cursor-not-allowed' 
//                                     : 'border-gray-300 hover:bg-gray-50'
//                                 }`}
//                               >
//                                 <Minus className="w-3 sm:w-4 h-3 sm:h-4" />
//                               </button>
//                               <span className={`w-6 text-center font-medium text-sm sm:text-base ${
//                                 isOutOfStock ? 'text-gray-400' : ''
//                               }`}>
//                                 {displayedQuantity}
//                               </span>
//                               <button
//                                 onClick={() => handleQuantityChange(item.cartItemId, item.quantity + 1)}
//                                 disabled={item.quantity >= maxQuantity || isOutOfStock}
//                                 className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center transition-colors ${
//                                   item.quantity >= maxQuantity || isOutOfStock
//                                     ? 'border-gray-200 text-gray-400 cursor-not-allowed' 
//                                     : 'border-gray-300 hover:bg-gray-50'
//                                 }`}
//                               >
//                                 <Plus className="w-3 sm:w-4 h-3 sm:h-4" />
//                               </button>
//                             </div>
//                             <div className="text-sm font-medium">
//                               ₹{itemSubtotal}
//                             </div>
//                           </div>

//                           <button
//                             onClick={() => removeFromCart(item.cartItemId)}
//                             className="p-2 text-red-600 hover:text-red-700 transition-colors hidden sm:block"
//                           >
//                             <Trash2 className="w-5 h-5" />
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   )
//                 })}
//               </div>
//             </div>
//           </div>

//           {/* Order Summary */}
//           <div className="lg:w-1/3">
//             <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 sticky top-6">
//               <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>

//               <div className="space-y-3 mb-4">
//                 <div className="flex justify-between text-xs sm:text-sm">
//                   <span className="text-gray-600">Subtotal ({state.totalItems} items)</span>
//                   <span className="font-medium">₹{state.totalAmount.toFixed(2)}</span>
//                 </div>
//                 <div className="flex justify-between text-xs sm:text-sm">
//                   <span className="text-gray-600">Shipping</span>
//                   <span className="font-medium text-green-600">Free</span>
//                 </div>
//                 <div className="flex justify-between text-xs sm:text-sm">
//                   <span className="text-gray-600">Tax</span>
//                   <span className="font-medium">₹{calculateTotalTax().toFixed(2)}</span>
//                 </div>
//               </div>

//               <div className="border-t border-gray-200 pt-4 mb-4 sm:mb-6">
//                 <div className="flex justify-between">
//                   <span className="text-base sm:text-lg font-semibold text-gray-900">Total</span>
//                   <span className="text-base sm:text-lg font-bold text-orange-600">
//                     ₹{(state.totalAmount + calculateTotalTax()).toFixed(2)}
//                   </span>
//                 </div>
//               </div>

//               <button 
//                 onClick={handleProceedToCheckout}
//                 disabled={
//                   state.items.some(item => {
//                     const stockInfo = productStockStatus[item.cartItemId] || {}
//                     return stockInfo.stockStatus !== "in_stock"
//                   }) || loading
//                 }
//                 className={`w-full py-2 sm:py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors mb-3 text-sm sm:text-base ${
//                   state.items.some(item => {
//                     const stockInfo = productStockStatus[item.cartItemId] || {}
//                     return stockInfo.stockStatus !== "in_stock"
//                   }) || loading
//                     ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
//                     : 'bg-orange-600 text-white'
//                 }`}
//               >
//                 Proceed to Checkout
//               </button>

//               {state.items.some(item => {
//                 const stockInfo = productStockStatus[item.cartItemId] || {}
//                 return stockInfo.stockStatus !== "in_stock"
//               }) && (
//                 <p className="text-red-500 text-xs sm:text-sm mb-3 text-center">
//                   Remove out of stock items to proceed
//                 </p>
//               )}

//               <Link
//                 to="/"
//                 className="block w-full text-center text-orange-600 hover:text-orange-700 font-medium transition-colors text-sm sm:text-base"
//               >
//                 Continue Shopping
//               </Link>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }