import axios from 'axios';

const api = axios.create({
  baseURL: 'https://i1t8o67d00.execute-api.us-east-1.amazonaws.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
