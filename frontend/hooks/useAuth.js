"use client";

import { useState, useEffect, createContext, useContext } from "react";
import { auth, clearTokens } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({children}) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      auth.me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
    }, []);

    const login = async(email, password) => {
        await auth.login({email, password});
        const me = await auth.me();
        setUser(me);
        return me;
    }

    const logout = () => {
        clearTokens();
        setUser(null);
        window.location.href = "/";
    }

    const register = async(data) => {
        await auth.register(data);
        return login(data.email, data.password);
    };

    return (
        <AuthContext.Provider value={{user, loading, login, logout, register }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside AuthProvider");
    return context;
}