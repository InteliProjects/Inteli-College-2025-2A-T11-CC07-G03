import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { AuthProvider } from "./hooks/useAuth"
import { CartProvider } from "./hooks/useCart"
import { Header } from "./components/Layout/Header"
import { Footer } from "./components/Layout/Footer"
import { Home } from "./my-pages/Home"
import { Login } from "./my-pages/Login"
import { Register } from "./my-pages/Register"
import { MyTickets } from "./my-pages/events/MyTickets"
import { TicketSelection } from "./my-pages/events/TicketSelection"
import { Cart } from "./my-pages/Cart"
import { Payment } from "./my-pages/Payment"
import { EventDetails } from "./my-pages/events/EventDetails"

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="app">
            <Header />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/my-tickets" element={<MyTickets />} />
                <Route path="/events/:eventId/tickets" element={<TicketSelection />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/payment" element={<Payment />} />
                <Route path="/events/:eventId/details" element={<EventDetails />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
