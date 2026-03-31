// API client connected to FastAPI backend
const API_BASE = "http://127.0.0.1:8000/api";

function getToken(): string | null {
  return localStorage.getItem("earlydrop_token");
}

export function setToken(token: string) {
  localStorage.setItem("earlydrop_token", token);
}

export function clearToken() {
  localStorage.removeItem("earlydrop_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Erreur réseau" }));
    throw new Error(error.detail || `Erreur ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (data: any) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  resetPassword: (userId: number, newPassword: string) =>
    request("/auth/reset-password", { method: "POST", body: JSON.stringify({ user_id: userId, new_password: newPassword }) }),
  getMe: () => request("/auth/me"),

  // Étudiants
  getEtudiants: () => request<any[]>("/etudiants/"),
  getMeStudent: () => request<any>("/etudiants/me"),
  getEtudiant: (id: number) => request(`/etudiants/${id}`),
  createEtudiant: (data: any) =>
    request("/etudiants/", { method: "POST", body: JSON.stringify(data) }),
  updateEtudiant: (id: number, data: any) =>
    request(`/etudiants/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteEtudiant: (id: number) =>
    request(`/etudiants/${id}`, { method: "DELETE" }),

  // Enseignants
  getEnseignants: () => request<any[]>("/enseignants/"),
  getMeTeacher: () => request("/enseignants/me"),
  getTeacherStudents: () => request("/enseignants/mes-etudiants"),
  createEnseignant: (data: any) => request("/enseignants/", { method: "POST", body: JSON.stringify(data) }),
  deleteEnseignant: (id: number) => request(`/enseignants/${id}`, { method: "DELETE" }),
  saisirDonnees: (data: any) =>
    request("/enseignants/saisie-donnees", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getParentContact: (etudiantId: number) =>
    request(`/enseignants/etudiant/${etudiantId}/parent-contact`),

  // Parents
  getParents: () => request<any[]>("/parents/"),
  getMesEnfants: () => request("/parents/mes-enfants"),
  createParent: (data: any) => request("/parents/", { method: "POST", body: JSON.stringify(data) }),
  updateParent: (id: number, data: any) => request(`/parents/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteParent: (id: number) => request(`/parents/${id}`, { method: "DELETE" }),
  lierParentEnfant: (parentId: number, etudiant_id: number) =>
    request("/parents/lier", {
      method: "POST",
      body: JSON.stringify({ parent_id: parentId, etudiant_id }),
    }),

  // Alertes
  getAlertes: () => request<any[]>("/alertes/"),
  sendAlerte: (data: any) => request("/alertes/", { method: "POST", body: JSON.stringify(data) }),
  markAlerteRead: (id: number) => request(`/alertes/${id}`, { method: "PUT", body: JSON.stringify({ est_lu: true }) }),
  markAlerteTraite: (id: number, traite: boolean) => request(`/alertes/${id}`, { method: "PUT", body: JSON.stringify({ traite }) }),
  updateAlerteRdv: (id: number, dateRdv: string) => request(`/alertes/${id}`, { method: "PUT", body: JSON.stringify({ date_rdv: dateRdv }) }),
  deleteAlerte: (id: number) => request(`/alertes/${id}`, { method: "DELETE" }),

  // Prédictions
  predict: (data: any) =>
    request("/predictions", { method: "POST", body: JSON.stringify(data) }),
  getLatestPrediction: (etudiantId: number) =>
    request(`/predictions/etudiant/${etudiantId}/latest`),
  getPredictionHistory: (etudiantId: number, skip = 0, limit = 10) =>
    request(`/predictions/etudiant/${etudiantId}/historique?skip=${skip}&limit=${limit}`),
};
