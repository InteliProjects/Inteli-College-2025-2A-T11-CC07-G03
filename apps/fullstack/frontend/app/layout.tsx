import type React from "react"
import { AuthProvider } from "../src/hooks/useAuth"
import { CartProvider } from "../src/hooks/useCart"
import { Header } from "../src/components/Layout/Header"
import { Footer } from "../src/components/Layout/Footer"
import "./globals.css"
import "../src/index.css"
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <head>
        <script src="/env-config.js" />
      </head>
      <body>
        <AuthProvider>
          <CartProvider>
            <div className="app">
              <Header />
              <main className="main-content">{children}</main>
              <Footer />
            </div>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}

export const metadata = {
      generator: 'v0.app'
    };
