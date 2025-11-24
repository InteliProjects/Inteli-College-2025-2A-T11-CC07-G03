/**
 * NoSQL (DynamoDB) Types
 * @public
 */
export interface User {
  id: string
  name: string
  email: string
  age: number
  city: string
  gender: string
}

export interface Event {
  id: string
  name: string
  description: string
  start_datetime: string
  end_datetime: string
  location: string
  id_event_type: string
  id_event_genre: string
  id_age_range: string
  total_capacity: number
  image?: string
}

export interface EventType {
  id: string
  name: string
}

export interface EventGenre {
  id: string
  name: string
}

export interface AgeRange {
  id: string
  description: string
}

/**
 * RDS (PostgreSQL) Types
 * @public
 */
export interface Ticket {
  id: string
  id_event: string
  id_ticket_type: string
  quantity_total: number
}

export interface TicketType {
  id: string
  type_name: string
  price: number
  description: string
}

export interface Purchase {
  id: string
  id_user: string
  purchase_date: string
  payment_status: "pending" | "completed" | "failed"
}

/**
 * Frontend-specific types
 * @public
 */
export interface CartItem {
  ticketType: TicketType
  quantity: number
  event: Event
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

export interface RegisterFormData {
  name: string
  surname: string
  email: string
  birthDate: string
  gender: string
  city: string
  state: string
  /** Senha do usuário para registro. */
  password?: string
}

export interface LoginFormData {
  email: string
  password: string
}

/**
 * Payment API Types
 * @public
 */
export interface PaymentRequest {
  amount: number
  cardNumber: string
  cardHolder: string
  expiryDate: string
  cvv: string
}

export interface PaymentResponse {
  success: boolean
  message: string
  processingTime?: string
  timestamp?: string
  error?: string
}