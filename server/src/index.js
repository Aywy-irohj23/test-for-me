import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

// Mock user data
const mockUser = {
  id: "1",
  firstName: "Jan",
  lastName: "Kowalski",
  email: "jan.kowalski@example.com",
  cardId: "KM-0001"
};

// Mock places data
const mockPlaces = [
  {
    id: 1,
    name: "Medioteka MeMo",
    address: "ul. Moniuszki 5",
    isOpenNow: true,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Mediateka_%22MeMo%22%2C_Moniuszki_Street_5%2C_%C5%81%C3%B3d%C5%BA%2C_Poland.jpg/500px-Mediateka_%22MeMo%22%2C_Moniuszki_Street_5%2C_%C5%81%C3%B3d%C5%BA%2C_Poland.jpg",
    hasWifi: true,
    hasFood: true,
    hasPeople: true,
    hasPlug: true,
    mapUrl: "https://maps.google.com/?q=ul.+Moniuszki+5"
  },
  {
    id: 2,
    name: "Biblioteka Miejska",
    address: "ul. Słowackiego 12",
    isOpenNow: true,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Wojewodzka_i_Miejska_Biblioteka_Publiczna_im._Pilsudskiego_Lodz.jpg/2560px-Wojewodzka_i_Miejska_Biblioteka_Publiczna_im._Pilsudskiego_Lodz.jpg",
    hasWifi: true,
    hasFood: false,
    hasPeople: true,
    hasPlug: true,
    mapUrl: "https://maps.google.com/?q=ul.+Słowackiego+12"
  },
  {
    id: 3,
    name: "Biblioteka Wolność",
    address: "pl. Wolności 4",
    isOpenNow: false,
    imageUrl: "https://uml.lodz.pl/files/public/_processed_/f/d/csm_biblioteka-wolnosc-juz-otwarta-wydarzenia-plac-wolnosci__7__cd131fdf37.jpg",
    hasWifi: true,
    hasFood: true,
    hasPeople: false,
    hasPlug: true,
    mapUrl: "https://maps.google.com/?q=pl.+Wolności+1"
  },
  {
    id: 4,
    name: "Biblioteka UŁ",
    address: "Jana Matejki 32",
    isOpenNow: true,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/0/05/BU%C5%81.jpg",
    hasWifi: true,
    hasFood: true,
    hasPeople: true,
    hasPlug: true,
    mapUrl: "https://maps.google.com/?q=ul.+Długa+8"
  },
  {
    id: 5,
    name: "Work Café",
    address: "ul. Ogrodowa 8",
    isOpenNow: false,
    imageUrl: "https://www.santander.pl/_fileserver/time20240308102502/item/webp/1518647",
    hasWifi: true,
    hasFood: false,
    hasPeople: true,
    hasPlug: true,
    mapUrl: "https://maps.google.com/?q=ul.+Parkowa+15"
  }
];

// Simple token storage (in-memory)
const sessions = new Map();

// POST /auth/login-karta
app.post("/auth/login-karta", (req, res) => {
  // Simulate OAuth login - always succeeds in mock
  const token = `mock-jwt-token-${Date.now()}`;
  sessions.set(token, mockUser.id);
  
  res.json({
    token,
    user: mockUser
  });
});

// GET /me
app.get("/me", (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  res.json({ user: mockUser });
});

// GET /places
app.get("/places", (req, res) => {
  res.json(mockPlaces);
});

// GET /places/:id
app.get("/places/:id", (req, res) => {
  const place = mockPlaces.find(p => p.id === parseInt(req.params.id));
  if (!place) {
    return res.status(404).json({ error: "Place not found" });
  }
  
  // Extended details
  const details = {
    ...place,
    description: "Nowoczesna przestrzeń do pracy i nauki. Idealne miejsce dla studentów, freelancerów i osób pracujących zdalnie. Ciche, przestronne pomieszczenia z dostępem do szybkiego internetu.",
    images: [
      place.imageUrl,
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&h=600&fit=crop"
    ],
    hours: "Pon-Pt: 8:00-20:00, Sob: 9:00-18:00, Nie: 10:00-16:00",
    capacity: 50,
    amenities: {
      wifi: place.hasWifi,
      food: place.hasFood,
      people: place.hasPeople,
      plug: place.hasPlug,
      parking: true,
      accessibility: true
    },
    reviews: [
      { author: "Anna K.", rating: 5, comment: "Świetne miejsce do pracy!" },
      { author: "Piotr M.", rating: 4, comment: "Cicho i przytulnie." }
    ]
  };
  
  res.json(details);
});

