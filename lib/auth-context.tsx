'use client'

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Utilisateur, utilisateurs } from '@/lib/mock-data'

interface AuthContextType {
  user: Utilisateur | null
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
  isInitialized: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const STORAGE_KEY = 'gestion_scolaire_user'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Utilisateur | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  // Restore user from sessionStorage on mount
  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const userData = JSON.parse(stored) as Utilisateur
        // Verify user still exists in mock data
        const validUser = utilisateurs.find(u => u.id === userData.id && u.actif)
        if (validUser) {
          setUser(validUser)
        } else {
          sessionStorage.removeItem(STORAGE_KEY)
        }
      } catch {
        sessionStorage.removeItem(STORAGE_KEY)
      }
    }
    setIsInitialized(true)
  }, [])

  // Handle route protection
  useEffect(() => {
    if (!isInitialized) return

    const isDashboardRoute = pathname?.startsWith('/dashboard')
    
    if (isDashboardRoute && !user) {
      router.push('/')
    } else if (!isDashboardRoute && pathname === '/' && user) {
      router.push('/dashboard')
    }
  }, [user, pathname, isInitialized, router])

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true)
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // Mock authentication - in real app this would call AuthService
    const foundUser = utilisateurs.find(u => u.login === username && u.actif)
    
    if (foundUser && password === 'password') { // Demo: any user with password "password"
      setUser(foundUser)
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(foundUser))
      setIsLoading(false)
      return true
    }
    
    setIsLoading(false)
    return false
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    sessionStorage.removeItem(STORAGE_KEY)
    router.push('/')
  }, [router])

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, isInitialized }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
