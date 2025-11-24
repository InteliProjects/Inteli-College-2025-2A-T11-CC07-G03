"use client"

import type React from "react"
import { useState } from "react"
import { useAuth } from "../hooks/useAuth"
import { useRouter } from "next/navigation"
import type { LoginFormData } from "../types"

/**
 * Página de login do usuário.
 *
 * @remarks
 * Valida email/senha via HTML5 e utiliza {@link useAuth.login} para autenticação.
 * Exibe mensagens de erro em caso de falha.
 *
 * @public
 */
export const Login = () => {
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  })
  const { login, isLoading } = useAuth()
  const router = useRouter()
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      await login(formData) // envia { email, password }
      router.push("/") // redireciona para home ao logar
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-toggle">
          <button
            className={!isLogin ? "active" : ""}
            onClick={() => { setIsLogin(false); router.push("/register") }}
          >
            Cadastrar
          </button>
          <button
            className={isLogin ? "active" : ""}
            onClick={() => setIsLogin(true)}
          >
            Entrar
          </button>
        </div>

        <div className="auth-form-container">
          <h2>Entre na plataforma</h2>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Senha</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
              />
            </div>

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="auth-submit-btn" disabled={isLoading}>
              {isLoading ? "Entrando..." : "Entrar"}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
