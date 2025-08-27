"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { cartApi } from "@/lib/api"
import type { CartItem, Book } from "../types/api"
import { useAuth } from "./AuthContext"

interface CartContextType {
  cartItems: CartItem[]
  isLoading: boolean
  addToCart: (book: Book) => Promise<void>
  removeFromCart: (itemId: number) => Promise<void>
  updateQuantity: (itemId: number, quantity: number) => Promise<void>
  clearCart: () => Promise<void>
  getTotalPrice: () => number
  getItemCount: () => number
  refreshCart: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { isAuthenticated, user } = useAuth()

  // Load cart when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      refreshCart()
    } else {
      setCartItems([])
    }
  }, [isAuthenticated, user])

  const refreshCart = async () => {
    if (!isAuthenticated) return

    try {
      setIsLoading(true)
      const response = await cartApi.getCart()
      
      // Safely access the cart items with proper error handling
      const cartData = response?.data?.data || []
      setCartItems(Array.isArray(cartData) ? cartData : [])
    } catch (error) {
      console.error("Error fetching cart:", error)
      setCartItems([])
    } finally {
      setIsLoading(false)
    }
  }

  const addToCart = async (book: Book) => {
    if (!isAuthenticated) {
      // Redirect to login or show message
      return
    }

    try {
      setIsLoading(true)
      await cartApi.addToCart({
        book_id: book.id,
        quantity: 1,
      })
      await refreshCart()
    } catch (error) {
      console.error("Error adding to cart:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const removeFromCart = async (itemId: number) => {
    try {
      setIsLoading(true)
      await cartApi.removeFromCart(itemId)
      await refreshCart()
    } catch (error) {
      console.error("Error removing from cart:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const updateQuantity = async (itemId: number, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(itemId)
      return
    }

    try {
      setIsLoading(true)
      await cartApi.updateCartItem(itemId, { quantity })
      await refreshCart()
    } catch (error) {
      console.error("Error updating cart item:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const clearCart = async () => {
    try {
      setIsLoading(true)
      await cartApi.clearCart()
      setCartItems([])
    } catch (error) {
      console.error("Error clearing cart:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const getTotalPrice = () => {
  return cartItems.reduce((total, item) => {
    if (item.book && item.book.final_price != null) {
      return total + Number(item.book.final_price) * item.quantity
    }
    return total
  }, 0)
}


  const getItemCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0)
  }

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isLoading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalPrice,
        getItemCount,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
