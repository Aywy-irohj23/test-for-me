const API_BASE = 'http://localhost:4000';

export type Startup = {
  id: number;
  title: string;
  type: string;
  description: string;
  skills: string[];
  members: number;
  maxMembers: number;
  contact: string;
  createdAt: string;
  images?: string[];
  location?: string;
  duration?: string;
  compensation?: string;
};

export async function getStartups(type?: string): Promise<Startup[]> {
  const url = type && type !== 'wszystkie' 
    ? `${API_BASE}/startups?type=${type}`
    : `${API_BASE}/startups`;
    
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Failed to fetch startups');
  }

  return response.json();
}

export async function createStartup(startup: {
  title: string;
  type: string;
  description: string;
  skills?: string[];
  maxMembers?: number;
  contact?: string;
}) {
  const response = await fetch(`${API_BASE}/startups/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(startup),
  });

  if (!response.ok) {
    throw new Error('Failed to create startup');
  }

  return response.json();
}

export async function getStartupDetails(id: number): Promise<Startup> {
  const response = await fetch(`${API_BASE}/startups/${id}`);

  if (!response.ok) {
    throw new Error('Failed to fetch startup details');
  }

  return response.json();
}

export async function joinStartup(id: number) {
  const response = await fetch(`${API_BASE}/startups/${id}/join`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to join startup');
  }

  return response.json();
}

