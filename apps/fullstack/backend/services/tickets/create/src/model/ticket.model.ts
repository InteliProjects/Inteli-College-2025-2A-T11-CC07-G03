export interface Ticket {
  id: string;
  eventId: string;
  eventName: string;
  ticketType: string;
  price: number;
  description?: string;
  location?: string;
  eventDate?: string;
  availableQuantity: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketRequest {
  eventId: string;
  eventName: string;
  ticketType: string;
  price: number;
  description?: string;
  location?: string;
  eventDate?: string;
  availableQuantity: number;
}
