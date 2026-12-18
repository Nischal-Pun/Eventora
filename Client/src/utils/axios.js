import axios from 'axios';

const api = axios.create({
    baseURL: 'HTTP://LOCALHOST:5000/API',
    headers: {
        "Content-Type": 'application/json',
    }, 
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if(token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;