// POST /places/:id/book
app.post("/places/:id/book", (req, res) => {
  const place = mockPlaces.find(p => p.id === parseInt(req.params.id));
  if (!place) {
    return res.status(404).json({ error: "Place not found" });
  }
  
  const { date, time, duration } = req.body;
  const bookingId = `BOOK-${Date.now()}`;
  
  res.json({
    success: true,
    bookingId,
    place: place.name,
    date,
    time,
    duration,
    message: "Rezerwacja potwierdzona!"
  });
});

// Mock food data
const mockFood = [
  {
    id: 1,
    name: "Bar Mleczny Łodziak",
    address: "Piotrkowska 106",
    cuisine: "Kawa, ciasta",
    priceRange: "Tanie jedzenie",
    rating: 4.5,
    isOpenNow: true,
    imageUrl: "https://jemywlodzi.pl/wp-content/uploads/2023/03/Bar-mleczny-Lodziak-1.jpg",
    mapUrl: "https://maps.google.com/?q=ul.+Główna+10"
  },
  {
    id: 2,
    name: "Bar Mleczny na Rojnej",
    address: "Rojna 52B",
    cuisine: "Polska, europejska",
    priceRange: "Tanie jedzenie",
    rating: 4.8,
    isOpenNow: true,
    imageUrl: "https://gdziejemy.pl/storage/restaurants/bar-na-rojnej-lodz-baluty/bar-na-rojnej-lodz-baluty.webp",
    mapUrl: "https://maps.google.com/?q=pl.+Ratuszowy+5"
  },
  {
    id: 3,
    name: "Pizzeria Bella",
    address: "ul. Włoska 3",
    cuisine: "Włoska, pizza",
    priceRange: "$$",
    rating: 4.3,
    isOpenNow: true,
    imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop",
    mapUrl: "https://maps.google.com/?q=ul.+Włoska+3"
  },
  {
    id: 4,
    name: "Bar Szybki",
    address: "ul. Szybka 15",
    cuisine: "Fast food, polska",
    priceRange: "$",
    rating: 4.0,
    isOpenNow: false,
    imageUrl: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&h=300&fit=crop",
    mapUrl: "https://maps.google.com/?q=ul.+Szybka+15"
  },
  {
    id: 5,
    name: "Bufet na WZ UŁ",
    address: "Matejki 22/26",
    cuisine: "sd",
    priceRange: "Tanie jedzenie",
    rating: 4.6,
    isOpenNow: true,
    imageUrl: "https://www.wz.uni.lodz.pl/fileadmin/_processed_/d/3/csm_Bufet_c0b12febf0.jpg",
    mapUrl: "https://maps.google.com/?q=ul.+Ekologiczna+7"
  }
];

// GET /food
app.get("/food", (req, res) => {
  res.json(mockFood);
});

// GET /food/:id
app.get("/food/:id", (req, res) => {
  const food = mockFood.find(f => f.id === parseInt(req.params.id));
  if (!food) {
    return res.status(404).json({ error: "Food place not found" });
  }
  
  // Extended details with menu
  const details = {
    ...food,
    description: "Autentyczna kuchnia przygotowana z lokalnych składników. Przyjazna atmosfera i doskonała obsługa.",
    images: [
      food.imageUrl,
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&h=600&fit=crop"
    ],
    hours: "Pon-Nie: 10:00-22:00",
    phone: "+48 123 456 789",
    menu: [
      { id: 1, name: "Kawa espresso", price: 8, category: "Napoje" },
      { id: 2, name: "Cappuccino", price: 12, category: "Napoje" },
      { id: 3, name: "Kanapka klasyczna", price: 18, category: "Jedzenie" },
      { id: 4, name: "Sałatka świeża", price: 22, category: "Jedzenie" },
      { id: 5, name: "Ciasto dnia", price: 15, category: "Desery" }
    ],
    reviews: [
      { author: "Maria L.", rating: 5, comment: "Najlepsza kawa w mieście!" },
      { author: "Tomasz W.", rating: 4, comment: "Świetne jedzenie, polecam." }
    ]
  };
  
  res.json(details);
});

