"use client"

import { useState, useEffect } from "react"
import Marquee from "react-fast-marquee"
import { collection, getDocs, query, where } from "firebase/firestore"
import { db } from "../config/firebase"
import { toast } from "react-toastify"
import ProductCard from "../components/common/ProductCard"

export default function BestSellersCarousel() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Add the featured condition to your query
        const q = query(collection(db, "products"), where("status", "==", "active"), where("featured", "==", "yes"))
        const querySnapshot = await getDocs(q)
        const productsData = []

        querySnapshot.forEach((doc) => {
          const product = doc.data()
          productsData.push({
            id: doc.id,
            ...product,
            displayPrice: product.sizeVariations?.[0]?.price || product.price,
            displaySize:
              product.sizeVariations?.[0]?.size || (product.weight ? `${product.weight}${product.weightUnit}` : ""),
            originalPrice: product.originalPrice || product.price,
            discount: product.discount || 0,
            // Remove hardcoded rating - use actual rating from backend
            rating: product.rating || null, // Use null instead of 4.5
            stock: product.stock || 10,
            colors: product.colors || [],
            sizeVariations: product.sizeVariations || [],
            isFeatured: product.isFeatured || false,
            category: product.category || product.categoryName || "Product",
          })
        })

        setProducts(productsData)
      } catch (error) {
        console.error("Error fetching products:", error)
        toast.error("Failed to load products")
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  if (loading) {
    return (
      <div className="bg-white py-12 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="bg-white py-12 text-center">
        <p className="text-gray-500">No featured products found</p>
      </div>
    )
  }

  return (
    <div className="bg-white py-8">
      {/* <h2 className="text-2xl font-bold text-center mb-8">Our Featured Products</h2> */}
      {products.length > 3 ? (
        <Marquee gradient={false} speed={40} pauseOnHover={true} className="overflow-hidden">
          <div className="flex items-stretch">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Marquee>
      ) : (
        <div className="flex justify-center items-stretch gap-6 flex-wrap">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
