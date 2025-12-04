const API_BASE = 'http://localhost:4000';

export type Event = {
  id: number;
  title: string;
  date: string;
  time: string;
  location: string;
  type: string;
};

export async function getEvents(): Promise<Event[]> {
  const response = await fetch(`${API_BASE}/events`);

  if (!response.ok) {
    throw new Error('Failed to fetch events');
  }

  return response.json();
}

export async function getEventDetails(id: number) {
  const response = await fetch(`${API_BASE}/events/${id}`);

  if (!response.ok) {
    throw new Error('Failed to fetch event details');
  }

  return response.json();
}

export async function reserveEvent(id: number, reservation: { participants?: number }) {
  const response = await fetch(`${API_BASE}/events/${id}/reserve`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(reservation),
  });

  if (!response.ok) {
    throw new Error('Failed to reserve event');
  }

  return response.json();
}

export async function createEvent(event: {
  title: string;
  date: string;
  time: string;
  location?: string;
  type?: string;
  description?: string;
}) {
  const response = await fetch(`${API_BASE}/events/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
  });

  if (!response.ok) {
    throw new Error('Failed to create event');
  }

  return response.json();
}
