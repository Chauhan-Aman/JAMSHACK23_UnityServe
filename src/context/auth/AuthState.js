import React, { useCallback, useState } from 'react';
import AuthContext from './AuthContext';

const getInitialToken = () => localStorage.getItem('token') || '';

const getInitialUser = () => {
    try {
        const raw = localStorage.getItem('userInfo');
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

const AuthState = (props) => {
    const host = process.env.REACT_APP_API_URL || 'http://localhost:8000';
    const [token, setToken] = useState(getInitialToken);
    const [user, setUser] = useState(getInitialUser);

    const persistSession = useCallback((nextToken, nextUser) => {
        if (nextToken) {
            localStorage.setItem('token', nextToken);
        } else {
            localStorage.removeItem('token');
        }
        if (nextUser) {
            localStorage.setItem('userInfo', JSON.stringify(nextUser));
        } else {
            localStorage.removeItem('userInfo');
        }
        setToken(nextToken || '');
        setUser(nextUser || null);
    }, []);

    const login = useCallback(async (email, password) => {
        try {
            const response = await fetch(`${host}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const json = await response.json();
            if (response.ok && json.success) {
                persistSession(json.authtoken, json.user);
                return { success: true, user: json.user };
            }
            return {
                success: false,
                error: json.error || json.errors?.[0]?.msg || 'Invalid Credentials'
            };
        } catch {
            return { success: false, error: 'Unable to connect to server' };
        }
    }, [host, persistSession]);

    const signup = useCallback(async ({ name, college, email, password }) => {
        try {
            const response = await fetch(`${host}/api/auth/createuser`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, college, email, password })
            });
            const json = await response.json();
            if (response.ok && json.success) {
                persistSession(json.authtoken, json.user);
                return { success: true, user: json.user };
            }
            return {
                success: false,
                error: json.error || json.errors?.[0]?.msg || 'Invalid Credentials'
            };
        } catch {
            return { success: false, error: 'Unable to connect to server' };
        }
    }, [host, persistSession]);

    const logout = useCallback(() => {
        persistSession('', null);
    }, [persistSession]);

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                isAuthenticated: Boolean(token),
                login,
                signup,
                logout
            }}
        >
            {props.children}
        </AuthContext.Provider>
    );
};

export default AuthState;

