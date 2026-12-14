import { createContext, useContext } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (ctx) return ctx;

    const token = typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '';
    let user = null;
    if (typeof window !== 'undefined') {
        try {
            const raw = localStorage.getItem('userInfo');
            user = raw ? JSON.parse(raw) : null;
        } catch {
            user = null;
        }
    }

    return {
        token,
        user,
        isAuthenticated: Boolean(token),
        login: null,
        signup: null,
        logout: () => {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token');
                localStorage.removeItem('userInfo');
            }
        }
    };
};

export default AuthContext;
