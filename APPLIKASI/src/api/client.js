import axios from 'axios';

const client = axios.create({
    baseURL: 'http://127.0.0.1:3000/api', // Use 127.0.0.1 to avoid localhost resolution issues
});

// Add a request interceptor to include the token in headers
client.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default client;
