import axios from "axios";

const api = axios.create({
  baseURL: "https://phongtrosv.click/api", // Đặt baseURL chung
});

export default api;