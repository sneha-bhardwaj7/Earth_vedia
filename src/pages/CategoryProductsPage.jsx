"use client";

import { Link, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../config/firebase";
import { toast } from "react-toastify";
import ProductCard from "../components/common/ProductCard";

export default function CategoryProductsPage() {
  const { categorySlug, subCategorySlug } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryData, setCategoryData] = useState(null);
  const [subCategoryData, setSubCategoryData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const categoriesQuery = query(
          collection(db, "categories"),
          where("slug", "==", categorySlug.toLowerCase())
        );
        const categorySnapshot = await getDocs(categoriesQuery);

        if (!categorySnapshot.empty) {
          const categoryDoc = categorySnapshot.docs[0];
          const data = {
            id: categoryDoc.id,
            ...categoryDoc.data(),
            subCategories:
              categoryDoc.data().subCategories?.map((sc) => ({
                ...sc,
                slug: sc.slug.toLowerCase(),
              })) || [],
          };
          setCategoryData(data);

          if (subCategorySlug) {
            const subCat = data.subCategories?.find(
              (sc) => sc.slug === subCategorySlug.toLowerCase()
            );
            setSubCategoryData(subCat);
          }
        }

        const productsQuery = subCategorySlug
          ? query(
              collection(db, "products"),
              where("status", "==", "active"),
              where("categorySlug", "==", categorySlug.toLowerCase()),
              where("subCategorySlug", "==", subCategorySlug.toLowerCase())
            )
          : query(
              collection(db, "products"),
              where("status", "==", "active"),
              where("categorySlug", "==", categorySlug.toLowerCase())
            );

        const querySnapshot = await getDocs(productsQuery);
        setProducts(
          querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            displayPrice:
              doc.data().sizeVariations?.[0]?.price || doc.data().price,
            displaySize:
              doc.data().sizeVariations?.[0]?.size ||
              doc.data().weight + doc.data().weightUnit,
          }))
        );
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [categorySlug, subCategorySlug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white py-12 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (!categoryData) {
    return (
      <div className="min-h-screen bg-white py-12 text-center">
        <p className="text-gray-500">Category not found</p>
        <Link
          to="/category"
          className="text-green-600 hover:underline mt-4 inline-block"
        >
          Back to categories
        </Link>
      </div>
    );
  }

  const displayImage = subCategoryData?.imageUrl || categoryData.imageUrl;
  const displayName = subCategoryData?.name || categoryData.name;
  const displayDescription =
    subCategoryData?.description || categoryData.description;

  return (
    <div className="min-h-screen bg-white">
      {/* Banner */}
      {displayImage && (
        <div className="w-full h-[400px] sm:h-[500px] md:h-[600px] overflow-hidden relative">
          <img
            src={displayImage}
            alt={displayName}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-8">
            <h1 className="text-white text-4xl md:text-6xl font-bold mb-2">
              {displayName}
            </h1>
            <p className="text-white/90 text-lg max-w-2xl">
              {displayDescription || "Delicious products made with care"}
            </p>
          </div>
        </div>
      )}

      {/* Products Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            {displayName.toUpperCase()}
          </h2>
          {products.length === 0 ? (
            <p className="text-center text-gray-500">
              No products found in this category
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
