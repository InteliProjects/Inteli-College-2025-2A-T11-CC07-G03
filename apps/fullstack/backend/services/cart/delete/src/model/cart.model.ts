export interface CartItem {
  id: string;
  userId: string;
  ticketId: string;
  quantity: number;
  ticketTitle: string;
  ticketPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCartItemRequest {
  userId: string;
  ticketId: string;
  quantity: number;
  ticketTitle: string;
  ticketPrice: number;
}

export interface UpdateCartItemRequest {
  quantity?: number;
  ticketTitle?: string;
  ticketPrice?: number;
}
