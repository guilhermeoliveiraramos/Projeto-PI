import axios from 'axios';

const api = axios.create({
  baseURL: 'https://projeto-pi-y09j.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
