"use client"

import { useState, useContext, createContext, type ReactNode } from "react"
import type { CartItem, TicketType, Event } from "../types"

/**
 * Representa a API pública do contexto de carrinho para componentes React.
 *
 * @remarks
 * Utilize {@link useCart} para acessar esse contexto. O provedor é {@link CartProvider}.
 *
 * @public
 */
interface CartContextType {
  items: CartItem[]
  addItem: (ticketType: TicketType, event: Event, quantity: number) => void
  removeItem: (ticketTypeId: string) => void
  updateQuantity: (ticketTypeId: string, quantity: number) => void
  clearCart: () => void
  getTotalPrice: () => number
  getTotalItems: () => number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

/**
 * Provedor de estado do carrinho de compras da aplicação.
 *
 * @param param0 - Child elements a serem envolvidos pelo provider
 * @returns Componente Provider que expõe operações do carrinho
 *
 * @example
 * ```tsx
 * <CartProvider>
 *   <App />
 * </CartProvider>
 * ```
 *
 * @public
 */
export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([])

  const addItem = (ticketType: TicketType, event: Event, quantity: number) => {
    setItems((prev) => {
      const existingItem = prev.find((item) => item.ticketType.id === ticketType.id)

      if (existingItem) {
        return prev.map((item) =>
          item.ticketType.id === ticketType.id ? { ...item, quantity: item.quantity + quantity } : item,
        )
      }

      return [...prev, { ticketType, event, quantity }]
    })
  }

  const removeItem = (ticketTypeId: string) => {
    setItems((prev) => prev.filter((item) => item.ticketType.id !== ticketTypeId))
  }

  const updateQuantity = (ticketTypeId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(ticketTypeId)
      return
    }

    setItems((prev) => prev.map((item) => (item.ticketType.id === ticketTypeId ? { ...item, quantity } : item)))
  }

  const clearCart = () => {
    setItems([])
  }

  const getTotalPrice = () => {
    return items.reduce((total, item) => total + item.ticketType.price * item.quantity, 0)
  }

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0)
  }

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getTotalPrice,
        getTotalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

/**
 * Hook para ler e manipular o carrinho de compras.
 *
 * @returns API do carrinho definida por {@link CartContextType}
 * @throws Se utilizado fora de {@link CartProvider}
 *
 * @public
 */
export const useCart = () => {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
