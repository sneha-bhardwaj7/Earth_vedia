"use client"

import { useState, useEffect } from "react"
import { collection, query, where, orderBy, getDocs, doc, updateDoc } from "firebase/firestore"
import { db } from "../config/firebase"

export const useOrders = (userId) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const ordersRef = collection(db, "orders")
      const q = query(ordersRef, where("userId", "==", userId), orderBy("orderDate", "desc"))

      const querySnapshot = await getDocs(q)
      const ordersData = []

      querySnapshot.forEach((doc) => {
        ordersData.push({
          id: doc.id,
          ...doc.data(),
        })
      })

      setOrders(ordersData)
      setError(null)
    } catch (err) {
      console.error("Error fetching orders:", err)
      setError("Failed to fetch orders")
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const orderRef = doc(db, "orders", orderId)
      await updateDoc(orderRef, {
        status: newStatus,
        updatedAt: new Date(),
      })

      // Update local state
      setOrders((prevOrders) =>
        prevOrders.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)),
      )
    } catch (err) {
      console.error("Error updating order status:", err)
      throw new Error("Failed to update order status")
    }
  }

  const cancelOrder = async (orderId) => {
    await updateOrderStatus(orderId, "cancelled")
  }

  useEffect(() => {
    if (userId) {
      fetchOrders()
    }
  }, [userId])

  return {
    orders,
    loading,
    error,
    refetch: fetchOrders,
    cancelOrder,
    updateOrderStatus,
  }
}
