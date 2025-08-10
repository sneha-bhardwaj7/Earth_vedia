// "use client"
// import { useState, useEffect } from "react"
// import { Heart, Star, ShoppingCart } from "lucide-react"
// import { useCart } from "../components/contexts/CartContext"
// import { useWishlist } from "../components/contexts/WishlistContext"
// import { collection, query, where, getDocs } from "firebase/firestore"
// import { db } from "../config/firebase"

// export default function ProductCard({ product, onProductClick }) {
//   const { dispatch: cartDispatch } = useCart()
//   const { state: wishlistState, dispatch: wishlistDispatch } = useWishlist()
//   const [isAddingToCart, setIsAddingToCart] = useState(false)
//   const [rating, setRating] = useState(0)
//   const [reviewCount, setReviewCount] = useState(0)
//   const [loadingRating, setLoadingRating] = useState(true)
//   const [selectedSize, setSelectedSize] = useState(null)

//   const isInWishlist = wishlistState.items.some((item) => item.id === product.id)

//   // Fetch rating from feedback collection
//   useEffect(() => {
//     const fetchRating = async () => {
//       try {
//         setLoadingRating(true)
//         const feedbackQuery = query(collection(db, "feedback"), where("productId", "==", product.id))
//         const feedbackSnapshot = await getDocs(feedbackQuery)

//         if (!feedbackSnapshot.empty) {
//           const feedbacks = feedbackSnapshot.docs.map((doc) => doc.data())
//           const totalRating = feedbacks.reduce((sum, feedback) => sum + (feedback.rating || 0), 0)
//           const avgRating = totalRating / feedbacks.length
//           setRating(avgRating)
//           setReviewCount(feedbacks.length)
//         } else {
//           setRating(0)
//           setReviewCount(0)
//         }
//       } catch (error) {
//         console.error("Error fetching rating:", error)
//         setRating(0)
//         setReviewCount(0)
//       } finally {
//         setLoadingRating(false)
//       }
//     }

//     if (product.id) {
//       fetchRating()
//     }
//   }, [product.id])

//   const handleAddToCart = (e) => {
//     e.stopPropagation()
//     if (product.sizeVariations?.length > 0 && !selectedSize) return
    
//     setIsAddingToCart(true)
//     cartDispatch({
//       type: "ADD_TO_CART",
//       payload: {
//         id: product.id,
//         name: product.name,
//         price: selectedSize?.sellingPrice || product.discountedPrice ,
//         originalPrice: selectedSize?.price || product.price,
//         image: product.imageUrl || product.image,
//         selectedSize: selectedSize,
//         quantity: 1,
//         taxRate: product.taxRate || 5
//       },
//     })
//     setTimeout(() => setIsAddingToCart(false), 1000)
//   }

//   const handleWishlistToggle = (e) => {
//     e.stopPropagation()
//     if (isInWishlist) {
//       wishlistDispatch({ type: "REMOVE_FROM_WISHLIST", payload: product.id })
//     } else {
//       wishlistDispatch({
//         type: "ADD_TO_WISHLIST",
//         payload: {
//           id: product.id,
//           name: product.name,
//           price: product.discountedPrice || product.price,
//           originalPrice: product.price,
//           image: product.imageUrl || product.image,
//           sizeVariations: product.sizeVariations,
//           taxRate: product.taxRate || 5
//         },
//       })
//     }
//   }

//   const renderStars = (ratingValue) => {
//     if (loadingRating) {
//       return (
//         <div className="flex items-center gap-0.5">
//           {Array.from({ length: 5 }, (_, i) => (
//             <Star key={i} className="w-4 h-4 fill-gray-200 text-gray-200 animate-pulse" />
//           ))}
//         </div>
//       )
//     }

//     if (!ratingValue || ratingValue === 0) {
//       return (
//         <div className="flex items-center gap-0.5">
//           {Array.from({ length: 5 }, (_, i) => (
//             <Star key={i} className="w-4 h-4 fill-gray-200 text-gray-200" />
//           ))}
//           <span className="text-sm text-gray-400 ml-1">No reviews</span>
//         </div>
//       )
//     }

//     return (
//       <div className="flex items-center gap-0.5">
//         {Array.from({ length: 5 }, (_, i) => (
//           <Star
//             key={i}
//             className={`w-4 h-4 ${
//               i < Math.floor(ratingValue)
//                 ? "fill-yellow-400 text-yellow-400"
//                 : i < ratingValue
//                   ? "fill-yellow-200 text-yellow-400"
//                   : "fill-gray-200 text-gray-200"
//             }`}
//           />
//         ))}
//       </div>
//     )
//   }

