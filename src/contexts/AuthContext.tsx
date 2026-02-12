import React, { createContext, useContext, ReactNode } from 'react';
import { useZaloUser } from '@/hooks/useZaloUser';

/**
 * Auth Context
 * Provides authentication state throughout the app
 */

interface User {
    id: string;
    name: string;
    avatar?: string;
    followedOA?: boolean;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    error: string | null;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const { zaloUser: user, loading, error } = useZaloUser();

    const value: AuthContextType = {
        user,
        loading,
        error,
        isAuthenticated: !!user && user.id !== 'guest',
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

/**
 * Hook to use Auth Context
 */
export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;
