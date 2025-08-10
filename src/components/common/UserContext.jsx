"use client"
import { createContext, useContext, useState, useEffect } from "react"
import authService from "../services/authService.js"
import { onAuthStateChanged } from "firebase/auth"
import { auth } from "../config/firebase.js" // Fixed import path

// Create context with default value
const UserContext = createContext({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: () => {},
  logout: () => {},
  updateUser: () => {},
})

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Function to fetch user data from DB and set it
  const fetchAndSetUserData = async (firebaseUser) => {
    try {
      const dbUserDataResult = await authService.getUserData(firebaseUser.uid)
      let completeUserData = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || "",
        phoneNumber: firebaseUser.phoneNumber || "",
        // Initialize other fields from FirebaseUser if available and not in DB
        firstName: firebaseUser.displayName ? firebaseUser.displayName.split(" ")[0] : "",
        lastName: firebaseUser.displayName ? firebaseUser.displayName.split(" ").slice(1).join(" ") : "",
        emailVerified: firebaseUser.emailVerified, // Essential for email verification status
        authMethod: "", // This will be set by DB or default
      }

      if (dbUserDataResult.success) {
        // If data exists in DB, merge it, prioritizing DB data (which might be more complete)
        completeUserData = {
          ...completeUserData, // Start with basic Firebase auth data
          ...dbUserDataResult.userData, // Overlay with data from Realtime DB
          uid: firebaseUser.uid, // Ensure UID is correct
          email: firebaseUser.email || dbUserDataResult.userData.email || "", // Keep Firebase email if DB email is missing
          phoneNumber: firebaseUser.phoneNumber || dbUserDataResult.userData.phoneNumber || "", // Keep Firebase phone if DB phone is missing
          emailVerified: firebaseUser.emailVerified || false, // Use Firebase emailVerified status
        }
      }

      // If no data in DB, completeUserData will just contain Firebase auth data
      setUser(completeUserData)
      setIsAuthenticated(true)
    } catch (error) {
      console.error("Error fetching user data after auth state change:", error)
      setUser(null)
      setIsAuthenticated(false)
    } finally {
      setIsLoading(false)
    }
  }

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in, fetch/update user data
        await fetchAndSetUserData(firebaseUser)
      } else {
        // User is signed out
        setUser(null)
        setIsAuthenticated(false)
        setIsLoading(false) // Make sure isLoading becomes false even on logout
      }
    })

    // Cleanup subscription on unmount
    return () => unsubscribe()
  }, [])

  // `login` function is called by AuthModal when a new user is authenticated
  const login = async (userData) => {
    // When AuthModal calls login, it passes basic Firebase user info.
    // We need to save this initial data to the DB if it's a new user,
    // or update their lastLogin timestamp if they're returning.
    setIsLoading(true) // Indicate loading while saving initial profile
    try {
      const existingUserData = await authService.getUserData(userData.uid)
      let dataToSaveToDb = {
        firstName: userData.firstName || "",
        lastName: userData.lastName || "",
        email: userData.email || "",
        phoneNumber: userData.phoneNumber || "",
        authMethod: userData.authMethod || "unknown", // Make sure AuthMethod is passed
        dateOfBirth: userData.dateOfBirth || "01/01/1990", // Default if not provided
        gender: userData.gender || "Female", // Default if not provided
        isVerified: userData.emailVerified || (userData.authMethod === "phone" ? true : false),
      }

      if (existingUserData.success) {
        // If user exists, update their existing data with any new info and lastLogin
        dataToSaveToDb = {
          ...existingUserData.userData,
          ...dataToSaveToDb, // Overlay with new data from AuthModal
          lastLogin: new Date().toISOString(),
        }
      } else {
        // New user, set createdAt
        dataToSaveToDb.createdAt = new Date().toISOString()
        dataToSaveToDb.lastLogin = new Date().toISOString()
      }

      const result = await authService.saveUserData(userData.uid, dataToSaveToDb) // Save data to DB
      if (result.success) {
        setUser(result.userData) // Update context user state with data from DB
        setIsAuthenticated(true)
      } else {
        console.error("Failed to save user data to DB after login:", result.error)
        setUser(null)
        setIsAuthenticated(false)
      }
    } catch (error) {
      console.error("Error saving user data during login:", error)
      setUser(null)
      setIsAuthenticated(false)
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      await authService.signOutUser()
      setUser(null)
      setIsAuthenticated(false)
      // Clear cart and wishlist on logout
      localStorage.removeItem("jewelry-cart")
      localStorage.removeItem("jewelry-wishlist")
    } catch (error) {
      console.error("Error during logout:", error)
    }
  }

  // Simplified updateUser function
  const updateUser = async (updatedData) => {
    if (!user?.uid) {
      console.warn("No user UID available to update profile.")
      return { success: false, error: "No user UID available" }
    }

    try {
      // Prepare the data to save
      const dataToSave = {
        ...user, // Start with current user data
        ...updatedData, // Overlay with updated data
        uid: user.uid, // Ensure UID is preserved
        lastUpdated: new Date().toISOString(),
      }

      // Remove `mobileNumber` if it exists, as DB expects `phoneNumber`
      delete dataToSave.mobileNumber

      // Save to Firebase
      const result = await authService.updateUserData(user.uid, dataToSave)

      if (result.success) {
        // Update local state immediately
        setUser(dataToSave)
        return { success: true }
      } else {
        console.error("Error updating user data:", result.error)
        return { success: false, error: result.error }
      }
    } catch (error) {
      console.error("Error updating user:", error)
      return { success: false, error: error.message }
    }
  }

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    updateUser,
  }

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    console.error("useUser must be used within a UserProvider")
    // Return default values instead of throwing error
    return {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      login: () => {},
      logout: () => {},
      updateUser: () => {},
    }
  }
  return context
}

export default UserContext
