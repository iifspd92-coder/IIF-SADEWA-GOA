import React, { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';

const MainLayout: React.FC<{ children: ReactNode, title: string }> = ({ children, title }) => {
    const { logout } = useAuth();

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
            <nav className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div>
                           <h1 className="text-xl font-bold text-gray-800 dark:text-white">Generator RPM</h1>
                           <span className="text-sm text-blue-600 dark:text-blue-400 font-semibold">{title}</span>
                        </div>
                        <button onClick={logout}
                            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                            Logout
                        </button>
                    </div>
                </div>
            </nav>
            <main>
                {children}
            </main>
        </div>
    );
};

export default MainLayout;
