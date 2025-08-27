"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import Header from "./components/Header"
import Footer from "./components/Footer"

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])

  // Don't render anything until mounted to prevent hydration mismatch
  if (!mounted) {
    return null
  }

  const isAdminRoute = pathname?.startsWith("/admin")
  const isAuthRoute = pathname === "/login" || pathname === "/signup" || pathname === "/forgot-password"

  if (isAdminRoute || isAuthRoute) {
    return <>{children}</>
  }

  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  )
}
