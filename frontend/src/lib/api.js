import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || '';
export const API_BASE = `${BACKEND_URL}/api`;

export const api = axios.create({
    baseURL: API_BASE,
    withCredentials: true,
});

// Attach JWT token from localStorage if present
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('nl_token');
    if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const setAuthToken = (token) => {
    if (token) localStorage.setItem('nl_token', token);
    else localStorage.removeItem('nl_token');
};

export const getAuthToken = () => localStorage.getItem('nl_token');
