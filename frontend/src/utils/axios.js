import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    withCredentials: true,
});

export function notify(message, type = 'success') {
    if (!message) return;
    window.dispatchEvent(new CustomEvent('eventiq:toast', {
        detail: { message, type },
    }));
}

api.interceptors.response.use((response) => response, (error) => {
    if (error.response?.status === 401) {
        window.dispatchEvent(new Event('eventiq:unauthorized'));
    }
    return Promise.reject(error);
});

export default api;