// POST /food/:id/order
app.post("/food/:id/order", (req, res) => {
  const food = mockFood.find(f => f.id === parseInt(req.params.id));
  if (!food) {
    return res.status(404).json({ error: "Food place not found" });
  }
  
  const { items, total } = req.body;
  const orderId = `ORDER-${Date.now()}`;
  
  res.json({
    success: true,
    orderId,
    restaurant: food.name,
    items,
    total,
    estimatedTime: "25-30 minut",
    message: "Zamówienie przyjęte!"
  });
});

// Mock calendar events
const mockEvents = [
  {
    id: 1,
    title: "Koncert w Centrum Kultury",
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    time: "18:00",
    location: "Centrum Kultury, pl. Wolności 1",
    type: "Kultura"
  },
  {
    id: 2,
    title: "Warsztaty kulinarne",
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    time: "16:00",
    location: "Kawiarnia Centralna, ul. Główna 10",
    type: "Warsztat"
  },
  {
    id: 3,
    title: "Spotkanie mieszkańców",
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    time: "17:30",
    location: "Biblioteka Miejska, ul. Słowackiego 12",
    type: "Spotkanie"
  },
  {
    id: 4,
    title: "Targi lokalne",
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    time: "10:00",
    location: "Park Miejski, ul. Parkowa 15",
    type: "Wydarzenie"
  }
];

// GET /events
app.get("/events", (req, res) => {
  res.json(mockEvents);
});

// GET /events/:id
app.get("/events/:id", (req, res) => {
  const event = mockEvents.find(e => e.id === parseInt(req.params.id));
  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }
  
  // Extended details
  const details = {
    ...event,
    description: "Niezwykłe wydarzenie kulturalne dla całej społeczności. Zapraszamy wszystkich mieszkańców do udziału w tym wyjątkowym spotkaniu.",
    images: [
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=600&fit=crop"
    ],
    organizer: "Centrum Kultury",
    contact: "kultura@miasto.pl",
    maxParticipants: 100,
    currentParticipants: 45,
    price: event.type === "Kultura" ? "Bezpłatne" : "20 PLN",
    requirements: "Brak wymagań wstępnych"
  };
  
  res.json(details);
});

// POST /events/:id/reserve
app.post("/events/:id/reserve", (req, res) => {
  const event = mockEvents.find(e => e.id === parseInt(req.params.id));
  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }
  
  const { participants = 1 } = req.body;
  const reservationId = `RES-${Date.now()}`;
  
  res.json({
    success: true,
    reservationId,
    event: event.title,
    date: event.date,
    time: event.time,
    participants,
    message: "Rezerwacja potwierdzona!"
  });
});

// POST /events/create - Create user event
app.post("/events/create", (req, res) => {
  const { title, date, time, location, type, description } = req.body;
  
  if (!title || !date || !time) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  
  const newEvent = {
    id: mockEvents.length + 1,
    title,
    date,
    time,
    location: location || "Do ustalenia",
    type: type || "Wydarzenie",
    description: description || ""
  };
  
  mockEvents.push(newEvent);
  
  res.json({
    success: true,
    event: newEvent,
    message: "Wydarzenie utworzone!"
  });
});

