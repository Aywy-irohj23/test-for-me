const API_BASE = 'http://localhost:4000';

export type Place = {
  id: number;
  name: string;
  address: string;
  isOpenNow: boolean;
  imageUrl: string;
  hasWifi: boolean;
  hasFood: boolean;
  hasPeople: boolean;
  hasPlug: boolean;
  mapUrl: string;
};

export async function getPlaces(): Promise<Place[]> {
  const response = await fetch(`${API_BASE}/places`);

  if (!response.ok) {
    throw new Error('Failed to fetch places');
  }

  return response.json();
}

export async function getPlaceDetails(id: number) {
  const response = await fetch(`${API_BASE}/places/${id}`);

  if (!response.ok) {
    throw new Error('Failed to fetch place details');
  }

  return response.json();
}

export async function bookPlace(id: number, booking: { date: string; time: string; duration: number }) {
  const response = await fetch(`${API_BASE}/places/${id}/book`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(booking),
  });

  if (!response.ok) {
    throw new Error('Failed to book place');
  }

  return response.json();
}
