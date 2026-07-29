import axios from 'axios';

interface ImportMetaEnv {
  VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

const API = axios.create({
  baseURL: (import.meta as unknown as ImportMeta).env.VITE_API_URL || 'https://wowkart-project.onrender.com',
  withCredentials: true,
});

export default API;