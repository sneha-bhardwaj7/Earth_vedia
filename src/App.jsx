import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import BestSellersCarousel from "./pages/BestSellersCarousel";
// import BlogPage from "./pages/BlogPage";
import Carousel from "./pages/Carousel";
import CategoryPage from "./pages/CategoryPage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CategoryProductsPage from "./pages/CategoryProductsPage";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Header from "./components/common/header";
import Footer from "./components/common/Footer";
import { CartProvider } from "./components/contexts/CartContext";
import { WishlistProvider } from "./components/contexts/WishlistContext";
import LoginPage from "./section/LoginPage";
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from 'react-toastify';
import { AuthProvider } from "./components/contexts/AuthContext";
import AddressPage from "./pages/AddressPage";
import UserProfile from "./pages/UserProfile";
import Checkout from "./pages/Checkout";
import ContactUs from "./pages/ContactUs";
import Cancellation from "./components/common/Cancellation";
import PrivacyPolicyPage from "./components/common/PrivacyPolicyPage";
import TermsOfService from "./components/common/TermsOfService";
import OrderPage from "./pages/OrderPage";
import ScrollToTop from "./components/common/ScrollToTop";
import ShippingPolicyPage from "./components/common/ShippingPolicyPage";


function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
         
          <Router>
              <ScrollToTop />
            <div className="App min-h-screen flex flex-col">
              <Header />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />

                  {/* Category Routes */}
                  <Route path="/category" element={<CategoryPage />} />
                  <Route path="/category/:categorySlug" element={<CategoryProductsPage />} />
                  <Route path="/category/:categorySlug/:subCategorySlug" element={<CategoryProductsPage />} />

                  {/* Product Routes */}
                  <Route path="/product/:id" element={<ProductDetailPage />} />
                  <Route path="/bestsellers" element={<BestSellersCarousel />} />

                  {/* Other Routes */}
                  {/* <Route path="/blog" element={<BlogPage />} /> */}
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/orders" element={<OrderPage />} />
                  <Route path="/wishlist" element={<Wishlist />} />
                  <Route path="/carousel" element={<Carousel />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/address" element={<AddressPage />} />
                  <Route path="/userProfile" element={<UserProfile />} />
                  <Route path="/checkout" element={<Checkout />} />

                  <Route path="/contact" element={<ContactUs />} />
                  <Route path="/cancellation" element={<Cancellation />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                   <Route path="/terms" element={<TermsOfService />} />
                   <Route path="/shipping-policy" element={<ShippingPolicyPage />} />


                  {/* Fallback Route */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
                <ToastContainer position="top-center" autoClose={3000} />
              </main>
              <Footer />
            </div>
          </Router>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
