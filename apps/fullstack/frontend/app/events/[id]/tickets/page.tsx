import { TicketSelection } from "../../../../src/my-pages/events/TicketSelection";

interface TicketSelectionPageProps {
  params: {
    id: string;
  };
}

// Gera páginas para IDs 1-10 (ajuste conforme necessário)
export function generateStaticParams() {
  return Array.from({ length: 10 }, (_, i) => ({
    id: String(i + 1),
  }));
}

export default function TicketSelectionPage({ params }: TicketSelectionPageProps) {
  const eventId = Number(params.id);

  // Dados mockados para o build estático - serão substituídos em runtime pelo componente cliente
  const mockEvent = {
    id: eventId,
    name: `Evento ${eventId}`,
    date: new Date().toISOString(),
    location: "Local",
    description: "Descrição",
    imageUrl: "",
    availableTickets: 0
  };

  return <TicketSelection eventId={eventId} initialEvent={mockEvent} />;
}