import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './components/LoginPage';
import AdminPage from './components/AdminPage';
import GeneratorPage from './components/GeneratorPage';

const AppContent: React.FC = () => {
    const { user } = useAuth();

    if (!user) {
        return <LoginPage />;
    }

    switch (user.type) {
        case 'admin':
            return <AdminPage />;
        case 'user':
            return <GeneratorPage />;
        default:
            return <LoginPage />;
    }
};

const App: React.FC = () => {
    return (
        <AuthProvider>
            <div className="min-h-screen text-gray-900 dark:text-gray-100">
                <AppContent />
            </div>
        </AuthProvider>
    );
};

export default App;
