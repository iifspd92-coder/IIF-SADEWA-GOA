import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const LoginPage: React.FC = () => {
    const { login, tokens: validTokens } = useAuth();
    const [activeTab, setActiveTab] = useState<'admin' | 'user'>('user');
    const [adminUsername, setAdminUsername] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [userToken, setUserToken] = useState('');
    const [error, setError] = useState('');

    const handleAdminLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        // Hardcoded credentials as requested, hidden from UI
        if (adminUsername === 'IIF SADEWA GOA' && adminPassword === '29021996') {
            login('admin');
        } else {
            setError('Username atau password admin salah.');
        }
    };

    const handleUserLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (validTokens.includes(userToken.trim())) {
            login('user', userToken.trim());
        } else {
            setError('Token tidak valid. Silakan hubungi admin.');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-800 p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Generator RPM</h1>
                    <p className="text-xl font-semibold text-blue-600 dark:text-blue-400">IIF SADEWA GOA</p>
                </div>
                
                <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-2">
                    <div className="mb-4 border-b border-gray-200 dark:border-gray-700">
                        <ul className="flex flex-wrap -mb-px text-sm font-medium text-center" role="tablist">
                            <li className="me-2" role="presentation">
                                <button className={`inline-block p-4 border-b-2 rounded-t-lg ${activeTab === 'user' ? 'border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-500' : 'border-transparent hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300'}`}
                                    onClick={() => setActiveTab('user')} type="button" role="tab">Peserta</button>
                            </li>
                            <li className="me-2" role="presentation">
                                <button className={`inline-block p-4 border-b-2 rounded-t-lg ${activeTab === 'admin' ? 'border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-500' : 'border-transparent hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300'}`}
                                    onClick={() => setActiveTab('admin')} type="button" role="tab">Admin</button>
                            </li>
                        </ul>
                    </div>

                    <div className="p-6">
                        {activeTab === 'user' && (
                            <form onSubmit={handleUserLogin} className="space-y-6">
                                <div>
                                    <label htmlFor="token" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Token Peserta</label>
                                    <input type="text" name="token" id="token"
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                                        placeholder="Masukkan token Anda" required value={userToken} onChange={(e) => setUserToken(e.target.value)} />
                                </div>
                                <button type="submit" className="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">Login Peserta</button>
                            </form>
                        )}

                        {activeTab === 'admin' && (
                            <form onSubmit={handleAdminLogin} className="space-y-6">
                                <div>
                                    <label htmlFor="username" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Username</label>
                                    <input type="text" name="username" id="username"
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                                        placeholder="Username admin" required value={adminUsername} onChange={(e) => setAdminUsername(e.target.value)} />
                                </div>
                                <div>
                                    <label htmlFor="password-admin" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Password</label>
                                    <input type="password" name="password-admin" id="password-admin" placeholder="••••••••"
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                                        required value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} />
                                </div>
                                <button type="submit" className="w-full text-white bg-green-600 hover:bg-green-700 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800">Login Admin</button>
                            </form>
                        )}
                        {error && <p className="mt-4 text-sm text-red-600 dark:text-red-500 text-center">{error}</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
