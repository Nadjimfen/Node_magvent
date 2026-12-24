const configuredApiUrl =
  import.meta.env.VITE_API_URL ||
  import.meta.env.REACT_APP_API_URL ||
  'http://localhost:5000';

export const API_BASE_URL = configuredApiUrl.replace(/\/$/, '');
export const API_URL = `${API_BASE_URL}/api`;
export const UPLOADS_URL = `${API_BASE_URL}/uploads`;

export const getApiUrl = (path) =>
  `${API_URL}/${String(path).replace(/^\/+/, '')}`;
