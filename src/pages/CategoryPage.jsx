import { Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../config/firebase";
import { toast } from "react-toastify";

export default function CategoryPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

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
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-100 to-green-200">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 border-4 border-green-200 rounded-full animate-spin relative">
            <div className="absolute top-2 left-2 w-12 h-12 border-4 border-green-600 rounded-full animate-ping"></div>
          </div>
          <p className="text-green-800 font-medium">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(52,211,153,0.1),transparent_50%)]"></div>
        <div className="relative container mx-auto px-4 py-20 lg:py-28">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-green-700 via-green-600 to-green-800 bg-clip-text text-transparent mb-6 leading-tight">
              Explore Our Categories
            </h1>
            <p className="text-lg md:text-xl text-green-900 font-light">
              Handpicked collections made with love and natural ingredients.
            </p>
          </div>
        </div>
      </section>

      {/* Category Cards */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {categories.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShoppingBag className="w-12 h-12 text-green-400" />
              </div>
              <h3 className="text-2xl font-semibold text-green-700 mb-2">No categories found</h3>
              <p className="text-green-500">Check back soon for new natural collections!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-10 max-w-6xl mx-auto">
              {categories.map((category) => (
                <Link key={category.id} to={`/category/${category.slug}`}>
                  <div className="group relative rounded-3xl shadow-xl bg-white backdrop-blur-lg hover:shadow-2xl overflow-hidden transition-all duration-500 hover:-translate-y-2 border border-green-100">
                    <div className="aspect-[4/3] relative overflow-hidden">
                      <img
                        src={category.imageUrl || "https://placehold.co/600x450?text=No+Image"}
                        alt={category.name}
                        className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/30 to-transparent"></div>

                      {/* Favorite Icon */}
                      <div className="absolute top-4 right-4 z-10">
                        <div className="bg-white/80 hover:bg-white rounded-full p-2 shadow-md transition-all duration-300 hover:scale-110">
                          <Heart className="w-5 h-5 text-pink-500" />
                        </div>
                      </div>

                      {/* Text Overlay */}
                      <div className="absolute bottom-6 left-6 right-6 z-10">
                        <h3 className="text-3xl font-bold text-white mb-2">{category.name}</h3>
                        {category.description && (
                          <p className="text-white/90 text-sm font-medium">
                            {category.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* CTA */}
          {categories.length > 0 && (
            <div className="text-center mt-20">
              <Link
                to="/"
                className="inline-flex items-center space-x-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>Start Shopping Now</span>
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
