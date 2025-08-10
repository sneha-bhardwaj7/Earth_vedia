import { products } from "../data/products"

// Helper function to create a mapping between local product IDs and potential Firestore IDs
export const getProductMapping = () => {
  const mapping = new Map()

  Object.keys(products).forEach((category) => {
    if (Array.isArray(products[category])) {
      products[category].forEach((product) => {
        // Map local ID to itself first
        mapping.set(product.id, product.id)

        // You can add additional mappings here if your Firestore IDs are different
        // For example, if Firestore uses different ID format:
        // mapping.set(product.id, `firestore_${product.id}`)
      })
    }
  })

  return mapping
}

// Function to get Firestore ID from local product ID
export const getFirestoreId = (localId) => {
  const mapping = getProductMapping()
  return mapping.get(localId) || localId
}
