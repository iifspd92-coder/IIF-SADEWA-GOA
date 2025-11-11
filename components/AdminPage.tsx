import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import MainLayout from '../layouts/MainLayout';

const AdminPage: React.FC = () => {
    const { tokens, addToken, removeToken } = useAuth();
    const [copiedToken, setCopiedToken] = useState<string | null>(null);

    const generateToken = () => {
        const newToken = Math.random().toString(36).substring(2, 10).toUpperCase();
        addToken(newToken);
    };

    const copyToClipboard = (token: string) => {
        navigator.clipboard.writeText(token);
        setCopiedToken(token);
        setTimeout(() => setCopiedToken(null), 2000);
    };

    return (
        <MainLayout title="Admin Dashboard">
            <div className="max-w-4xl mx-auto py-8 px-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Manajemen Token Peserta</h2>
                        <button onClick={generateToken}
                            className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            Buat Token Baru
                        </button>
                    </div>
                    
                    {tokens.length === 0 ? (
                        <div className="text-center py-10">
                             <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H5v-2H3v-2H1v-4a6 6 0 017.743-5.743z" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">Belum ada token</h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Klik tombol di atas untuk membuat token baru.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Token</th>
                                        <th scope="col" className="px-6 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tokens.map((token, index) => (
                                        <tr key={index} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                            <td className="px-6 py-4 font-mono font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                                {token}
                                            </td>
                                            <td className="px-6 py-4 text-right space-x-2">
                                                <button onClick={() => copyToClipboard(token)} className="font-medium text-blue-600 dark:text-blue-500 hover:underline">
                                                    {copiedToken === token ? 'Tersalin!' : 'Salin'}
                                                </button>
                                                <button onClick={() => removeToken(token)} className="font-medium text-red-600 dark:text-red-500 hover:underline">
                                                    Hapus
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </MainLayout>
    );
};

export default AdminPage;
