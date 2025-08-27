"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { authApi } from "@/lib/api"
import type { User } from "../types/api"

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (userData: RegisterData) => Promise<boolean>
  logout: () => void
  refreshUser: () => Promise<void>
}

interface RegisterData {
  username: string
  email: string
  password: string
  first_name: string
  last_name: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Check for existing session on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("authToken")
      const userData = localStorage.getItem("userData")

      if (token && userData) {
        try {
          // Verify token is still valid by fetching user data
          const response = await authApi.getUser()
          setUser(response.data.data)
          setIsAuthenticated(true)
        } catch (error) {
          // Token is invalid, clear storage
          localStorage.removeItem("authToken")
          localStorage.removeItem("userData")
          setUser(null)
          setIsAuthenticated(false)
        }
      }
      setIsLoading(false)
    }

    initAuth()
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true)
      const response = await authApi.login({ email, password })
      
      const { user: userData, access_token } = response.data.data
      
      setUser(userData)
      setIsAuthenticated(true)
      localStorage.setItem("authToken", access_token)
      localStorage.setItem("userData", JSON.stringify(userData))
      
      return true
    } catch (error: any) {
      console.error("Login error:", error)
      setUser(null)
      setIsAuthenticated(false)
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (userData: RegisterData): Promise<boolean> => {
    try {
      setIsLoading(true)
      const response = await authApi.register(userData)
      
      const { user: newUser, access_token } = response.data.data
      
      setUser(newUser)
      setIsAuthenticated(true)
      localStorage.setItem("authToken", access_token)
      localStorage.setItem("userData", JSON.stringify(newUser))
      
      return true
    } catch (error: any) {
      console.error("Register error:", error)
      setUser(null)
      setIsAuthenticated(false)
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      setUser(null)
      setIsAuthenticated(false)
      localStorage.removeItem("authToken")
      localStorage.removeItem("userData")
    }
  }

  const refreshUser = async () => {
    try {
      const response = await authApi.getUser()
      setUser(response.data.data)
      localStorage.setItem("userData", JSON.stringify(response.data.data))
    } catch (error) {
      console.error("Refresh user error:", error)
      logout()
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
