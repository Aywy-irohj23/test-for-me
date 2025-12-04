export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  cardId: string;
}

export function setToken(t: string) { 
  localStorage.setItem("token", t); 
}

export function getToken() { 
  return localStorage.getItem("token"); 
}

export function setUser(user: User) {
  localStorage.setItem("user", JSON.stringify(user));
}

export function getUser(): User | null {
  const userStr = localStorage.getItem("user");
  return userStr ? JSON.parse(userStr) : null;
}

export function authHeaders() { 
  const t = getToken(); 
  return t ? { Authorization: `Bearer ${t}` } : {}; 
}

export function clearToken() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

