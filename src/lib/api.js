import axios from "axios";

export const api = axios.create({
  baseURL: "https://ox-backend-still-editing.onrender.com",
});