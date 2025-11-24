export interface Event {
  id: string;
  name: string;
  image: string;
  date: string;
  localization: string;
  lote?: string;
  meia?: boolean;
  value?: number;
  qtd?: number;
}

export interface Cart {
  id: string;
  event_name: string;
  date: string;
  localization?: string;
  local?: string;
  lote?: string;
  meia?: boolean;
  value?: number;
  qtd?: number;
  image?: string;
}

// Função auxiliar para gerar IDs únicos
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}