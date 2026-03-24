import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api/villagevoice';

const api = axios.create({
    baseURL: API_BASE_URL,
});

api.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const userData = localStorage.getItem('userData');
            if (userData) {
                const data = JSON.parse(userData);
                const token = data.token || data.data?.token;
                if (token) {
                    config.headers.set('Authorization', `Bearer ${token}`);
                }
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