// Mock startups/connections data
const mockStartups = [
  {
    id: 1,
    title: "EcoTech Startup",
    type: "startup",
    description: "Szukamy programistów do projektu związanego z ekologią i technologią. Tworzymy platformę do monitorowania jakości powietrza w miastach.",
    skills: ["React", "Node.js", "UI/UX"],
    members: 3,
    maxMembers: 5,
    contact: "ecotech@example.com",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop"
    ],
    location: "Warszawa",
    duration: "6 miesięcy",
    compensation: "Udział w zyskach"
  },
  {
    id: 2,
    title: "Hackathon 2024 - Zespół",
    type: "hackaton",
    description: "Tworzymy zespół na nadchodzący hackathon. Szukamy backend developera z doświadczeniem w API i bazach danych.",
    skills: ["Python", "API", "Database"],
    members: 4,
    maxMembers: 6,
    contact: "hack2024@example.com",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=600&fit=crop"
    ],
    location: "Online",
    duration: "48 godzin",
    compensation: "Nagrody"
  },
  {
    id: 3,
    title: "Projekt mobilny - Zespół",
    type: "zespół",
    description: "Rozwijamy aplikację mobilną do zarządzania czasem. Potrzebujemy iOS developera z doświadczeniem w Swift.",
    skills: ["Swift", "iOS", "Mobile"],
    members: 2,
    maxMembers: 4,
    contact: "mobile@example.com",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&h=600&fit=crop"
    ],
    location: "Kraków",
    duration: "3 miesiące",
    compensation: "Staż"
  },
  {
    id: 4,
    title: "AI Research Project",
    type: "startup",
    description: "Projekt badawczy z zakresu AI. Szukamy data scientistów do pracy nad algorytmami uczenia maszynowego.",
    skills: ["Python", "Machine Learning", "TensorFlow"],
    members: 5,
    maxMembers: 8,
    contact: "ai@example.com",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=600&fit=crop"
    ],
    location: "Wrocław",
    duration: "12 miesięcy",
    compensation: "Grant badawczy"
  },
  {
    id: 5,
    title: "Hackathon - FinTech Challenge",
    type: "hackaton",
    description: "Zespół do hackathonu FinTech. Potrzebujemy frontend i backend developerów z doświadczeniem w blockchain.",
    skills: ["React", "Node.js", "Blockchain"],
    members: 3,
    maxMembers: 5,
    contact: "fintech@example.com",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1639322537504-6427a16b0a0b?w=800&h=600&fit=crop"
    ],
    location: "Gdańsk",
    duration: "36 godzin",
    compensation: "10,000 PLN"
  },
  {
    id: 6,
    title: "Wolontariat - Pomoc Seniorom",
    type: "wolontariat",
    description: "Szukamy wolontariuszy do pomocy seniorom w nauce obsługi komputerów i smartfonów. Wymagana cierpliwość i chęć pomocy.",
    skills: ["Komunikacja", "Cierpliwość", "Podstawy IT"],
    members: 8,
    maxMembers: 15,
    contact: "seniorzy@example.com",
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop"
    ],
    location: "Warszawa",
    duration: "Ongoing",
    compensation: "Wolontariat"
  },
  {
    id: 7,
    title: "Wolontariat - Ochrona Środowiska",
    type: "wolontariat",
    description: "Organizujemy akcje sprzątania lasów i edukacji ekologicznej. Szukamy osób zaangażowanych w ochronę środowiska.",
    skills: ["Edukacja", "Organizacja", "Środowisko"],
    members: 12,
    maxMembers: 20,
    contact: "eko@example.com",
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&h=600&fit=crop"
    ],
    location: "Różne lokalizacje",
    duration: "Regularne akcje",
    compensation: "Wolontariat"
  },
  {
    id: 8,
    title: "Web3 Startup",
    type: "startup",
    description: "Budujemy platformę DeFi. Szukamy blockchain developerów z doświadczeniem w Solidity i Web3.",
    skills: ["Solidity", "Web3", "Ethereum"],
    members: 4,
    maxMembers: 7,
    contact: "web3@example.com",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1639322537504-6427a16b0a0b?w=800&h=600&fit=crop"
    ],
    location: "Warszawa",
    duration: "9 miesięcy",
    compensation: "Equity + Salary"
  },
  {
    id: 9,
    title: "Hackathon - HealthTech",
    type: "hackaton",
    description: "Zespół do hackathonu HealthTech. Potrzebujemy full-stack developerów do aplikacji medycznej.",
    skills: ["React", "Node.js", "Healthcare"],
    members: 2,
    maxMembers: 4,
    contact: "health@example.com",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop"
    ],
    location: "Online",
    duration: "24 godziny",
    compensation: "5,000 PLN"
  },
  {
    id: 10,
    title: "GameDev Zespół",
    type: "zespół",
    description: "Tworzymy indie grę mobilną. Szukamy game designerów i Unity developerów.",
    skills: ["Unity", "C#", "Game Design"],
    members: 3,
    maxMembers: 5,
    contact: "gamedev@example.com",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1511512578047-dfb36782c1c8?w=800&h=600&fit=crop"
    ],
    location: "Kraków",
    duration: "6 miesięcy",
    compensation: "Revenue share"
  },
  {
    id: 11,
    title: "Wolontariat - Pomoc Dzieciom",
    type: "wolontariat",
    description: "Organizujemy zajęcia edukacyjne dla dzieci z rodzin potrzebujących. Szukamy wolontariuszy z pasją do nauczania.",
    skills: ["Edukacja", "Praca z dziećmi", "Kreatywność"],
    members: 15,
    maxMembers: 25,
    contact: "dzieci@example.com",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&h=600&fit=crop"
    ],
    location: "Warszawa",
    duration: "Regularne zajęcia",
    compensation: "Wolontariat"
  },
  {
    id: 12,
    title: "Cybersecurity Startup",
    type: "startup",
    description: "Rozwijamy narzędzia do cyberbezpieczeństwa. Szukamy security engineerów i pentesterów.",
    skills: ["Cybersecurity", "Python", "Penetration Testing"],
    members: 6,
    maxMembers: 10,
    contact: "cyber@example.com",
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&h=600&fit=crop"
    ],
    location: "Gdańsk",
    duration: "12 miesięcy",
    compensation: "Salary + Options"
  },
  {
    id: 13,
    title: "Wolontariat - Zwierzęta",
    type: "wolontariat",
    description: "Pomagamy w schronisku dla zwierząt. Szukamy osób do opieki nad zwierzętami i organizacji adopcji.",
    skills: ["Opieka nad zwierzętami", "Organizacja", "Empatia"],
    members: 20,
    maxMembers: 30,
    contact: "zwierzeta@example.com",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=800&h=600&fit=crop"
    ],
    location: "Wrocław",
    duration: "Regularne dyżury",
    compensation: "Wolontariat"
  },
  {
    id: 14,
    title: "Hackathon - EdTech",
    type: "hackaton",
    description: "Zespół do hackathonu edukacyjnego. Tworzymy platformę do nauki online.",
    skills: ["Vue.js", "Firebase", "Education"],
    members: 3,
    maxMembers: 5,
    contact: "edtech@example.com",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=600&fit=crop"
    ],
    location: "Online",
    duration: "48 godzin",
    compensation: "7,500 PLN"
  },
  {
    id: 15,
    title: "IoT Zespół",
    type: "zespół",
    description: "Projekt IoT dla smart home. Szukamy embedded developerów i hardware engineerów.",
    skills: ["Arduino", "Raspberry Pi", "IoT"],
    members: 4,
    maxMembers: 6,
    contact: "iot@example.com",
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=600&fit=crop"
    ],
    location: "Poznań",
    duration: "4 miesiące",
    compensation: "Staż + Grant"
  }
];

