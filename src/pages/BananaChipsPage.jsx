
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../config/firebase";
import { toast } from "react-toastify";
import ProductCard from "../components/common/ProductCard";
import bananapickles from "../assets/bananapickles.png";
import Footer from "../components/common/Footer";

export default function BananaChipsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Query for banana chips products (adjust the category field as needed)
        const q = query(
          collection(db, "products"),
          where("status", "==", "active"),
          where("subCategory", "==", "Banana Chips") // or whatever field you use to categorize banana chips
        );

        const querySnapshot = await getDocs(q);
        const productsData = [];

        querySnapshot.forEach((doc) => {
          const product = doc.data();
          productsData.push({
            id: doc.id,
            ...product,
            // Calculate display price based on size variations if available
            displayPrice: product.sizeVariations?.[0]?.price || product.price,
            displaySize: product.sizeVariations?.[0]?.size || product.weight + product.weightUnit
          });
        });

        setProducts(productsData);
      } catch (error) {
        console.error("Error fetching banana chips products:", error);
        toast.error("Failed to load banana chips products");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white py-12 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="min-h-screen bg-white py-12 text-center">
        <p className="text-gray-500">No banana chips products found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-[#efdb56] min-h-[660px] w-full flex items-center">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center justify-between">
            
            {/* Left Content */}
            <div className="w-full lg:w-[55%] mb-10 lg:mb-0">
              <h1 className="text-[48px] lg:text-[100px] font-extrabold text-[#2d2d2d] leading-[1.2] mb-6">
                Banana <br /> Chips
              </h1>
              <p className="text-[20px] lg:text-[32px] text-gray-700 mb-8 leading-relaxed">
                Crispy, delicious banana chips <br />
                made from real bananas
              </p>
              <Link
                to="/category"
                className="inline-block border-3 border-gray-800 text-gray-800 text-2xl font-extrabold px-12 py-4 rounded-md transition hover:bg-gray-700 hover:text-white"
              >
                Shop Now
              </Link>
            </div>

            {/* Right Image */}
            <div className="w-full lg:w-[45%] flex justify-center lg:justify-end">
              <img
                src={bananapickles}
                alt="Banana chips and pickles"
                className="w-[500px] lg:w-[900px] h-auto object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">BANANA CHIPS</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}


// import { Link, useParams } from "react-router-dom";
// import { useState, useEffect } from "react";
// import { collection, getDocs, query, where } from "firebase/firestore";
// import { db } from "../config/firebase";
// import { toast } from "react-toastify";
// import ProductCard from "../components/common/ProductCard";
// import Footer from "../components/common/Footer";
// import { categories } from "../data/categories";

// export default function CategoryPage() {
//   const { categoryId } = useParams();
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [category, setCategory] = useState(null);

//   useEffect(() => {
//     // Find the current category from the categories array
//     const currentCategory = categories.find(cat => cat.id === categoryId);
//     setCategory(currentCategory);

//     const fetchProducts = async () => {
//       try {
//         if (!currentCategory) return;

//         // Query for products in this category
//         const q = query(
//           collection(db, "products"),
//           where("status", "==", "active"),
//           where("subCategory", "==" , "Banana Chips") // or "subCategory" if you use that field
//         );

//         const querySnapshot = await getDocs(q);
//         const productsData = [];

//         querySnapshot.forEach((doc) => {
//           const product = doc.data();
//           productsData.push({
//             id: doc.id,
//             ...product,
//             displayPrice: product.sizeVariations?.[0]?.price || product.price,
//             displaySize: product.sizeVariations?.[0]?.size || product.weight + product.weightUnit
//           });
//         });

//         setProducts(productsData);
//       } catch (error) {
//         console.error(`Error fetching ${categoryId} products:`, error);
//         toast.error(`Failed to load ${categoryId} products`);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchProducts();
//   }, [categoryId]);

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-white py-12 flex justify-center">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
//       </div>
//     );
//   }

//   if (!category) {
//     return (
//       <div className="min-h-screen bg-white py-12 text-center">
//         <p className="text-gray-500">Category not found</p>
//         <Link to="/" className="text-orange-500 hover:underline mt-4 inline-block">
//           Go back to home
//         </Link>
//       </div>
//     );
//   }

//   if (products.length === 0) {
//     return (
//       <div className="min-h-screen bg-white">
//         {/* Hero Section */}
//         <section className="bg-[#efdb56] min-h-[300px] w-full flex items-center">
//           <div className="container mx-auto px-4 text-center">
//             <h1 className="text-4xl md:text-6xl font-extrabold text-[#2d2d2d] mb-6">
//               {category.name}
//             </h1>
//           </div>
//         </section>

//         <div className="py-12 text-center">
//           <p className="text-gray-500">No products found in this category</p>
//           <Link to="/" className="text-orange-500 hover:underline mt-4 inline-block">
//             Browse other categories
//           </Link>
//         </div>
//         <Footer />
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-white">
//       {/* Hero Section */}
//       <section className="bg-[#efdb56] min-h-[300px] w-full flex items-center">
//         <div className="container mx-auto px-4 text-center">
//           <h1 className="text-4xl md:text-6xl font-extrabold text-[#2d2d2d] mb-6">
//             {category.name}
//           </h1>
//           <p className="text-xl md:text-2xl text-gray-700">
//             Premium quality {category.name.toLowerCase()}
//           </p>
//         </div>
//       </section>

//       {/* Products Section */}
//       <section className="py-16">
//         <div className="container mx-auto px-4">
//           <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
//             {category.name.toUpperCase()}
//           </h2>
//           <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
//             {products.map((product) => (
//               <ProductCard key={product.id} product={product} />
//             ))}
//           </div>
//         </div>
//       </section>

//       <Footer />
//     </div>
//   );
// }