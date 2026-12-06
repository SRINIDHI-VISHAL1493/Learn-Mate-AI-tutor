import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

export const checkHealth = () => API.get("/");

export const createStudent = (data) => API.post("/student", data);

export const askTutor = (data) => API.post("/tutor", data);

export const evaluateAnswer = (data) => API.post("/evaluate", data);

export const generateQuestion = (data) => API.post("/question", data);

export const getProgress = (id) => API.get(`/progress/${id}`);
