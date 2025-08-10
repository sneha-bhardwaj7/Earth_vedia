"use client"
import { Link } from "react-router-dom"
import { Heart, ShoppingCart, Trash2, Star } from "lucide-react"
import { useWishlist } from "../components/contexts/WishlistContext"
import { useCart } from "../components/contexts/CartContext"
import { useState, useEffect } from "react"
import { collection, query, where, getDocs } from "firebase/firestore"
import { db } from "../config/firebase"

export default function Wishlist() {
  const {
    state: wishlistState,
    removeFromWishlist,
    clearWishlist,
    updateWishlistItemSize
  } = useWishlist()
  const { addToCart } = useCart()
  const [productRatings, setProductRatings] = useState({})

  useEffect(() => {
    const fetchRatings = async () => {
      const ratings = {}
      for (const item of wishlistState.items) {
        try {
          const feedbackQuery = query(collection(db, "feedback"), where("productId", "==", item.id))
          const feedbackSnap = await getDocs(feedbackQuery)

          if (!feedbackSnap.empty) {
            let totalRating = 0
            let count = 0
            feedbackSnap.forEach((doc) => {
              const data = doc.data()
              if (data.rating) {
                totalRating += data.rating
                count++
              }
            })
            ratings[item.id] = {
              average: count > 0 ? (totalRating / count).toFixed(1) : 0,
              count: count,
            }
          } else {
            ratings[item.id] = { average: 0, count: 0 }
          }
        } catch (error) {
          console.error("Error fetching ratings:", error)
          ratings[item.id] = { average: 0, count: 0 }
        }
      }
      setProductRatings(ratings)
    }

    if (wishlistState.items.length > 0) {
      fetchRatings()
    }
  }, [wishlistState.items])

  // const handleAddToCart = (item) => {
  //   if (item.sizeVariations?.length > 0 && !item.selectedSize) return

  //   const cartItem = {
  //     ...item,
  //     id: item.id,
  //     name: item.name,
  //     price: item.selectedSize?.sellingPrice || item.price,
  //     originalPrice: item.selectedSize?.price || item.originalPrice,
  //     image: item.image,
  //     selectedSize: item.selectedSize,
  //     selectedColor: item.selectedColor,
  //     quantity: 1,
  //     taxRate: item.taxRate || 5
  //   }

  //   addToCart(cartItem)
  //   removeFromWishlist(item.wishlistItemId)
  // }
  const handleAddToCart = (item) => {
    if (item.sizeVariations?.length > 0 && !item.selectedSize) return

    const cartItem = {
      id: item.id,
      name: item.name,
      price: item.selectedSize?.sellingPrice || item.price,
      originalPrice: item.selectedSize?.price || item.originalPrice,
      imageUrl: item.image , // Handle multiple image fields
      selectedSize: item.selectedSize,
      selectedColor: item.selectedColor,
      quantity: 1,
      taxRate: item.taxRate || 5,
      // Include any other fields your cart expects
      ...(item.sizeVariations && { sizeVariations: item.sizeVariations }),
      ...(item.colorVariations && { colorVariations: item.colorVariations }),
      // Include display fields if needed
      displayPrice: item.selectedSize?.sellingPrice || item.price,
      displaySize: item.selectedSize?.size || ''
    }

    addToCart(cartItem)
    removeFromWishlist(item.wishlistItemId)
  }

  const handleSizeChange = (wishlistItemId, sizeValue) => {
    const item = wishlistState.items.find(item => item.wishlistItemId === wishlistItemId)
    if (!item || !item.sizeVariations) return

    const selectedSize = item.sizeVariations.find(size => size.size === sizeValue)
    if (selectedSize) {
      updateWishlistItemSize(wishlistItemId, selectedSize)
    }
  }

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < Math.floor(rating)
            ? "fill-yellow-400 text-yellow-400"
            : i < rating
              ? "fill-yellow-200 text-yellow-400"
              : "text-gray-300"
          }`}
      />
    ))
  }

  if (wishlistState.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-2xl font-bold text-gray-900">My Wishlist (0 items)</h1>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-8 text-center">
              <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">Your wishlist is empty</h2>
              <p className="text-gray-600 mb-6">Save your favorite items for later!</p>
              <Link
                to="/"
                className="inline-flex items-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors"
              >
                <Heart className="w-5 h-5" />
                Start Browsing
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold text-gray-900">My Wishlist ({wishlistState.totalItems} items)</h1>
            <button
              onClick={clearWishlist}
              className="text-red-600 hover:text-red-700 text-sm font-medium transition-colors"
            >
              Clear Wishlist
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Saved Items</h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6">
              {wishlistState.items.map((item) => {
                const rating = productRatings[item.id] || { average: 0, count: 0 }
                const currentPrice = item.selectedSize?.sellingPrice || item.price
                const originalPrice = item.selectedSize?.price || item.originalPrice
                const discountPercentage = originalPrice > currentPrice
                  ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
                  : 0

                return (
                  <div
                    key={item.wishlistItemId}
                    className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow bg-white"
                  >
                    <div className="relative">
                      <button
                        onClick={() => removeFromWishlist(item.wishlistItemId)}
                        className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all z-10"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                      <Link to={`/product/${item.id}`}>
                        <div className="w-full h-48 p-4">
                          <img
                            src={item.image || "/placeholder.svg"}
                            alt={item.name}
                            className="w-full h-full object-contain rounded-lg"
                            onError={(e) => e.target.src = "/placeholder.svg"}
                          />
                        </div>
                      </Link>
                    </div>

                    <div className="p-4 space-y-3">
                      <Link to={`/product/${item.id}`}>
                        <h3 className="font-semibold text-gray-900 hover:text-orange-600 transition-colors line-clamp-2">
                          {item.name}
                        </h3>
                      </Link>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center">
                          {renderStars(Number.parseFloat(rating.average))}
                        </div>
                        <span className="text-sm text-gray-600">
                          {rating.average > 0 ? `${rating.average} (${rating.count})` : "No reviews"}
                        </span>
                      </div>

                      {item.sizeVariations?.length > 0 && (
                        <div className="space-y-2">
                          <span className="text-sm font-medium text-gray-700">Size:</span>
                          <select
                            value={item.selectedSize?.size || ""}
                            onChange={(e) => handleSizeChange(item.wishlistItemId, e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                          >
                            <option value="">Select Size</option>
                            {item.sizeVariations.map((size) => (
                              <option key={size.size} value={size.size}>
                                {size.size} - ₹{size.sellingPrice}
                                {size.price !== size.sellingPrice && (
                                  <span> (₹{size.price})</span>
                                )}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <span className="font-bold text-orange-600 text-lg">₹{currentPrice}</span>
                        {discountPercentage > 0 && (
                          <>
                            <span className="text-sm text-gray-400 line-through">₹{originalPrice}</span>
                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                              {discountPercentage}% OFF
                            </span>
                          </>
                        )}
                      </div>

                      <button
                        onClick={() => handleAddToCart(item)}
                        disabled={item.sizeVariations?.length > 0 && !item.selectedSize}
                        className={`w-full py-2.5 px-4 rounded-lg font-medium flex items-center justify-center gap-2 ${item.sizeVariations?.length > 0 && !item.selectedSize
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-orange-600 text-white hover:bg-orange-700 transition-colors"
                          }`}
                      >
                        <ShoppingCart className="w-4 h-4" />
                        {item.sizeVariations?.length > 0 && !item.selectedSize ? "Select Size" : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}