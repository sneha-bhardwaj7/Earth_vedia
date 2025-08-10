"use client";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../config/firebase";
import { toast } from "react-toastify";
import BestSellersCarousel from "./BestSellersCarousel";
import Carousel from "./Carousel";
import bowlWithBottlesImage from "../assets/bowlWithBottlesImage.png";
import candleImage from "../assets/candleImage.png";
import shop from "../assets/shop1.png";
import arrow from "../assets/arrow.png";
import FlashSale from "./FlashSale";
import deal from "../assets/deal.jpg";
// import SoapGrid from "../assets/soapGrid";



import "swiper/css";
import { Whatsapp } from "react-bootstrap-icons";
import HeroSlider from "./HeroSlider";
import PickleBanner from "../assets/PicklesBanner3.png"
import Testimonials from "./Testimonials";
// import EssentialOilBenefits from "./EssentialOilBenefits";
export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [banners, setBanners] = useState([]);
  const [bannersLoading, setBannersLoading] = useState(true);
  const [showWhatsApp, setShowWhatsApp] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "categories"));
        const categoriesData = [];
        querySnapshot.forEach((doc) => {
          const category = doc.data();
          categoriesData.push({
            id: doc.id,
            ...category,
            subCategories: category.subCategories || [],
          });
        });
        setCategories(categoriesData);
      } catch (error) {
        console.error("Error fetching categories:", error);
        toast.error("Failed to load categories");
      } finally {
        setCategoriesLoading(false);
      }
    };

    const fetchBanners = async () => {
      try {
        const bannersQuery = query(
          collection(db, "slides"),
          where("sliderType", "==", "main")
        );
        const querySnapshot = await getDocs(bannersQuery);
        const bannersData = [];
        querySnapshot.forEach((doc) => {
          const banner = doc.data();
          bannersData.push({
            id: doc.id,
            ...banner,
          });
        });
        setBanners(bannersData);
      } catch (error) {
        console.error("Error fetching banners:", error);
        toast.error("Failed to load promotional banners");
      } finally {
        setBannersLoading(false);
      }
    };

    fetchCategories();
    fetchBanners();
  }, []);

  // WhatsApp Floating Button
  const WhatsAppButton = () => (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {showWhatsApp && (
        <div className="bg-white shadow-xl rounded-lg p-4 mb-2 animate-fadeIn">
          <p className="text-sm font-medium text-gray-700">
            Need help? Chat with us!
          </p>
        </div>
      )}
      <button
        onClick={() =>
          window.open(
            "https://wa.me/919130111989?text=Hi%2C%20I%20would%20like%20to%20know%20more%20about%20your%20products",
            "_blank"
          )
        }
        onMouseEnter={() => setShowWhatsApp(true)}
        onMouseLeave={() => setShowWhatsApp(false)}
        className="bg-green-500 hover:bg-green-600 text-white p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110"
        aria-label="Chat on WhatsApp"
      >
        <Whatsapp size={24} />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-white relative">
      {/* WhatsApp Floating Button */}
      <WhatsAppButton />

      <HeroSlider />
      

      {/* Categories Section with Hover Effects */}
      
      {/* Categories Section - Updated UI */}
  
<section className="py-10 bg-white relative">
  {" "}
  {/* Removed gradients and patterns for clean look */}
  <div className="container mx-auto px-4 relative">
    <div className="text-center mb-10">
      {" "}
      {/* Adjusted margin-bottom */}
      <h2 className="text-4xl lg:text-5xl font-bold text-black mb-4 leading-tight">
        {" "}
        {/* Changed text color to black */}
        Collection
      </h2>
      {/* Removed Quality Guaranteed section */}
    </div>

    {categoriesLoading ? (
      <div className="flex justify-center items-center py-16">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-amber-200 rounded-full animate-spin"></div>
            <div className="absolute top-2 left-2 w-12 h-12 border-4 border-amber-500 rounded-full animate-pulse"></div>
          </div>
          <p className="text-slate-600 font-medium">
            Loading delicious categories...
          </p>
        </div>
      </div>
    ) : categories.length === 0 ? (
      <div className="text-center py-20">
        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-12 h-12 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
            />
          </svg>
        </div>
        <h3 className="text-2xl font-semibold text-slate-700 mb-2">
          No categories found
        </h3>
        <p className="text-slate-500">
          Check back soon for delicious new categories!
        </p>
      </div>
    ) : (
      // Adjusted grid for wider cards: 1 column on small, 2 on medium+, 3 on extra-large+
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-12 max-w-7xl mx-auto">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/category/${category.slug}`}
            className="group flex flex-col items-center text-center p-3 rounded-lg transition-transform duration-300 hover:scale-105 hover:shadow-xl"
          >
            {/* Increased max-w and height for image container */}
            <div className="w-full max-w-sm h-[280px] sm:h-[250px] md:h-[300px] lg:h-[280px] xl:h-[300px] overflow-hidden rounded-lg bg-gray-100 flex items-center justify-center mb-6 shadow-md">
              <img
                src={category.imageUrl || "/placeholder.svg"}
                alt={category.name}
                className="w-full h-full object-cover rounded-lg group-hover:opacity-90 transition-opacity duration-300"
                onError={(e) => {
                  e.target.src = "/placeholder.svg";
                }}
              />
            </div>
            {/* Adjusted text size for prominence */}
            <h3 className="text-xl md:text-2xl font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-300">
              {category.name}
            </h3>
          </Link>
        ))}
      </div>
    )}
  </div>
