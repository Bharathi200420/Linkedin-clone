import axios from "axios";

// Physical device over USB: run "adb reverse tcp:5000 tcp:5000" once per session.
export const API_HOST = "http://localhost:5000";
const BASE_URL = `${API_HOST}/api`;

const client = axios.create({ baseURL: BASE_URL, timeout: 15000 });

export function setAuthToken(token) {
  if (token) client.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  else delete client.defaults.headers.common["Authorization"];
}

export default client;
