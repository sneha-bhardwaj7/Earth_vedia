"use client"
import { Link } from "react-router-dom"
import { useLocation, useNavigate } from "react-router-dom"
import { Search, User, ShoppingCart, Menu, Heart, LogOut, X } from "lucide-react"
import { useState, useEffect, useRef } from "react" // CORRECTED LINE HERE
import { useCart } from "../contexts/CartContext"
import { useWishlist } from "../contexts/WishlistContext"
import { useAuth } from "../contexts/AuthContext"
import { collection, getDocs } from "firebase/firestore"
import { db } from "../../config/firebase"
import vyankyaLogo from '../../assets/vyankyaa.png'; // Adjust the path as necessary

export default function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { state: cartState } = useCart()
  const { state: wishlistState } = useWishlist()
  const { currentUser, logout } = useAuth()
  const [showUserDropdown, setShowUserDropdown] = useState(false)
  const [allProducts, setAllProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)

  // Search functionality states
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)

  const searchRef = useRef(null)
  const mobileSearchRef = useRef(null)

  // Fetch all products from Firebase
  useEffect(() => {
    const fetchProducts = async () => {
      setLoadingProducts(true)
      try {
        const querySnapshot = await getDocs(collection(db, "products"))
        const products = []
        querySnapshot.forEach((doc) => {
          products.push({
            id: doc.id,
            ...doc.data()
          })
        })
        setAllProducts(products)
      } catch (error) {
        console.error("Error fetching products:", error)
      } finally {
        setLoadingProducts(false)
      }
    }

    fetchProducts()
  }, [])

  // Search functionality
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([])
      setShowSearchResults(false)
      return
    }

    if (loadingProducts || allProducts.length === 0) return

    const filtered = allProducts.filter((product) => {
      const name = product?.name || ""
      const description = product?.description || ""
      const category = product?.category || ""

      return (
        name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    })

    setSearchResults(filtered.slice(0, 8)) // Limit to 8 results
    setShowSearchResults(filtered.length > 0)
  }, [searchQuery, allProducts, loadingProducts])

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false)
      }
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(event.target)) {
        setShowSearchResults(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const isActive = (path) => {
    return location.pathname === path
  }

  const handleCartClick = () => {
    navigate("/cart")
  }

  const handleWishlistClick = () => {
    navigate("/wishlist")
  }

  const handleProfileClick = () => {
    navigate("/userProfile")
    setShowUserDropdown(false)
  }

  const handleLogout = async () => {
    try {
      await logout()
      navigate("/login")
      setShowUserDropdown(false)
    } catch (error) {
      console.error("Failed to logout", error)
    }
  }

  const handleProductClick = (productId, event) => {
    if (event) {
      event.preventDefault()
      event.stopPropagation()
    }

    // Clear search states first
    setSearchQuery("")
    setShowSearchResults(false)
    setIsMobileSearchOpen(false)

    // Navigate to product page
    navigate(`/product/${productId}`)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (searchResults.length > 0) {
      handleProductClick(searchResults[0].id)
    }
  }

  const toggleMobileSearch = () => {
    setIsMobileSearchOpen(!isMobileSearchOpen)
    setSearchQuery("")
    setShowSearchResults(false)
  }

  return (
    <header className="bg-green border-b  border-green-300 top-0 z-50 shadow-sm"> {/* Re-added bg-white and adjusted border */}
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <div className="hidden md:flex space-x-8">
              <Link
                to="/"
                className={`font-medium transition-colors ${
                  isActive("/")
                    ? "text-black-600 border-b-2 border-green-600 pb-1"
                    : "text-black hover:text-green-300"
                }`}
              >
                Home
              </Link>
              <Link
                to="/category"
                className={`font-medium transition-colors ${
                  isActive("/category")
                    ? "text-black border-b-2 border-green-600 pb-1"
                    : "text-black hover:text-green-300"
                }`}
              >
                Shop
              </Link>
              <Link
                to="/orders"
                className={`font-medium transition-colors ${
                  isActive("/orders")
                    ? "text-black border-b-2 border-green-600 pb-1"
                    : "text-black hover:text-green-300"
                }`}
              >
                Blog
              </Link>
            </div>
          </nav>
          <div className="flex-shrink-0">
            <Link to="/" className="flex justify-center">
              <img
                src={vyankyaLogo}
                alt="Vyankyaa Logo"
                className="h-12 object-contain mx-auto"
              />
            </Link>
          </div>

          {/* Search and Icons */}
          <div className="flex items-center space-x-4">
            {/* Desktop Search Bar */}
            <div className="relative hidden lg:block" ref={searchRef}>
              <form onSubmit={handleSearchSubmit}>
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="search"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 w-64 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </form>

              {/* Desktop Search Results */}
              {showSearchResults && (
                <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg mt-1 max-h-96 overflow-y-auto z-50">
                  {searchResults.map((product) => (
                    <div
                      key={product.id}
                      onClick={(e) => handleProductClick(product.id, e)}
                      className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                    >
                      <img
                        src={product.imageUrl || "/placeholder.svg"}
                        alt={product.name || "Product"}
                        className="w-12 h-12 object-cover rounded-md mr-3"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{product.name || "Unnamed Product"}</h4>
                        <p className="text-sm text-gray-500 truncate">
                          {product.description || "No description available"}
                        </p>
                        {/* <p className="text-sm font-semibold text-orange-600">₹{product.price || "N/A"}</p> */}
                      </div>
                    </div>
                  ))}
                  {searchResults.length === 0 && searchQuery.trim() !== "" && (
                    <div className="p-4 text-center text-gray-500">No products found for "{searchQuery}"</div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Search Icon */}
            <button
              className="lg:hidden p-2 text-gray-600 hover:text-orange-600 transition-colors"
              onClick={toggleMobileSearch}
            >
              <Search className="w-5 h-5" />
            </button>

            {/* User Icon with Dropdown */}
            <div className="relative">
              <button
                className="p-2 text-gray-600 hover:text-orange-600 transition-colors"
                onClick={() => setShowUserDropdown(!showUserDropdown)}
              >
                <User className="w-5 h-5" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                  {currentUser ? (
                    <>
                      <button
                        onClick={handleProfileClick}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                      >
                        My Profile
                      </button>
                      <button
                        onClick={handleLogout}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left flex items-center"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </button>
                    </>
                  ) : (
                    <Link
                      to="/login"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setShowUserDropdown(false)}
                    >
                      Login / Register
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist Icon */}
            <button
              onClick={handleWishlistClick}
              className="p-2 text-gray-600 hover:text-orange-600 transition-colors relative"
            >
              <Heart className="w-5 h-5" />
              {wishlistState.totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {wishlistState.totalItems}
                </span>
              )}
            </button>

            {/* Cart Icon */}
            <button
              onClick={handleCartClick}
              className="p-2 text-gray-600 hover:text-orange-600 transition-colors relative"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartState.totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-orange-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartState.totalItems}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-gray-600 hover:text-orange-600 transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
      {/* Removed the separate div for the horizontal line */}


      {/* Mobile Search Bar */}
      {isMobileSearchOpen && (
        <div className="lg:hidden py-4 border-t border-orange-200" ref={mobileSearchRef}>
          <div className="relative">
            <form onSubmit={handleSearchSubmit} className="flex items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="search"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  autoFocus
                />
              </div>
              <button
                type="button"
                onClick={toggleMobileSearch}
                className="ml-2 p-2 text-gray-600 hover:text-orange-600"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            {/* Mobile Search Results */}
            {showSearchResults && (
              <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg mt-1 max-h-80 overflow-y-auto z-50">
                {searchResults.map((product) => (
                  <div
                    key={product.id}
                    onClick={(e) => handleProductClick(product.id, e)}
                    className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  >
                    <img
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      className="w-10 h-10 object-cover rounded-md mr-3"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 text-sm">{product.name}</h4>
                      <p className="text-xs text-gray-500 truncate">{product.description}</p>
                      {/* <p className="text-xs font-semibold text-orange-600">₹{product.price}</p> */}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden py-4 border-t border-orange-200 bg-gradient-to-b from-white to-orange-50 shadow-inner">
          <nav className="flex flex-col space-y-4 px-4">
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`font-semibold transition-all transform hover:scale-105 hover:text-orange-600 py-2 px-3 rounded-md ${
                isActive("/") ? "text-orange-600 bg-white shadow-sm" : "text-gray-800 hover:bg-white/80"
              }`}
            >
              Home
            </Link>
            <Link
              to="/category"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`font-semibold transition-all transform hover:scale-105 hover:text-orange-600 py-2 px-3 rounded-md ${
                isActive("/category") ? "text-orange-600 bg-white shadow-sm" : "text-gray-800 hover:bg-white/80"
              }`}
            >
              Category
            </Link>
            <Link
              to="/orders"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`font-semibold transition-all transform hover:scale-105 hover:text-orange-600 py-2 px-3 rounded-md ${
                isActive("/orders") ? "text-orange-600 bg-white shadow-sm" : "text-gray-800 hover:bg-white/80"
              }`}
            >
              Order
            </Link>
            {currentUser ? (
              <>
                <Link
                  to="/userProfile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`font-semibold transition-all transform hover:scale-105 hover:text-orange-600 py-2 px-3 rounded-md ${
                    isActive("/userProfile")
                      ? "text-orange-600 bg-white shadow-sm"
                      : "text-gray-800 hover:bg-white/80"
                  }`}
                >
                  My Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="font-semibold text-gray-800 hover:text-orange-600 transition-all transform hover:scale-105 py-2 px-3 rounded-md text-left flex items-center gap-2 bg-white shadow-sm"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`font-semibold transition-all transform hover:scale-105 hover:text-orange-600 py-2 px-3 rounded-md ${
                  isActive("/login") ? "text-orange-600 bg-white shadow-sm" : "text-gray-800 hover:bg-white/80"
                }`}
              >
                Login / Register
              </Link>
            )}
            <Link
              to="/wishlist"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`font-semibold transition-all transform hover:scale-105 hover:text-orange-600 py-2 px-3 rounded-md ${
                isActive("/wishlist") ? "text-orange-600 bg-white shadow-sm" : "text-gray-800 hover:bg-white/80"
              }`}
            >
              Wishlist ({wishlistState.totalItems})
            </Link>
            <Link
              to="/cart"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`font-semibold transition-all transform hover:scale-105 hover:text-orange-600 py-2 px-3 rounded-md ${
                isActive("/cart") ? "text-orange-600 bg-white shadow-sm" : "text-gray-800 hover:bg-white/80"
              }`}
            >
              Cart ({cartState.totalItems})
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}