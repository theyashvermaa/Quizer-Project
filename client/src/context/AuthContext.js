
'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import api from '@/lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    // Store logged-in user
    const [user, setUser] = useState(null);

    // Track authentication loading state
    const [loading, setLoading] = useState(true);

    // Check existing login when app loads
    useEffect(() => {

        const checkAuth = async () => {

            const token = localStorage.getItem('token');

            // No token means user is not logged in
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                // Verify token by fetching current user
                const res = await api.get('/auth/me');

                setUser(res.data.user);

            } catch (error) {
                // Invalid or expired token
                localStorage.removeItem('token');
                setUser(null);

            } finally {
                // Authentication check is complete
                setLoading(false);
            }
        };

        checkAuth();

    }, []);

    // Login existing user
    const login = async (email, password) => {

        const res = await api.post('/auth/login', {
            email,
            password
        });

        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);

        return res.data.user;
    };

    // Register new user
    const register = async (name, email, password, role = 'student') => {

        const res = await api.post('/auth/register', {
            name,
            email,
            password,
            role
        });

        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);

        return res.data.user;
    };

    // Logout current user
    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    // Update cached user after editing profile
    const updateUser = (updatedUser) => {
        setUser(updatedUser);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                updateUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook to access authentication context
export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider');
    }

    return context;
};
