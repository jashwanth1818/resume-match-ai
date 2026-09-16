import axios from "axios";

const API_BASE_URL =
    "http://127.0.0.1:8000/api/matcher/";

const REFRESH_URL =
    "http://127.0.0.1:8000/api/token/refresh/";

const API = axios.create({
    baseURL: API_BASE_URL,
});


// ========================================
// ATTACH ACCESS TOKEN
// ========================================

API.interceptors.request.use(
    (config) => {
        const token =
            localStorage.getItem("access_token");

        if (token) {
            config.headers = config.headers || {};

            config.headers.Authorization =
                `Bearer ${token}`;
        }

        return config;
    },

    (error) => {
        return Promise.reject(error);
    }
);


// ========================================
// REFRESH ACCESS TOKEN
// ========================================

API.interceptors.response.use(
    (response) => {
        return response;
    },

    async (error) => {

        const originalRequest = error.config;

        // No request information
        if (!originalRequest) {
            return Promise.reject(error);
        }

        // Only handle 401 once
        if (
            error.response?.status !== 401 ||
            originalRequest._retry
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        const refreshToken =
            localStorage.getItem("refresh_token");

        // No refresh token → login
        if (!refreshToken) {

            localStorage.removeItem(
                "access_token"
            );

            localStorage.removeItem(
                "refresh_token"
            );

            localStorage.removeItem(
                "remember_me"
            );

            window.location.href = "/login";

            return Promise.reject(error);
        }

        try {

            const response = await axios.post(
                REFRESH_URL,
                {
                    refresh: refreshToken,
                }
            );

            const newAccessToken =
                response.data.access;

            // Store new access token
            localStorage.setItem(
                "access_token",
                newAccessToken
            );

            // Update original request
            originalRequest.headers =
                originalRequest.headers || {};

            originalRequest.headers.Authorization =
                `Bearer ${newAccessToken}`;

            // Retry original request
            return API(originalRequest);

        } catch (refreshError) {

            // Refresh token is invalid/expired
            localStorage.removeItem(
                "access_token"
            );

            localStorage.removeItem(
                "refresh_token"
            );

            localStorage.removeItem(
                "remember_me"
            );

            localStorage.removeItem(
                "user"
            );

            window.location.href = "/login";

            return Promise.reject(
                refreshError
            );
        }
    }
);

export default API;