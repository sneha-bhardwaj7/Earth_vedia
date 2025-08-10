"use client"
 import { useParams, useNavigate } from "react-router-dom"
 import { Star, Heart, Plus, Minus, ShoppingCart, ArrowLeft, ArrowRight } from "lucide-react" // Added ArrowRight for "View all reviews"
 import { useState, useEffect } from "react"
 import { doc, getDoc, collection, query, where, getDocs, limit } from "firebase/firestore"
 import { db } from "../config/firebase"
 import { toast } from "react-toastify"
 import ProductCard from "../components/common/ProductCard";
 import { useWishlist } from "../components/contexts/WishlistContext"
 import { useCart } from "../components/contexts/CartContext"
 import { products } from "../data/products"
 
 export default function ProductDetailPage() {
   const { id } = useParams()
   const navigate = useNavigate()
   const [quantity, setQuantity] = useState(1)
   const [product, setProduct] = useState(null)
   const [similarProducts, setSimilarProducts] = useState([])
   const [loading, setLoading] = useState(true)
   const [error, setError] = useState(null)
   const [activeImage, setActiveImage] = useState(0)
   const [selectedColor, setSelectedColor] = useState(null)
   const [selectedSize, setSelectedSize] = useState(null)
   const [rating, setRating] = useState(0)
   const [reviewCount, setReviewCount] = useState(0)
   const [feedbacks, setFeedbacks] = useState([])
   const [loadingRating, setLoadingRating] = useState(true)
 
   const { addToCart } = useCart()
   const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()
 
   // Fetch product rating and feedback
   const fetchRatingAndFeedback = async (productId) => {
     try {
       setLoadingRating(true)
       const feedbackQuery = query(collection(db, "feedback"), where("productId", "==", productId))
       const feedbackSnapshot = await getDocs(feedbackQuery)
       if (!feedbackSnapshot.empty) {
         const feedbackData = feedbackSnapshot.docs.map((doc) => ({
           id: doc.id,
           ...doc.data(),
         }))
         const totalRating = feedbackData.reduce((sum, feedback) => sum + (feedback.rating || 0), 0)
         const avgRating = totalRating / feedbackData.length
         setRating(avgRating)
         setReviewCount(feedbackData.length)
         setFeedbacks(feedbackData)
       } else {
         setRating(0)
         setReviewCount(0)
         setFeedbacks([])
       }
     } catch (error) {
       console.error("Error fetching rating and feedback:", error)
       setRating(0)
       setReviewCount(0)
       setFeedbacks([])
     } finally {
       setLoadingRating(false)
     }
   }
 
   // Find product from local data first, then try Firebase
   const findProductFromLocalData = () => {
     let foundProduct = null
     Object.keys(products).forEach((category) => {
       if (Array.isArray(products[category])) {
         const found = products[category].find((item) => item.id === id)
         if (found) {
           foundProduct = found
         }
       }
     })
     return foundProduct
   }
 
   useEffect(() => {
     const fetchProductData = async () => {
       setLoading(true)
       setError(null)
 
       try {
         // First try to find product in local data
         const localProduct = findProductFromLocalData()
 
         if (localProduct) {
           console.log("Found product in local data:", localProduct)
           setProduct(localProduct)
           setLoading(false)
           // If local product has no explicit color/size variations, set defaults if available.
           if (!localProduct.colorVariations?.length) {
             setSelectedColor(null); // Or set a default like { name: "Default", color: "#FFFFFF" }
           } else {
             setSelectedColor(localProduct.colorVariations[0]);
           }
 
           if (!localProduct.sizeVariations?.length) {
             setSelectedSize(null); // Or set a default like { size: "Standard", price: localProduct.price, sellingPrice: localProduct.discountedPrice || localProduct.price }
           } else {
             setSelectedSize(localProduct.sizeVariations[0]);
           }
 
           // Fetch rating and feedback for this product
           await fetchRatingAndFeedback(id)
           return
         }
 
         // If not found locally, try Firebase
         console.log("Fetching product from Firebase with ID:", id)
         const productRef = doc(db, "products", id)
         const productSnap = await getDoc(productRef)
 
         if (!productSnap.exists()) {
           throw new Error(`Product with ID ${id} not found`)
         }
 
         const productData = {
           id: productSnap.id,
           ...productSnap.data(),
           displayPrice: productSnap.data().sizeVariations?.[0]?.sellingPrice || 
                       productSnap.data().discountedPrice || 
                       productSnap.data().price,
           displaySize:
             productSnap.data().sizeVariations?.[0]?.size ||
             `${productSnap.data().weight || ""}${productSnap.data().weightUnit || ""}`,
         }
 
         console.log("Product data from Firebase:", productData)
         setProduct(productData)
         setSelectedColor(productData.colorVariations?.[0])
         setSelectedSize(productData.sizeVariations?.[0])
 
         // Fetch rating and feedback for this product
         await fetchRatingAndFeedback(id)
 
         // Fetch similar products
         if (productData.categorySlug) {
           try {
             console.log("Fetching similar products for category:", productData.categorySlug)
             const similarQuery = query(
               collection(db, "products"),
               where("categorySlug", "==", productData.categorySlug),
               where("status", "==", "active"),
               where("__name__", "!=", id),
               limit(4),
             )
             const similarSnapshot = await getDocs(similarQuery)
             console.log("Found", similarSnapshot.size, "similar products")
             const similarProductsData = similarSnapshot.docs.map((doc) => ({
               id: doc.id,
               ...doc.data(),
               displayPrice: doc.data().sizeVariations?.[0]?.sellingPrice || 
                           doc.data().discountedPrice || 
                           doc.data().price,
               displaySize:
                 doc.data().sizeVariations?.[0]?.size || `${doc.data().weight || ""}${doc.data().weightUnit || ""}`,
             }))
             setSimilarProducts(similarProductsData)
           } catch (similarError) {
             console.error("Error fetching similar products:", similarError)
             toast.warning("Couldn't load similar products")
           }
         }
       } catch (err) {
         console.error("Error fetching product:", err)
         setError(err.message)
         toast.error(err.message)
         // Don't navigate away, just show error
       } finally {
         setLoading(false)
       }
     }
 
     if (id) {
       fetchProductData()
     }
   }, [id])
 
   const handleQuantityChange = (action) => {
     if (action === "increase") setQuantity((prev) => prev + 1)
     else if (action === "decrease" && quantity > 1) setQuantity((prev) => prev - 1)
   }
 
   const handleAddToCart = () => {
     if (!product) return
 
     // Determine the price based on selected size, then color, then main product
     let itemPrice = product.price;
     let itemMrp = product.price;
     let itemWeight = product.weight;
     let itemWeightUnit = product.weightUnit;
 
     if (selectedSize) {
       itemPrice = selectedSize.sellingPrice;
       itemMrp = selectedSize.price;
       itemWeight = selectedSize.weight || product.weight; // Use size-specific weight if available
       itemWeightUnit = product.weightUnit;
     } else if (selectedColor?.sellingPrice) {
       itemPrice = selectedColor.sellingPrice;
       itemMrp = selectedColor.price;
     } else if (product.discountedPrice) {
       itemPrice = product.discountedPrice;
     }
 
     const cartItem = {
       ...product,
       selectedColor,
       selectedSize,
       price: itemPrice, // This is the final selling price
       originalPrice: itemMrp, // This is the final MRP
       displayPrice: itemPrice,
       displaySize: selectedSize?.size || (itemWeight ? `${itemWeight}${itemWeightUnit || ''}` : ''),
       quantity: quantity,
       taxRate: product.taxRate || 5
     }
 
     addToCart(cartItem)
     toast.success(`${product.name} added to cart`)
   }
 
   const handleWishlistToggle = () => {
     if (!product) return
 
     if (isInWishlist(product.id)) {
       removeFromWishlist(product.id)
       toast.info(`${product.name} removed from wishlist`)
     } else {
       addToWishlist(product)
       toast.success(`${product.name} added to wishlist`)
     }
   }
 
   const renderStars = (ratingValue) => {
     if (loadingRating) {
       return Array.from({ length: 5 }, (_, index) => (
         <Star key={index} className="w-4 h-4 fill-gray-200 text-gray-200 animate-pulse" />
       ))
     }
     if (!ratingValue || ratingValue === 0) {
       return Array.from({ length: 5 }, (_, index) => (
         <Star key={index} className="w-4 h-4 fill-gray-200 text-gray-200" />
       ))
     }
     return Array.from({ length: 5 }, (_, index) => (
       <Star
         key={index}
         className={`w-4 h-4 ${
           index < Math.floor(ratingValue)
             ? "fill-yellow-400 text-yellow-400"
             : index < ratingValue
               ? "fill-yellow-200 text-yellow-400"
               : "text-gray-300"
         }`}
       />
     ))
   }
 
   // Helper function to calculate rating distribution
   const getRatingDistribution = (feedbackData) => {
     if (!feedbackData || feedbackData.length === 0) {
       return { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
     }
     const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
     feedbackData.forEach((feedback) => {
       const rating = Math.round(feedback.rating || 0)
       if (rating >= 1 && rating <= 5) {
         distribution[rating]++
       }
     })
     // Convert to percentages
     const total = feedbackData.length
     Object.keys(distribution).forEach((key) => {
       distribution[key] = total > 0 ? Math.round((distribution[key] / total) * 100) : 0
     })
     return distribution
   }
 
   if (loading) {
     return (
       <div className="min-h-screen bg-white flex items-center justify-center">
         <div className="text-center">
           <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500 mx-auto mb-4"></div>
           <h2 className="text-2xl font-bold text-gray-900 mb-4">Loading product...</h2>
         </div>
       </div>
     )
   }
 
   if (error || !product) {
     return (
       <div className="min-h-screen bg-white flex flex-col items-center justify-center">
         <h1 className="text-2xl font-bold text-gray-900 mb-4">{error || "Product Not Found"}</h1>
         <p className="text-gray-600 mb-6">The product you're looking for doesn't exist.</p>
         <button
           onClick={() => navigate("/")}
           className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 transition-colors"
         >
           <ArrowLeft className="w-4 h-4" />
           Back to Home
         </button>
       </div>
     )
   }
 
   // Calculate pricing based on the product structure
   const getPricingDetails = () => {
     // For size variations
     if (selectedSize) {
       return {
         sellingPrice: selectedSize.sellingPrice,
         mrp: selectedSize.price,
         discountPercentage: Math.round(((selectedSize.price - selectedSize.sellingPrice) / selectedSize.price) * 100)
       }
     }
     
     // For color variations
     if (selectedColor?.sellingPrice) {
       return {
         sellingPrice: selectedColor.sellingPrice,
         mrp: selectedColor.price,
         discountPercentage: Math.round(((selectedColor.price - selectedColor.sellingPrice) / selectedColor.price) * 100)
       }
     }
     
     // For main product with discounted price
     if (product.discountedPrice) {
       return {
         sellingPrice: product.discountedPrice,
         mrp: product.price,
         discountPercentage: Math.round(((product.price - product.discountedPrice) / product.price) * 100)
       }
     }
     
     // For main product without discount
     return {
       sellingPrice: product.price,
       mrp: product.price,
       discountPercentage: 0
     }
   }
 
   const { sellingPrice, mrp, discountPercentage } = getPricingDetails()
 
   // Calculate total price for the selected quantity
   const totalPrice = sellingPrice * quantity
   const totalMrp = mrp * quantity
 
   // Get all available images - handle both structures
   const allImages = [product.imageUrl || product.image, ...(product.thumbnails || [])].filter(Boolean)
 
   // Stock status text
   const stockStatusText = product.stockStatus === "in_stock" ? "In Stock" : "Out of Stock"
   const isInStock = !product.stockStatus || product.stockStatus === "in_stock"
 
   // Get rating distribution
   const ratingDistribution = getRatingDistribution(feedbacks)
 
 return (
   <div className="min-h-screen bg-gray-50">
     {/* Back Button - Improved styling */}
     <div className="border-b border-gray-100 sticky top-0 z-10 bg-gradient-to-br from-slate-50 via-white to-green-50/30">
       <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
         <button
           onClick={() => navigate(-1)}
           className="inline-flex items-center gap-2 text-gray-600 hover:text-green-600 transition-all duration-200 hover:bg-green-50 px-3 py-2 rounded-lg"
         >
           <ArrowLeft className="w-4 h-4" />
           <span className="font-medium">Back</span>
         </button>
       </div>
     </div>
 
     {/* Product Details - Enhanced layout */}
     <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-12">
       <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 mb-16">
         {/* Left - Images - Improved gallery */}
         <div className="space-y-4">
           <div className="aspect-square bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100 group">
             <img
               src={allImages[activeImage] || "/placeholder.svg"}
               alt={product.name}
               className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
             />
           </div>
           {allImages.length > 1 && (
             <div className="flex gap-3 overflow-x-auto py-2 scrollbar-hide">
               {allImages.map((img, index) => (
                 <button
                   key={index}
                   onClick={() => setActiveImage(index)}
                   className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden transition-all duration-200 ${
                     activeImage === index 
                       ? "ring-2 ring-green-500 ring-offset-2 shadow-lg" 
                       : "ring-1 ring-gray-200 hover:ring-gray-300 hover:shadow-md"
                   }`}
                 >
                   <img
                     src={img || "/placeholder.svg"}
                     alt={`${product.name} thumbnail ${index + 1}`}
                     className="w-full h-full object-cover"
                   />
                 </button>
               ))}
             </div>
           )}
         </div>
 
         {/* Right - Info - Enhanced typography and spacing */}
         <div className="space-y-8">
           {/* Product Header */}
           <div className="space-y-4">
             <div>
               <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 leading-tight mb-3">
                 {product.name}
               </h1>
               {product.brand && (
                 <p className="text-lg text-gray-600 font-medium mb-2">
                   by <span className="text-green-600">{product.brand}</span>
                 </p>
               )}
               
               {/* Rating Section */}
               {!loadingRating && (
                 <div className="flex items-center gap-3 mb-4">
                   <div className="flex items-center gap-1">{renderStars(rating)}</div>
                   {rating > 0 ? (
                     <div className="flex items-center gap-2 text-sm">
                       <span className="font-semibold text-gray-700">({rating.toFixed(1)})</span>
                       {reviewCount > 0 && (
                         <span className="text-gray-500">• {reviewCount} reviews</span>
                       )}
                     </div>
                   ) : (
                     <span className="text-gray-500 text-sm">No reviews yet</span>
                   )}
                 </div>
               )}
             </div>
 
             {/* Pricing Section - Enhanced */}
             <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
               <div className="space-y-3">
                 <div className="flex items-baseline gap-4 flex-wrap">
                   <span className="text-3xl lg:text-4xl font-bold text-gray-900">
                     ₹{sellingPrice}
                   </span>
                   {mrp !== sellingPrice && (
                     <>
                       <span className="text-xl text-gray-400 line-through">₹{mrp}</span>
                       {discountPercentage > 0 && (
                         <span className="inline-flex items-center bg-gradient-to-r from-[#40A34B] to-[#72CC7E] text-white px-3 py-1 rounded-full text-sm font-semibold">
                           {discountPercentage}% OFF
                         </span>
                       )}
                     </>
                   )}
                 </div>
                 
                 {quantity > 1 && (
                   <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                     <div className="flex justify-between items-center">
                       <span>Total ({quantity} items):</span>
                       <div className="flex items-center gap-2">
                         <span className="font-bold text-lg">₹{totalPrice}</span>
                         {totalMrp !== totalPrice && (
                           <span className="line-through text-gray-400">₹{totalMrp}</span>
                         )}
                       </div>
                     </div>
                   </div>
                 )}
                 
                 <div className="flex items-center gap-2">
                   <div className={`w-2 h-2 rounded-full ${isInStock ? "bg-green-500" : "bg-red-500"}`}></div>
                   <p className={`text-sm font-medium ${isInStock ? "text-green-700" : "text-red-700"}`}>
                     {stockStatusText}
                   </p>
                 </div>
                 
                 {product.lowStockThreshold && product.stock && product.stock <= product.lowStockThreshold && (
                   <div className="flex items-center gap-2 text-red-600 bg-red-50 p-2 rounded-lg">
                     <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                     <p className="text-sm font-medium">Only {product.stock} left in stock!</p>
                   </div>
                 )}
               </div>
             </div>
           </div>
 
           {/* Variations Section */}
           <div className="space-y-6">
             {/* Color Variations */}
             {product.colorVariations?.length > 0 && (
               <div className="space-y-3">
                 <h3 className="font-semibold text-gray-900">
                   Color: <span className="font-normal text-gray-600">{selectedColor?.name || "Select a color"}</span>
                 </h3>
                 <div className="flex gap-3 flex-wrap">
                   {product.colorVariations.map((color, index) => (
                     <button
                       key={index}
                       className={`w-12 h-12 rounded-xl border-2 transition-all duration-200 hover:scale-110 ${
                         selectedColor?.name === color.name 
                           ? "border-green-500 ring-2 ring-green-200" 
                           : "border-gray-200 hover:border-gray-300"
                       }`}
                       style={{ backgroundColor: color.color }}
                       onClick={() => setSelectedColor(color)}
                       title={color.name}
                     />
                   ))}
                 </div>
               </div>
             )}
 
             {/* Size Variations */}
             {product.sizeVariations?.length > 0 && (
               <div className="space-y-3">
                 <h3 className="font-semibold text-gray-900">
                   Size: <span className="font-normal text-gray-600">{selectedSize?.size || "Select a size"}</span>
                 </h3>
                 <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                   {product.sizeVariations.map((size, index) => (
                     <button
                       key={index}
                       className={`p-4 border rounded-xl transition-all duration-200 hover:shadow-md ${
                         selectedSize?.size === size.size
                           ? "border-green-500 bg-green-50 text-green-700 shadow-md"
                           : "border-gray-200 hover:border-gray-300 bg-white"
                       }`}
                       onClick={() => setSelectedSize(size)}
                     >
                       <div className="font-medium">{size.size}</div>
                       <div className="text-sm">
                         ₹{size.sellingPrice}
                         {size.price !== size.sellingPrice && (
                           <span className="ml-1 text-gray-400 line-through text-xs">
                             ₹{size.price}
                           </span>
                         )}
                     </div>
                   </button>
                   ))}
                 </div>
               </div>
             )}
           </div>
 
           {/* Quantity Selector - Enhanced */}
           <div className="flex items-center gap-6">
             <span className="font-semibold text-gray-900">Quantity:</span>
             <div className="flex items-center bg-white border border-gray-200 rounded-xl shadow-sm">
               <button
                 onClick={() => handleQuantityChange("decrease")}
                 className="p-3 hover:bg-gray-50 transition-colors rounded-l-xl disabled:opacity-50 disabled:cursor-not-allowed"
                 disabled={quantity <= 1 || !isInStock}
               >
                 <Minus className="w-5 h-5" />
               </button>
               <span className="px-6 py-3 font-semibold text-lg min-w-[60px] text-center border-x border-gray-200">
                 {quantity}
               </span>
               <button
                 onClick={() => handleQuantityChange("increase")}
                 className="p-3 hover:bg-gray-50 transition-colors rounded-r-xl disabled:opacity-50 disabled:cursor-not-allowed"
                 disabled={!isInStock}
               >
                 <Plus className="w-5 h-5" />
               </button>
             </div>
           </div>
 
           {/* Action Buttons - Modern styling */}
           <div className="space-y-4">
             <button
               onClick={handleAddToCart}
               disabled={!isInStock}
               className={`w-full py-4 px-8 rounded-2xl font-semibold text-lg flex items-center justify-center gap-3 transition-all duration-200 transform ${
                 isInStock
                   ? "bg-gradient-to-r from-[#40A34B] to-[#72CC7E] hover:from-[#72CC7E] hover:to-[#40A34B] text-white shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
                   : "bg-gray-200 text-gray-400 cursor-not-allowed"
               }`}
             >
               <ShoppingCart className="w-6 h-6" />
               {isInStock ? "Add to Cart" : "Out of Stock"}
             </button>
             
             <button
               onClick={handleWishlistToggle}
               className={`w-full border-2 py-4 px-8 rounded-2xl font-semibold text-lg flex items-center justify-center gap-3 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] ${
                 isInWishlist(product.id)
                   ? "border-green-400 text-green-600 bg-green-50 hover:bg-green-100 shadow-md"
                   : "border-gray-200 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-300 shadow-sm hover:shadow-md"
               }`}
             >
               <Heart className={`w-6 h-6 ${isInWishlist(product.id) ? "fill-green-500 text-green-500" : ""}`} />
               {isInWishlist(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
             </button>
           </div>
 
           {/* Product Info Grid */}
           <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
             <h3 className="font-semibold text-gray-900 mb-4">Product Information</h3>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
               {product.category && (
                 <div className="flex justify-between">
                   <span className="text-gray-500">Category:</span>
                   <span className="font-medium capitalize">{product.category.replace("-", " ") || "N/A"}</span>
                 </div>
               )}
               {product.scent && (
                 <div className="flex justify-between">
                   <span className="text-gray-500">Scent:</span>
                   <span className="font-medium">{product.scent}</span>
                 </div>
               )}
               {product.skinType && (
                 <div className="flex justify-between">
                   <span className="text-gray-500">Skin Type:</span>
                   <span className="font-medium">{product.skinType}</span>
                 </div>
               )}
               {product.keyIngredients && (
                 <div className="flex justify-between">
                   <span className="text-gray-500">Key Ingredients:</span>
                   <span className="font-medium line-clamp-1">{product.keyIngredients}</span>
                 </div>
               )}
               {product.organicNatural && (
                 <div className="flex justify-between">
                   <span className="text-gray-500">Organic/Natural:</span>
                   <span className="font-medium">{product.organicNatural ? "Yes" : "No"}</span>
                 </div>
               )}
               {product.netWeight && (
                 <div className="flex justify-between">
                   <span className="text-gray-500">Net Weight:</span>
                   <span className="font-medium">{product.netWeight}{product.weightUnit || "gm"}</span>
                 </div>
               )}
               {product.shelfLife && (
                 <div className="flex justify-between">
                   <span className="text-gray-500">Shelf Life:</span>
                   <span className="font-medium">{product.shelfLife}</span>
                 </div>
               )}
               {product.countryOfOrigin && (
                 <div className="flex justify-between">
                   <span className="text-gray-500">Country of Origin:</span>
                   <span className="font-medium">{product.countryOfOrigin}</span>
                 </div>
               )}
               {product.warranty && (
                 <div className="flex justify-between">
                   <span className="text-gray-500">Warranty:</span>
                   <span className="font-medium">{product.warranty}</span>
                 </div>
               )}
               {product.returnPolicy && (
                 <div className="flex justify-between">
                   <span className="text-gray-500">Return Policy:</span>
                   <span className="font-medium">{product.returnPolicy}</span>
                 </div>
               )}
             </div>
           </div>
         </div>
       </div>
 
       {/* Product Description - Enhanced */}
       <div className="mb-16">
         <h2 className="text-2xl lg:text-3xl font-bold mb-6 text-gray-900">Description</h2>
         <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
           <div className="prose prose-gray max-w-none">
             <p className="text-gray-700 leading-relaxed text-lg mb-6">
               {product.description || "Indulge in the luxurious lather of our meticulously crafted soap. Designed to cleanse gently while nourishing your skin, leaving it soft, smooth, and refreshed."}
             </p>
             {product.longDescription && (
               <p className="text-gray-700 leading-relaxed text-lg">
                 {product.longDescription}
               </p>
             )}
             {!product.longDescription && (
               <p className="text-gray-700 leading-relaxed text-lg">
                 Enriched with natural ingredients and essential oils, this soap provides a rich, aromatic experience with every wash. Perfect for daily use, it's suitable for all skin types and helps maintain your skin's natural moisture balance. Enjoy the subtle, long-lasting fragrance and the feeling of truly clean, healthy skin.
               </p>
             )}
           </div>
         </div>
       </div>
 
       {/* Similar Products - Enhanced */}
       {similarProducts.length > 0 && (
         <div className="mb-16">
           <h2 className="text-2xl lg:text-3xl font-bold mb-8 text-gray-900">You might also like</h2>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
             {similarProducts.map((product) => (
               <div key={product.id} className="group cursor-pointer" onClick={() => navigate(`/product/${product.id}`)}>
                 <ProductCard product={product} onProductClick={() => navigate(`/product/${product.id}`)} />
               </div>
             ))}
           </div>
         </div>
       )}
 
       {/* Ratings and Reviews - Enhanced */}
       {!loadingRating && (
         <div className="mb-16">
           <h2 className="text-2xl lg:text-3xl font-bold mb-8 text-gray-900">Ratings & Reviews</h2>
           <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
             {rating > 0 || feedbacks.length > 0 ? (
               <>
                 <div className="grid md:grid-cols-2 gap-8 mb-8">
                   {/* Overall Rating */}
                   <div className="text-center md:text-left">
                     <div className="text-5xl font-bold text-gray-900 mb-2">{rating.toFixed(1)}</div>
                     <div className="flex justify-center md:justify-start mb-2">{renderStars(rating)}</div>
                     <div className="text-gray-600">Based on {reviewCount} reviews</div>
                   </div>
                   
                   {/* Rating Distribution */}
                   <div className="space-y-2">
                     {[5, 4, 3, 2, 1].map((star) => (
                       <div key={star} className="flex items-center gap-3">
                         <span className="text-sm font-medium w-3">{star}</span>
                         <div className="flex-1 bg-gray-200 rounded-full h-3">
                           <div
                             className="bg-gradient-to-r from-yellow-400 to-yellow-500 h-3 rounded-full transition-all duration-500"
                             style={{ width: `${ratingDistribution[star]}%` }}
                           ></div>
                         </div>
                         <span className="text-sm text-gray-600 w-10 text-right">
                           {ratingDistribution[star]}%
                         </span>
                       </div>
                     ))}
                 </div>
                 </div>
                 
                 {/* Reviews */}
                 <div className="space-y-6">
                   <h3 className="text-lg font-semibold text-gray-900">Recent Reviews</h3>
                   {feedbacks.slice(0, 3).map((feedback) => (
                     <div key={feedback.id} className="border-t pt-6">
                       <div className="flex items-start gap-4">
                         <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#40A34B] to-[#72CC7E] rounded-full flex items-center justify-center text-white font-semibold">
                           {(feedback.userName || feedback.userEmail || "A").charAt(0).toUpperCase()}
                         </div>
                         <div className="flex-1">
                           <div className="flex items-center gap-3 mb-2">
                             <span className="font-semibold text-gray-900">
                               {feedback.userName || feedback.userEmail || "Anonymous"}
                             </span>
                             <div className="flex">{renderStars(feedback.rating)}</div>
                             {feedback.createdAt && (
                               <span className="text-sm text-gray-500">
                                 {new Date(feedback.createdAt.toDate()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                               </span>
                             )}
                           </div>
                           <p className="text-gray-700 leading-relaxed">
                             {feedback.comment || feedback.review}
                           </p>
                         </div>
                       </div>
                   </div>
                   ))}
                 </div>
                 
                 {feedbacks.length > 3 && (
                   <div className="text-center mt-8">
                     <button className="inline-flex items-center gap-2 text-green-600 font-semibold hover:text-green-700 transition-colors bg-green-50 hover:bg-green-100 px-6 py-3 rounded-xl">
                       View all {reviewCount} reviews
                       <ArrowRight className="w-4 h-4" />
                     </button>
                   </div>
                 )}
               </>
             ) : (
               <div className="text-center py-12">
                 <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                   <Star className="w-8 h-8 text-gray-400" />
                 </div>
                 <div className="text-xl font-semibold text-gray-600 mb-2">No reviews yet</div>
                 <p className="text-gray-500">Be the first to review this product and help others make informed decisions!</p>
               </div>
             )}
           </div>
         </div>
       )}
     </div>
   </div>
 )}