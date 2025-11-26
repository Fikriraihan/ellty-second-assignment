const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5555/api";
let authToken: string | null = localStorage.getItem("token");

export const api = {
  setToken: (token: string) => {
    authToken = token;
    localStorage.setItem("token", token);
  },

  clearToken: () => {
    authToken = null;
    localStorage.removeItem("token");
  },

  login: async (username: string, password: string) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (data.token) api.setToken(data.token);
    return data;
  },

  register: async (username: string, password: string) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (data.token) api.setToken(data.token);
    return data;
  },

  getTrees: async () => {
    const res = await fetch(`${API_URL}/trees`);
    return res.json();
  },

  createTree: async (startingNumber: number) => {
    const res = await fetch(`${API_URL}/trees`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ startingNumber }),
    });
    return res.json();
  },

  addOperation: async (
    treeId: string,
    parentId: string | null,
    type: string,
    rightOperand: number
  ) => {
    const res = await fetch(`${API_URL}/trees/${treeId}/operations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ parentId, type, rightOperand }),
    });
    return res.json();
  },
};
