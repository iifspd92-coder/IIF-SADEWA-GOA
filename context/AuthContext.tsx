import React, { createContext, useState, useMemo, useCallback, useContext, ReactNode } from 'react';

type UserType = 'admin' | 'user' | null;

interface User {
    type: UserType;
    token?: string;
}

interface AuthContextType {
    user: User | null;
    tokens: string[];
    login: (type: UserType, token?: string) => void;
    logout: () => void;
    addToken: (token: string) => void;
    removeToken: (token: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(() => {
        const storedUser = localStorage.getItem('rpm_user');
        return storedUser ? JSON.parse(storedUser) : null;
    });
    
    const [tokens, setTokens] = useState<string[]>(() => {
        const storedTokens = localStorage.getItem('rpm_tokens');
        return storedTokens ? JSON.parse(storedTokens) : [];
    });

    const login = useCallback((type: UserType, token?: string) => {
        const userData = { type, token };
        setUser(userData);
        localStorage.setItem('rpm_user', JSON.stringify(userData));
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        localStorage.removeItem('rpm_user');
    }, []);
    
    const addToken = useCallback((token: string) => {
        setTokens(prevTokens => {
            const newTokens = [...new Set([...prevTokens, token])];
            localStorage.setItem('rpm_tokens', JSON.stringify(newTokens));
            return newTokens;
        });
    }, []);

    const removeToken = useCallback((tokenToRemove: string) => {
        setTokens(prevTokens => {
            const newTokens = prevTokens.filter(token => token !== tokenToRemove);
            localStorage.setItem('rpm_tokens', JSON.stringify(newTokens));
            return newTokens;
        });
    }, []);

    const value = useMemo(() => ({
        user,
        tokens,
        login,
        logout,
        addToken,
        removeToken,
    }), [user, tokens, login, logout, addToken, removeToken]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
