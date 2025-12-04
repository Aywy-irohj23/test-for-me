const API_BASE = 'http://localhost:4000';

export type FoodItem = {
  id: number;
  name: string;
  address: string;
  cuisine: string;
  priceRange: string;
  rating: number;
  isOpenNow: boolean;
  imageUrl: string;
  mapUrl: string;
};

export async function getFood(): Promise<FoodItem[]> {
  const response = await fetch(`${API_BASE}/food`);

  if (!response.ok) {
    throw new Error('Failed to fetch food');
  }

  return response.json();
}

export async function getFoodDetails(id: number) {
  const response = await fetch(`${API_BASE}/food/${id}`);

  if (!response.ok) {
    throw new Error('Failed to fetch food details');
  }

  return response.json();
}

export async function orderFood(id: number, order: { items: Array<{ id: number; quantity: number }>; total: number }) {
  const response = await fetch(`${API_BASE}/food/${id}/order`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(order),
  });

  if (!response.ok) {
    throw new Error('Failed to place order');
  }

  return response.json();
}