</section>

  {/* NEW SECTION: Benefits of Essential Oils/Aromatherapy */}
    <section className="relative pt-16 pb-20 bg-gradient-to-b from-[#74CE80] to-[#3DA048] overflow-hidden">
  <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-6 px-4 sm:px-6 lg:px-8">

    {/* Left Content (Text) */}
    <div className="order-2 lg:order-1 w-full flex justify-center lg:justify-end">
      <div className="w-full max-w-xl px-4 sm:px-6 py-6">
        <ul className="space-y-5 text-base sm:text-lg lg:text-2xl text-white font-semibold">
          {[
            "Relieve stress and anxiety",
            "Promote better sleep",
            "Support emotional balance",
            "Enhance meditation and relaxation",
            "Ease muscle tension and headaches",
            "Nourish skin when used properly in skincare"
          ].map((text, index) => (
            <li key={index} className="flex items-start gap-3">
              <img
                src={arrow}
                alt="arrow"
                className="w-6 h-6 mt-1"
              />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>

    {/* Right Content (Bottle in Bowl) */}
    <div className="order-1 lg:order-2 w-full flex justify-center lg:justify-start relative">
      <img
        src={bowlWithBottlesImage}
        alt="Aromatherapy Set"
        className="w-full max-w-xs sm:max-w-sm lg:max-w-lg h-auto object-contain z-10"
      />
    </div>
  </div>

  {/* Bottom-Left Candle (larger) */}
  <img
    src={candleImage}
    alt="Candle Left"
    className="absolute bottom-0 left-4 w-24 sm:w-32 lg:w-50 object-contain"
  />

  {/* Bottom-Right Candle (larger) */}
  <img
    src={candleImage}
    alt="Candle Right"
    className="absolute bottom-0 right-4 w-24 sm:w-32 lg:w-50  object-contain"
  />
</section>




      {/* <EssentialOilBenefits/> */}
      {/* Bestsellers Section with Glow Effect */}
      <section className="py-12 bg-gray-50 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-50 to-yellow-50 opacity-30"></div>
        <div className="container mx-auto px-4 relative">
          <h2 className=" text-center text-4xl lg:text-5xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 bg-clip-text text-transparent mb-4 leading-tight">
            Best Sellers
          </h2>
          <Carousel />
        </div>
      </section>

      {/* NEW ARRIVALS with Modern Design - Single Product Optimized */}
      <section className="py-10 relative overflow-hidden bg-gradient-to-br from-gray-50 via-white to-blue-50/30">
        {/* Background Graphics */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Floating geometric shapes */}
          <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-br from-orange-200/30 to-yellow-200/30 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute top-1/3 right-20 w-24 h-24 bg-gradient-to-br from-blue-200/20 to-purple-200/20 rounded-full blur-lg animate-pulse delay-1000"></div>
          <div className="absolute bottom-20 left-1/4 w-40 h-40 bg-gradient-to-br from-pink-200/20 to-orange-200/20 rounded-full blur-xl animate-pulse delay-2000"></div>

          {/* Grid pattern overlay */}
          <div className="absolute inset-0 opacity-[0.02]">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern
                  id="grid"
                  width="40"
                  height="40"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>
        </div>

        <div className="container mx-auto px-4 lg:px-6 relative z-10">
          {/* Header Section */}
          <div className="text-center mb-12 md:mb-16">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="w-6 md:w-8 h-[2px] bg-gradient-to-r from-transparent to-orange-400"></div>
              <span className="text-xs md:text-sm font-medium text-orange-500 uppercase tracking-wider">
                Fresh Collection
              </span>
              <div className="w-6 md:w-8 h-[2px] bg-gradient-to-l from-transparent to-orange-400"></div>
            </div>

            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6 relative">
              <span className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent">
                New Arrivals
              </span>
              {/* Animated underline */}
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-20 md:w-24 h-1 bg-gradient-to-r from-orange-400 via-yellow-400 to-orange-400 rounded-full">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-400 via-yellow-400 to-orange-400 rounded-full animate-pulse"></div>
              </div>
            </h2>

            <p className="text-gray-600 text-base md:text-lg max-w-2xl mx-auto leading-relaxed px-4">
              Discover our latest collection of trending products, carefully
              curated for style and quality.
            </p>
          </div>

          {/* Product Feature Display - Responsive Container */}
          <div className="flex justify-center mb-12 md:mb-16">
            <div className="relative group w-full max-w-7xl">
              {/* Spotlight effect */}
              <div className="absolute -inset-4 bg-gradient-to-r from-orange-100/50 via-yellow-50/50 to-orange-100/50 rounded-3xl blur-lg opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse"></div>

              {/* Product container - Flexible width based on content */}
              <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-4 md:p-6 lg:p-8 shadow-xl border border-white/50 mx-auto">
                {/* Featured badge */}
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                  <span className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white text-xs md:text-sm font-semibold px-4 py-2 rounded-full shadow-lg">
                    ✨ Featured Product
                  </span>
                </div>

                {/* Products Display Area */}
                <div className="w-full overflow-hidden">
                  <BestSellersCarousel />
                </div>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          {/* <div className="text-center mt-12 md:mt-16">
            <button className="group relative inline-flex items-center gap-3 px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-semibold rounded-full transition-all duration-300 hover:from-orange-600 hover:to-yellow-600 hover:shadow-xl hover:shadow-orange-200/50 transform hover:-translate-y-1 text-sm md:text-base">
              <span>View All Products</span>
              <svg
                className="w-4 h-4 md:w-5 md:h-5 transition-transform duration-300 group-hover:translate-x-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg> */}

              {/* Button shine effect */}
              {/* <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
            </button>
          </div> */}
        </div>
      </section>

      {/* Flash Sale Section */}
      <FlashSale />
      {/* <SoapGrid/> */}



<section className="py-16 bg-gradient-to-br  rounded-4xl mx-4 md:mx-20 relative overflow-hidden text-white">
  {/* Decorative Pulsing Circles */}
  {/* <div className="absolute -top-10 -left-10 w-40 h-40 bg-white opacity-10 rounded-full animate-ping"></div>
  <div className="absolute -bottom-10 -right-10 w-60 h-60 bg-white opacity-10 rounded-full animate-ping delay-500"></div> */}

  {/* Section Heading */}
  <h2 className="text-center text-3xl text-black md:text-4xl lg:text-5xl font-bold mb-12 z-10 relative">
    Our Popular Picks
  </h2>

  {/* Image Cards */}
  <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8 z-10 relative">
    {/* Card 1 */}
    <div className="bg-white bg-opacity-10 backdrop-blur-md p-4 rounded-3xl shadow-lg transition-transform hover:scale-105">
      <img
        src={PickleBanner}
        alt="Pickle Banner"
        className="w-full h-64 object-cover rounded-2xl border-4 border-white shadow-md"
      />
      <div className="mt-4 text-center">
        <h3 className="text-xl font-semibold  mb-2 text-green-950">Classic Pickles</h3>
        <p className="text-green-950 text-sm">
          Crafted with traditional spices and fresh ingredients — a timeless favorite that brings home the taste of heritage.
        </p>
      </div>
    </div>

    {/* Card 2 */}
    <div className="bg-white bg-opacity-10 backdrop-blur-md p-4 rounded-3xl shadow-lg transition-transform hover:scale-105">
      <img
        src={PickleBanner}
        alt="Special Pickles"
        className="w-full h-64 object-cover rounded-2xl border-4 border-white shadow-md"
      />
      <div className="mt-4 text-center">
        <h3 className="text-xl font-semibold  mb-2 text-green-950">Seasonal Specials</h3>
        <p className="text-green-950 text-sm text-green-950">
          Explore vibrant, limited-edition flavors that celebrate the richness of the season in every bite.
        </p>
      </div>
    </div>
  </div>

  {/* Content Below Cards */}
  <div className="max-w-3xl mx-auto px-4 mt-12 text-center z-10 relative">
    <h3 className="text-2xl md:text-3xl font-semibold mb-4">Flavors You Can’t Resist</h3>
    <p className="text-white text-base md:text-lg leading-relaxed">
      Whether you’re craving bold, spicy, or tangy — our handcrafted picks bring joy to every plate.
      Made with love, sealed with purity.
    </p>
  </div>
</section>



      <section className="relative pt-6 pb-10 bg-gradient-to-b from-[#74CE80] to-[#3DA048] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-6 px-4 sm:px-8 lg:px-16">
          
          {/* Text Content (Left side) */}
          <div className="order-2 lg:order-1 w-full flex justify-center lg:justify-end">
            <div className="w-full max-w-2xl px-4 sm:px-6 lg:px-12 py-6 ">
              <ul className="space-y-5 text-base sm:text-lg lg:text-3xl text-white font-semibold">
                {[
                  "Relieve stress and anxiety",
                  "Promote better sleep",
                  "Support emotional balance",
                  "Enhance meditation and relaxation",
                  "Ease muscle tension and headaches",
                  "Nourish skin when used properly in skincare"
                ].map((text, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <img
                      src={arrow} // Replace with your orange double-arrow icon path
                      alt="arrow"
                      className="w-7 h-9 mt-1"
                    />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Image Content (Right side) */}
          <div className="order-1 lg:order-2 w-full flex justify-center lg:justify-start">
            <img
              src={shop} // Replace with your stacked soap + bowl image
              alt="Herbal Soap"
              className="w-full max-w-xs sm:max-w-md lg:max-w-lg h-auto object-contain"
            />
          </div>
        </div>
      </section>


      <Testimonials />

     
    </div>
  );
}
