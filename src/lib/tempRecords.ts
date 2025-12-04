// Tymczasowe rekordy w pamięci (znikają po reload)

type TempBooking = {
  id: string;
  placeId: number;
  placeName: string;
  date: string;
  time: string;
  duration: number;
  createdAt: number;
};

type TempOrder = {
  id: string;
  restaurantId: number;
  restaurantName: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  total: number;
  estimatedTime: string;
  createdAt: number;
};

type TempReservation = {
  id: string;
  eventId: number;
  eventTitle: string;
  date: string;
  time: string;
  participants: number;
  createdAt: number;
};

// In-memory storage (tylko w sesji)
let tempBookings: TempBooking[] = [];
let tempOrders: TempOrder[] = [];
let tempReservations: TempReservation[] = [];
let joinedStartups: Set<number> = new Set(); // Dołączone zespoły (ID)

export const tempRecords = {
  // Bookings (rezerwacje miejsc)
  addBooking(booking: Omit<TempBooking, 'id' | 'createdAt'>) {
    const newBooking: TempBooking = {
      ...booking,
      id: `booking-${Date.now()}`,
      createdAt: Date.now()
    };
    tempBookings.push(newBooking);
    return newBooking;
  },
  
  getBookings(): TempBooking[] {
    return tempBookings;
  },
  
  // Orders (zamówienia)
  addOrder(order: Omit<TempOrder, 'id' | 'createdAt'>) {
    const newOrder: TempOrder = {
      ...order,
      id: `order-${Date.now()}`,
      createdAt: Date.now()
    };
    tempOrders.push(newOrder);
    return newOrder;
  },
  
  getOrders(): TempOrder[] {
    return tempOrders;
  },
  
  // Event Reservations
  addReservation(reservation: Omit<TempReservation, 'id' | 'createdAt'>) {
    const newReservation: TempReservation = {
      ...reservation,
      id: `reservation-${Date.now()}`,
      createdAt: Date.now()
    };
    tempReservations.push(newReservation);
    return newReservation;
  },
  
  getReservations(): TempReservation[] {
    return tempReservations;
  },
  
  // Joined Startups
  addJoinedStartup(startupId: number) {
    joinedStartups.add(startupId);
  },
  
  isJoined(startupId: number): boolean {
    return joinedStartups.has(startupId);
  }
};

