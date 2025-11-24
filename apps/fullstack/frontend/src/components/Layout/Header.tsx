"use client"

import { useState } from "react"
import { useAuth } from "../../hooks/useAuth"
import { useCart } from "../../hooks/useCart"
import Link from "next/link"
import { useRouter } from "next/navigation"

/**
 * Header principal da aplicação: logo, busca, ações de usuário e carrinho.
 *
 * @public
 */
export const Header = () => {
  const { isAuthenticated, user, logout } = useAuth()
  const { getTotalItems } = useCart()
  const router = useRouter()
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const handleAuthClick = () => {
    if (isAuthenticated) {
      logout()
      router.push("/")
    } else {
      router.push("/login")
    }
    setIsSearchOpen(false)
  }

  const handleMyTickets = () => {
    if (isAuthenticated) {
      logout()
      router.push("/my-tickets")
    } else {
      router.push("/login")
    }
    setIsSearchOpen(false)
  }

  return (
    <header className="header">
      <div className="header-container">
        <Link href="/" className="logo">
          PulseStage
        </Link>

        {/* Botão de busca substituindo o menu-toggle */}
        <button
          className="search-toggle md:hidden"
          onClick={() => setIsSearchOpen(!isSearchOpen)}
          aria-label="Abrir busca"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
        </button>

        {/* Campo de busca */}
        <div className={`search-container ${isSearchOpen ? "mobile-open" : ""}`}>
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
            <input
              type="text"
              placeholder="Pesquise shows, eventos, shows e teatros..."
              className="search-input"
            />
          </div>
        </div>

        {/* Ações no header */}
        <div className={`header-actions ${isSearchOpen ? "mobile-open" : ""}`}>
          <button className="cart-button" onClick={() => router.push("/cart")}>
            <svg width="32" height="28" viewBox="0 0 32 31" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M1.33325 1.33337H6.66658L10.2399 19.1867C10.3618 19.8006 10.6958 20.352 11.1833 20.7444C11.6708 21.1369 12.2808 21.3454 12.9066 21.3334H25.8666C26.4923 21.3454 27.1023 21.1369 27.5899 20.7444C28.0774 20.352 28.4113 19.8006 28.5332 19.1867L30.6666 8.00004H7.99992M13.3333 28C13.3333 28.7364 12.7363 29.3334 11.9999 29.3334C11.2635 29.3334 10.6666 28.7364 10.6666 28C10.6666 27.2637 11.2635 26.6667 11.9999 26.6667C12.7363 26.6667 13.3333 27.2637 13.3333 28ZM27.9999 28C27.9999 28.7364 27.403 29.3334 26.6666 29.3334C25.9302 29.3334 25.3333 28.7364 25.3333 28C25.3333 27.2637 25.9302 26.6667 26.6666 26.6667C27.403 26.6667 27.9999 27.2637 27.9999 28Z"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {getTotalItems() > 0 && <span className="cart-badge">{getTotalItems()}</span>}
          </button>

          <button className="user-ticket" onClick={handleMyTickets}>
            <svg width="30" height="34" viewBox="0 0 24 24" fill="none">
              <path d="M15 5V8" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"></path>
              <path d="M15 16V19" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"></path>
              <path d="M15 11V13" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"></path>
              <path d="M4.4416 10.4557C3.79252 9.73379 2.96682 8.93468 3.07899 7.97035C3.35831 5.56902 4.46022 5 7.648 5H16.352C19.5398 5 20.6417 5.56902 20.921 7.97035C21.0332 8.93468 20.2075 9.73379 19.5584 10.4557C19.2424 10.8072 19 11.3037 19 12C19 12.6963 19.2424 13.1928 19.5584 13.5443C20.2075 14.2662 21.0332 15.0653 20.921 16.0296C20.6417 18.431 19.5398 19 16.352 19H7.648C4.46022 19 3.35831 18.431 3.07899 16.0296C2.96682 15.0653 3.79252 14.2662 4.4416 13.5443C4.75761 13.1928 5 12.6963 5 12C5 11.3037 4.75761 10.8072 4.4416 10.4557Z" stroke="#fff" strokeWidth="2"></path>
            </svg>
          </button>

          <button className="user-button" onClick={handleAuthClick}>
            <svg width="26" height="25" viewBox="0 0 26 28" fill="none">
              <path
                d="M23.6666 26V23.3333C23.6666 21.9188 23.1047 20.5623 22.1045 19.5621C21.1043 18.5619 19.7477 18 18.3333 18H7.66658C6.2521 18 4.89554 18.5619 3.89535 19.5621C2.89515 20.5623 2.33325 21.9188 2.33325 23.3333V26M18.3333 7.33333C18.3333 10.2789 15.9454 12.6667 12.9999 12.6667C10.0544 12.6667 7.66658 10.2789 7.66658 7.33333C7.66658 4.38781 10.0544 2 12.9999 2C15.9454 2 18.3333 4.38781 18.3333 7.33333Z"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
