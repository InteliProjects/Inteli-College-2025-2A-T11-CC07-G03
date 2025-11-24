export interface UpdateTicketRequest {
  ticketType?: string;
  price?: number;
  description?: string;
  location?: string;
  eventDate?: string;
  availableQuantity?: number;
}
