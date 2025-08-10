import { LiaShippingFastSolid } from "react-icons/lia";
import { PiWalletFill } from "react-icons/pi";
import { MdOutlineVerified } from "react-icons/md";
import { IoMdTime } from "react-icons/io";
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { Link } from "react-router-dom";
import vyankyaa from "../../assets/vyankyaa.png";

const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

export default function Footer() {
  return (
    <>
      {/* Features Section */}
      <section className="py-16 md:py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 md:px-2 lg:px-2">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {/* Feature Cards */}
            <div className="flex flex-col items-center text-center p-6 md:p-8 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-300">
              <LiaShippingFastSolid className="text-6xl md:text-7xl text-black mb-4" />
              <h3 className="font-bold text-gray-900 text-lg">FREE</h3>
              <h3 className="font-bold text-gray-900 text-lg">SHIPPING</h3>
            </div>

            <div className="flex flex-col items-center text-center p-6 md:p-8 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-300">
              <PiWalletFill className="text-6xl md:text-7xl text-black mb-4" />
              <h3 className="font-bold text-gray-900 text-lg">COD</h3>
              <h3 className="font-bold text-gray-900 text-lg">AVAILABLE</h3>
            </div>

            <div className="flex flex-col items-center text-center p-6 md:p-8 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-300">
              <MdOutlineVerified className="text-6xl md:text-7xl text-black mb-4" />
              <h3 className="font-bold text-gray-900 text-lg">SUPERIOR</h3>
              <h3 className="font-bold text-gray-900 text-lg">QUALITY</h3>
            </div>

            <div className="flex flex-col items-center text-center p-6 md:p-8 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-300">
              <IoMdTime className="text-6xl md:text-7xl text-black mb-4" />
              <h3 className="font-bold text-gray-900 text-lg">24/7</h3>
              <h3 className="font-bold text-gray-900 text-lg">SUPPORT</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <footer className="bg-[#074A2B] text-white py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-2">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10 mb-12">
            {/* Company Info */}
            <div className="lg:col-span-1">
              {/* <img 
                src={vyankyaa} 
                alt="Company Logo" 
                className="w-24 h-24 md:w-32 md:h-32 object-contain bg-transparent mb-4" 
              /> */}
              <h3 className="text-xl font-semibold mb-3">Earth vadya</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Exporting the finest copper and brass utensils worldwide, blending tradition with modern excellence.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-bold mb-6">QUICK LINKS</h4>
              <ul className="space-y-3">
                <li>
                  <Link 
                    to="/" 
                    className="text-gray-400 hover:text-white transition-colors duration-300"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/contact" 
                    className="text-gray-400 hover:text-white transition-colors duration-300"
                  >
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Help Section */}
            <div>
              <h4 className="text-lg font-bold mb-6">HELP</h4>
              <ul className="space-y-3">
                <li>
                  <Link 
                    to="/cancellation" 
                    onClick={scrollToTop} 
                    className="text-gray-400 hover:text-white transition-colors duration-300"
                  >
                    Cancellation Policy
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/privacy-policy" 
                    onClick={scrollToTop} 
                    className="text-gray-400 hover:text-white transition-colors duration-300"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/terms" 
                    onClick={scrollToTop} 
                    className="text-gray-400 hover:text-white transition-colors duration-300"
                  >
                    Terms and Conditions
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/shipping-policy" 
                    onClick={scrollToTop} 
                    className="text-gray-400 hover:text-white transition-colors duration-300"
                  >
                    Shipping Policy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="text-lg font-semibold mb-4">CONTACT US</h3>
              <div className="space-y-3">
                <p className="text-gray-400 text-sm leading-relaxed">
                  Plot no.B-56, Additional Latur MIDC, Latur, Harangul Bk., Maharashtra 413531
                </p>

                <a
                  href="tel:+919130111989"
                  className="flex items-center text-sm text-gray-300 hover:text-orange-400 transition-colors duration-300"
                >
                  📞 +91 9130111989
                </a>

                <a
                  href="mailto:info@vyankyaafoods.com"
                  className="flex items-center text-sm text-gray-300 hover:text-orange-400 transition-colors duration-300"
                >
                  ✉️ info@earthveda.com
                </a>

                {/* Social Media Icons */}
                <div className="flex space-x-3 pt-4">
                  <a
                    href="https://www.facebook.com/profile.php?id=61573969806367"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="w-10 h-10 rounded-full bg-[#1877F2] flex items-center justify-center hover:opacity-80 hover:scale-105 transition-all duration-300"
                  >
                    <FaFacebookF className="text-white text-lg" />
                  </a>
                  <a
                    href="https://x.com/vyankyaafoods"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Twitter"
                    className="w-10 h-10 rounded-full bg-[#1DA1F2] flex items-center justify-center hover:opacity-80 hover:scale-105 transition-all duration-300"
                  >
                    <FaTwitter className="text-white text-lg" />
                  </a>
                  <a
                    href="https://www.instagram.com/vyankyaafoods/?__pwa=1"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-10 h-10 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 flex items-center justify-center hover:opacity-80 hover:scale-105 transition-all duration-300"
                  >
                    <FaInstagram className="text-white text-lg" />
                  </a>
                  <a
                    href="https://www.linkedin.com/company/106892712/admin/dashboard/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-10 h-10 rounded-full bg-[#0077B5] flex items-center justify-center hover:opacity-80 hover:scale-105 transition-all duration-300"
                  >
                    <FaLinkedinIn className="text-white text-lg"/>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-gray-400 pt-8">
            <p className="text-center text-gray-400 text-sm">
              © All rights reserved | Vyankyaa Foods | Developed by{" "}
              <a 
                href="https://www.swarajyadigital.com/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-white hover:text-white transition-colors duration-300"
              >
                Swarajya Digital
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