//   const getPricingDetails = () => {
//     if (product.sizeVariations?.length > 0) {
//       if (!selectedSize) {
//         return {
//           sellingPrice: null,
//           mrp: null,
//           discountPercentage: 0,
//           showSizePrompt: true
//         }
//       }
//       return {
//         sellingPrice: selectedSize.sellingPrice,
//         mrp: selectedSize.price,
//         discountPercentage: Math.round(((selectedSize.price - selectedSize.sellingPrice) / selectedSize.price) * 100),
//         showSizePrompt: false
//       }
//     }
    
//     if (product.discountedPrice) {
//       return {
//         sellingPrice: product.discountedPrice,
//         mrp: product.price,
//         discountPercentage: Math.round(((product.price - product.discountedPrice) / product.price) * 100),
//         showSizePrompt: false
//       }
//     }
    
//     return {
//       sellingPrice: product.sellingPrice,
//       mrp: product.price,
//       discountPercentage: 0,
//       showSizePrompt: false
//     }
//   }

//   const { sellingPrice, mrp, discountPercentage, showSizePrompt } = getPricingDetails()
//   const imageUrl = product.imageUrl || product.image || "/placeholder.svg"

//   return (
//     <div className="w-full max-w-[280px] h-[460px] cursor-pointer hover:shadow-lg transition-shadow duration-200 border border-orange-200 rounded-xl overflow-hidden bg-white">
//       <div className="p-0 h-full flex flex-col">
//         <div className="relative h-48 bg-gray-50">
//           <img
//             src={imageUrl}
//             alt={product.name}
//             className="w-full h-full object-cover"
//             onError={(e) => { e.target.src = "/placeholder.svg" }}
//           />
//           <button
//             className={`absolute top-2 right-2 h-8 w-8 rounded-full flex items-center justify-center transition-colors ${
//               isInWishlist
//                 ? "bg-red-50 text-red-500 hover:bg-red-100"
//                 : "bg-white/80 text-gray-400 hover:bg-white hover:text-red-500"
//             }`}
//             onClick={handleWishlistToggle}
//           >
//             <Heart className={`h-4 w-4 ${isInWishlist ? "fill-current" : ""}`} />
//           </button>
//           {discountPercentage > 0 && !showSizePrompt && (
//             <div className="absolute top-2 left-2 bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
//               {discountPercentage}% OFF
//             </div>
//           )}
//         </div>

//         <div className="p-4 flex-1 flex flex-col justify-between">
//           <div className="space-y-2">
//             <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">{product.name}</h3>
//             <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>

//             <div className="flex items-center gap-1">
//               {renderStars(rating)}
//               {!loadingRating && rating > 0 && (
//                 <span className="text-sm text-gray-500 ml-1">
//                   {rating.toFixed(1)} {reviewCount > 0 ? `(${reviewCount} Reviews)` : ""}
//                 </span>
//               )}
//             </div>

//             {product.sizeVariations?.length > 0 && (
//               <div className="space-y-1">
//                 <h4 className="text-sm font-medium text-gray-700">
//                   {selectedSize ? `Size: ${selectedSize.size}` : "Select Size"}
//                 </h4>
//                 <div className="flex flex-wrap gap-2">
//                   {product.sizeVariations.map((size, index) => (
//                     <button
//                       key={index}
//                       className={`px-3 py-1 border rounded-md text-sm ${
//                         selectedSize?.size === size.size
//                           ? "border-orange-500 bg-orange-50 text-orange-600"
//                           : "border-gray-200 hover:border-gray-300"
//                       }`}
//                       onClick={(e) => {
//                         e.stopPropagation()
//                         setSelectedSize(size)
//                       }}
//                     >
//                       {size.size}
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             )}

//             <div className="flex flex-col">
//               {showSizePrompt ? (
//                 <span className="text-sm text-orange-600">Please select a size</span>
//               ) : (
//                 <>
//                   {sellingPrice !== null && (
//                     <div className="flex items-center gap-2">
//                       <span className="text-lg font-bold text-gray-900">₹{sellingPrice}</span>
//                       {mrp !== sellingPrice && (
//                         <span className="text-sm text-gray-400 line-through">₹{mrp}</span>
//                       )}
//                     </div>
//                   )}
//                 </>
//               )}
//             </div>
//           </div>

//           <button
//             className={`w-full py-2 mt-4 rounded-md flex items-center justify-center transition-colors ${
//               product.sizeVariations?.length > 0 && !selectedSize
//                 ? "bg-gray-300 text-gray-500 cursor-not-allowed"
//                 : "bg-orange-500 hover:bg-orange-600 text-white"
//             }`}
//             onClick={handleAddToCart}
//             disabled={isAddingToCart || (product.sizeVariations?.length > 0 && !selectedSize)}
//           >
//             <ShoppingCart className="w-4 h-4 mr-2" />
//             {product.sizeVariations?.length > 0 && !selectedSize
//               ? "Select Size"
//               : isAddingToCart
//               ? "Added!"
//               : "Add to cart"}
//           </button>
//         </div>
//       </div>
//     </div>
//   )
// }