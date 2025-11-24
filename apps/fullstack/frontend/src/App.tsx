import { AuthProvider } from "./hooks/useAuth"
import { CartProvider } from "./hooks/useCart"
import { Header } from "./components/Layout/Header"
import { Footer } from "./components/Layout/Footer"


function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="app">
          <Header />
          <main className="main-content">
            {/* O conteúdo das páginas será renderizado pelo Next.js via arquivos em /pages ou /app */}
          </main>
          <Footer />
        </div>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
