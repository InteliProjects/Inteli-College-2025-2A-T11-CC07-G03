"use client"

import { useState, useContext, createContext, type ReactNode } from "react"
import type { AuthState, User, LoginFormData, RegisterFormData } from "../types"

/**
 * Interface da API pública de autenticação exposta ao app.
 *
 * @public
 */
interface AuthContextType extends AuthState {
  login: (credentials: LoginFormData) => Promise<void>
  register: (userData: RegisterFormData) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

/**
 * Provedor de autenticação. Mantém estado do usuário e integra com o backend.
 *
 * @param param0 - Children React a serem envolvidos pelo provider
 * @returns Provider de contexto de autenticação
 *
 * @remarks
 * Integra com endpoints de autenticação para login e registro.
 *
 * @public
 */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: false,
  })

  const login = async (credentials: LoginFormData) => {
    setAuthState((prev) => ({ ...prev, isLoading: true }))
    try {
      const response = await fetch("http://18.214.140.110:3002/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Erro ao realizar login")
      }

      // Backend só confirma sucesso, então criamos user básico
      const loggedUser: User = {
        id: data.id?.toString() || "1",
        name: data.username || credentials.email,
        email: credentials.email,
        age: 0,
        city: "",
        gender: "",
      }

      setAuthState({
        user: loggedUser,
        isAuthenticated: true,
        isLoading: false,
      })
    } catch (error: any) {
      setAuthState((prev) => ({ ...prev, isLoading: false }))
      throw new Error(error.message || "Erro inesperado no login")
    }
  }

  const register = async (userData: RegisterFormData) => {
    setAuthState((prev) => ({ ...prev, isLoading: true }))
    try {
      const response = await fetch("http://18.214.140.110:3001/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: `${userData.name} ${userData.surname}`,
          email: userData.email,
          password: userData.password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Erro ao registrar usuário")
      }

      const registeredUser: User = {
        id: data.id?.toString() || "1",
        name: data.username,
        email: data.email,
        age: 0,
        city: "",
        gender: "",
      }

      setAuthState({
        user: registeredUser,
        isAuthenticated: true,
        isLoading: false,
      })
    } catch (error: any) {
      setAuthState((prev) => ({ ...prev, isLoading: false }))
      throw new Error(error.message || "Erro inesperado no registro")
    }
  }

  const logout = () => {
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    })
  }

  return (
    <AuthContext.Provider value={{ ...authState, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Hook para acessar o estado e ações de autenticação.
 *
 * @returns API de autenticação combinando estado e ações
 * @throws Se utilizado fora de {@link AuthProvider}
 *
 * @public
 */
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within an AuthProvider")
  return context
}
