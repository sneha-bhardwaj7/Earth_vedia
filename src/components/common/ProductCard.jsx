"use client"
import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Star, ShoppingCart, Heart, ChevronDown } from "lucide-react"
import { useCart } from "../contexts/CartContext"
import { useWishlist } from "../contexts/WishlistContext"
import { toast } from "react-toastify"
import { collection, query, where, getDocs } from "firebase/firestore"
import { db } from "../../config/firebase"

export default function ProductCard({ product, onProductClick }) {
  const { addToCart } = useCart()
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const [rating, setRating] = useState(0)
  const [reviewCount, setReviewCount] = useState(0)
  const [loadingRating, setLoadingRating] = useState(true)
  const [selectedColor, setSelectedColor] = useState(product.colorVariations?.[0])
  const [selectedSize, setSelectedSize] = useState(product.sizeVariations?.[0])
  const [showSizeDropdown, setShowSizeDropdown] = useState(false)

  // Fetch rating from feedback collection
  useEffect(() => {
    const fetchRating = async () => {
      try {
        setLoadingRating(true)
        const feedbackQuery = query(collection(db, "feedback"), where("productId", "==", product.id))
        const feedbackSnapshot = await getDocs(feedbackQuery)

        if (!feedbackSnapshot.empty) {
          const feedbacks = feedbackSnapshot.docs.map((doc) => doc.data())
          const totalRating = feedbacks.reduce((sum, feedback) => sum + (feedback.rating || 0), 0)
          const avgRating = totalRating / feedbacks.length
          setRating(avgRating)
          setReviewCount(feedbacks.length)
        }
      } catch (error) {
        console.error("Error fetching rating:", error)
      } finally {
        setLoadingRating(false)
      }
    }

    if (product.id) fetchRating()
  }, [product.id])

  // Get current pricing details
  const getPricingDetails = () => {
    // If product has size variations
    if (product.sizeVariations?.length > 0) {
      const size = selectedSize || product.sizeVariations[0]
      return {
        sellingPrice: size?.sellingPrice,
        mrp: size?.price,
        discountPercentage: size ? Math.round(((size.price - size.sellingPrice) / size.price) * 100) : 0,
        showSizePrompt: !selectedSize && product.sizeVariations.length > 1
      }
    }
    
    // If product has discounted price
    if (product.discountedPrice) {
      return {
        sellingPrice: product.discountedPrice,
        mrp: product.price,
        discountPercentage: Math.round(((product.price - product.discountedPrice) / product.price) * 100),
        showSizePrompt: false
      }
    }
    
    // Default case (no discounts, no size variations)
    return {
      sellingPrice: product.price,
      mrp: product.price,
      discountPercentage: 0,
      showSizePrompt: false
    }
  }

  const { sellingPrice, mrp, discountPercentage, showSizePrompt } = getPricingDetails()

  const renderStars = () => {
    if (loadingRating) {
      return (
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} className="w-4 h-4 fill-gray-200 text-gray-200 animate-pulse" />
          ))}
        </div>
      )
    }

    if (!rating || rating === 0) {
      return (
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} className="w-4 h-4 fill-gray-200 text-gray-200" />
          ))}
          <span className="text-xs text-gray-400 ml-1">No reviews</span>
        </div>
      )
    }

    return (
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${
              i < Math.floor(rating)
                ? "fill-yellow-400 text-yellow-400"
                : i < rating
                  ? "fill-yellow-200 text-yellow-400"
                  : "fill-gray-200 text-gray-200"
            }`}
          />
        ))}
        <span className="text-xs text-gray-500 ml-1">
          {rating.toFixed(1)} {reviewCount > 0 ? `(${reviewCount})` : ""}
        </span>
      </div>
    )
  }

  // const handleAddToCart = () => {
  //   if (product.sizeVariations?.length > 0 && !selectedSize) {
  //     toast.warning("Please select a size")
  //     return
  //   }

  //   setIsAddingToCart(true)
    
  //   const cartItem = {
  //     ...product,
  //     selectedColor,
  //     selectedSize,
  //     price: sellingPrice, // Use the calculated selling price
  //     originalPrice: mrp,  // Use the calculated MRP
  //     displayPrice: sellingPrice,
  //     displaySize: selectedSize?.size || `${product.weight}${product.weightUnit}`,
  //     quantity: 1,
  //     taxRate: product.taxRate || 5
  //   }

  //   addToCart(cartItem)
  //   toast.success(`${product.name} added to cart`)
    
  //   setTimeout(() => setIsAddingToCart(false), 1000)
  // }
// In the handleAddToCart function, modify the cartItem object to include a unique identifier:
const handleAddToCart = () => {
  if (product.sizeVariations?.length > 0 && !selectedSize) {
    toast.warning("Please select a size")
    return
  }

  setIsAddingToCart(true)
  
  // Create a unique ID that combines product ID and size (if size variations exist)
  const uniqueId = product.sizeVariations?.length > 0 
    ? `${product.id}-${selectedSize?.size}` 
    : product.id

  const cartItem = {
    ...product,
    id: uniqueId, // This will make different sizes appear as different items
    originalId: product.id, // Keep reference to the original product ID
    selectedColor,
    selectedSize,
    price: sellingPrice,
    originalPrice: mrp,
    displayPrice: sellingPrice,
    displaySize: selectedSize?.size || `${product.weight}${product.weightUnit}`,
    quantity: 1,
    taxRate: product.taxRate || 5
  }

  addToCart(cartItem)
  toast.success(`${product.name} ${selectedSize?.size || ''} added to cart`)
  
  setTimeout(() => setIsAddingToCart(false), 1000)
}
  const handleWishlistToggle = () => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id)
      toast.info(`${product.name} removed from wishlist`)
    } else {
      addToWishlist({
        ...product,
        price: sellingPrice,
        originalPrice: mrp,
        image: product.imageUrl || product.thumbnails?.[0],
        taxRate: product.taxRate || 5
      })
      toast.success(`${product.name} added to wishlist`)
    }
  }
return (
  <div className="w-[280px] min-w-[280px] border border-[#72CC7E] rounded-xl m-4 flex flex-col overflow-hidden bg-white relative group">
    {/* Product Image */}
    <div className="relative h-48 w-full overflow-hidden">
      <Link to={`/product/${product.id}`} className="block h-full">
        <img
          src={product.imageUrl || product.thumbnails?.[0] || "/placeholder-product.png"}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = "/placeholder-product.png"
          }}
          loading="lazy"
        />
      </Link>

      {/* Wishlist Icon */}
      <button
        onClick={handleWishlistToggle}
        className={`absolute top-2 right-2 p-2 rounded-full border-2 transition-all ${
          isInWishlist(product.id)
            ? "bg-red-50 border-red-200 text-red-500"
            : "bg-white border-gray-200 text-gray-400 hover:border-[#72CC7E] hover:text-[#40A34B]"
        }`}
        aria-label={isInWishlist(product.id) ? "Remove from wishlist" : "Add to wishlist"}
      >
        <Heart className={`w-5 h-5 ${isInWishlist(product.id) ? "fill-current" : ""}`} />
      </button>

      {/* Discount Badge */}
      {discountPercentage > 0 && (
        <div className="absolute bottom-2 left-2 bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
          {discountPercentage}% OFF
        </div>
      )}

      {/* Featured Badge */}
      {product.featured === "yes" && (
        <div className="absolute bottom-2 right-2 bg-orange-500 text-white text-xs px-2 py-1 rounded">
          Featured
        </div>
      )}
    </div>

    {/* Product Info */}
    <div className="p-4 flex-1 flex flex-col">
      <Link to={`/product/${product.id}`} className="hover:underline">
        <h2 className="font-semibold text-lg text-gray-800 mb-1 line-clamp-1">{product.name}</h2>
        <p className="text-sm text-gray-500 mb-2 line-clamp-2">{product.subCategory || product.description}</p>
      </Link>

      {/* Rating */}
      <div className="mb-2">{renderStars()}</div>

      {/* Color Variations */}
      {product.colorVariations?.length > 0 && (
        <div className="mb-3">
          <p className="text-xs text-gray-500 mb-1">Color: {selectedColor?.name || "Select"}</p>
          <div className="flex gap-2">
            {product.colorVariations.map((color, index) => (
              <button
                key={`${product.id}-color-${index}`}
                className={`w-6 h-6 rounded-full border-2 ${selectedColor?.name === color.name ? "border-[#40A34B]" : "border-gray-200"}`}
                style={{ backgroundColor: color.color }}
                onClick={() => setSelectedColor(color)}
                title={color.name}
                aria-label={`Select color ${color.name}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Size Variations */}
      {product.sizeVariations?.length > 0 && (
        <div className="mb-3 relative">
          <p className="text-xs text-gray-500 mb-1">Size</p>
          <button
            className="flex items-center justify-between w-full border border-gray-200 rounded px-3 py-2 text-sm hover:border-[#72CC7E] transition-colors"
            onClick={() => setShowSizeDropdown(!showSizeDropdown)}
            aria-expanded={showSizeDropdown}
            aria-label="Select size"
          >
            <span>{selectedSize?.size || product.sizeVariations[0]?.size}</span>
            <ChevronDown size={16} className={`transition-transform ${showSizeDropdown ? "rotate-180" : ""}`} />
          </button>
          {showSizeDropdown && (
            <div
              className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded shadow-lg max-h-60 overflow-y-auto"
              onMouseLeave={() => setShowSizeDropdown(false)}
            >
              {product.sizeVariations.map((size, index) => (
                <button
                  key={`${product.id}-size-${index}`}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 ${
                    selectedSize?.size === size.size ? "bg-gray-100 font-medium" : ""
                  }`}
                  onClick={() => {
                    setSelectedSize(size)
                    setShowSizeDropdown(false)
                  }}
                >
                  {size.size} - ₹{size.sellingPrice} <span className="text-gray-400 line-through text-xs ml-1">₹{size.price}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Price Section */}
      <div className="mt-auto">
        <div className="flex items-center gap-2">
          {sellingPrice && (
            <>
              <span className="font-bold text-lg text-[#40A34B]">₹{sellingPrice}</span>
              {mrp > sellingPrice && (
                <span className="text-sm text-gray-400 line-through">₹{mrp}</span>
              )}
            </>
          )}
        </div>

        {/* Stock Status */}
        <div className="flex items-center justify-between mt-2">
          {product.stockStatus !== "in_stock" && (
            <span className="text-xs text-red-600">Out of Stock</span>
          )}
        </div>
      </div>
    </div>

    {/* Only Add to Cart Button */}
    <div className="p-4 pt-0 border-t border-gray-100">
      <button
        className={`w-full py-3 font-bold flex items-center justify-center gap-2 transition-colors rounded-lg ${
          product.stockStatus !== "in_stock"
            ? "bg-gray-200 text-gray-500 cursor-not-allowed"
            : product.sizeVariations?.length > 0 && !selectedSize
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-gradient-to-r from-[#72CC7E] to-[#40A34B] hover:opacity-90 text-white"
        }`}
        disabled={
          product.stockStatus !== "in_stock" ||
          (product.sizeVariations?.length > 0 && !selectedSize)
        }
        onClick={handleAddToCart}
      >
        <ShoppingCart size={18} />
        {product.stockStatus !== "in_stock"
          ? "Out of Stock"
          : product.sizeVariations?.length > 0 && !selectedSize
          ? "Select Size"
          : isAddingToCart
          ? "Added!"
          : "Add to Cart"}
      </button>
    </div>
  </div>
)
}