// GET /startups
app.get("/startups", (req, res) => {
  const { type } = req.query;
  let filtered = mockStartups;
  
  if (type && type !== "wszystkie") {
    filtered = mockStartups.filter(s => s.type === type);
  }
  
  res.json(filtered);
});

// GET /startups/:id
app.get("/startups/:id", (req, res) => {
  const startup = mockStartups.find(s => s.id === parseInt(req.params.id));
  if (!startup) {
    return res.status(404).json({ error: "Startup not found" });
  }
  
  res.json(startup);
});

// POST /startups/create
app.post("/startups/create", (req, res) => {
  const { title, type, description, skills, maxMembers, contact } = req.body;
  
  if (!title || !type || !description) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  
  const newStartup = {
    id: mockStartups.length + 1,
    title,
    type,
    description,
    skills: skills || [],
    members: 1,
    maxMembers: maxMembers || 5,
    contact: contact || "",
    createdAt: new Date().toISOString()
  };
  
  mockStartups.push(newStartup);
  
  res.json({
    success: true,
    startup: newStartup,
    message: "Ogłoszenie utworzone!"
  });
});

// POST /startups/:id/join
app.post("/startups/:id/join", (req, res) => {
  const startup = mockStartups.find(s => s.id === parseInt(req.params.id));
  if (!startup) {
    return res.status(404).json({ error: "Startup not found" });
  }
  
  if (startup.members >= startup.maxMembers) {
    return res.status(400).json({ error: "Brak dostępnych miejsc" });
  }
  
  startup.members += 1;
  
  res.json({
    success: true,
    message: "Dołączyłeś do zespołu!",
    startup
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`[server] Mock API listening on http://localhost:${PORT}`);
});
