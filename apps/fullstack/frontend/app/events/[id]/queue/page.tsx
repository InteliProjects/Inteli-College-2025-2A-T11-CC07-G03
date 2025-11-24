import { EventQueue } from "../../../../src/my-pages/events/EventQueue";

interface EventQueuePageProps {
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

export default function EventQueuePage({ params }: EventQueuePageProps) {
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

  return <EventQueue eventId={eventId} initialEvent={mockEvent} />;
}