import axios from 'axios';

let loaderHandlers = {
    start: null,
    stop: null,
};

export const setApiLoaderHandlers = (handlers) => {
    loaderHandlers = handlers || { start: null, stop: null };
};

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
});

api.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');

            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }

        if (!config.skipGlobalLoader && loaderHandlers.start) {
            loaderHandlers.start();
        }

        return config;
    },
    (error) => {
        if (!error.config?.skipGlobalLoader && loaderHandlers.stop) {
            loaderHandlers.stop();
        }
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        if (!response.config?.skipGlobalLoader && loaderHandlers.stop) {
            loaderHandlers.stop();
        }
        return response;
    },
    (error) => {
        if (!error.config?.skipGlobalLoader && loaderHandlers.stop) {
            loaderHandlers.stop();
        }
        return Promise.reject(error);
    }
);

export default api;
