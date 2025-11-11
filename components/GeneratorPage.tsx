import React, { useState, useMemo } from 'react';
import { FormData, RPMData } from '../types';
import { generateRPM } from '../services/geminiService';
import RPMOutput from './RPMOutput';
import MainLayout from '../layouts/MainLayout';

const GeneratorPage: React.FC = () => {
    const initialFormData: FormData = {
        schoolName: '', teacherName: '', teacherNip: '', principalName: '',
        principalNip: '', level: 'SD', grade: '1', subject: '',
        learningOutcomes: '', learningObjectives: '', subjectMatter: '',
        meetings: 1, duration: '2 x 35 menit',
        pedagogicalPractices: [{ meeting: 1, practice: 'Inkuiri-Discovery' }],
        graduateDimensions: []
    };

    const [formData, setFormData] = useState<FormData>(initialFormData);
    const [rpmData, setRpmData] = useState<RPMData | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

    const displayNotification = (message: string, type: 'success' | 'info' | 'error') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const handleSave = () => {
        if (rpmData && formData) {
            try {
                localStorage.setItem('savedRPM', JSON.stringify({ formData, rpmData }));
                displayNotification('Sesi RPM berhasil disimpan di browser.', 'success');
            } catch (err) {
                console.error("Failed to save session:", err);
                displayNotification('Gagal menyimpan sesi.', 'error');
            }
        }
    };

    const handleLoad = () => {
        try {
            const savedDataString = localStorage.getItem('savedRPM');
            if (savedDataString) {
                const savedData = JSON.parse(savedDataString);
                if (savedData.formData && savedData.rpmData) {
                    setFormData(savedData.formData);
                    setRpmData(savedData.rpmData);
                    displayNotification('Sesi RPM berhasil dimuat.', 'success');
                } else {
                    displayNotification('Data tersimpan tidak valid.', 'error');
                }
            } else {
                displayNotification('Tidak ada sesi RPM yang tersimpan.', 'info');
            }
        } catch (err) {
            console.error("Failed to load session:", err);
            displayNotification('Gagal memuat sesi. Data mungkin rusak.', 'error');
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleDimensionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        setFormData(prev => {
            const newDimensions = checked
                ? [...prev.graduateDimensions, value]
                : prev.graduateDimensions.filter(dim => dim !== value);
            return { ...prev, graduateDimensions: newDimensions };
        });
    };

    const handleMeetingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let meetingsCount = parseInt(e.target.value, 10);
        if (isNaN(meetingsCount) || meetingsCount < 1) meetingsCount = 1;
        if (meetingsCount > 20) meetingsCount = 20;

        setFormData(prev => {
            const newPractices = Array.from({ length: meetingsCount }, (_, i) => {
                return prev.pedagogicalPractices[i] || { meeting: i + 1, practice: 'Inkuiri-Discovery' };
            });
            return { ...prev, meetings: meetingsCount, pedagogicalPractices: newPractices };
        });
    };
    
    const handlePracticeChange = (meetingIndex: number, practice: string) => {
        setFormData(prev => {
            const newPractices = [...prev.pedagogicalPractices];
            newPractices[meetingIndex].practice = practice;
            return { ...prev, pedagogicalPractices: newPractices };
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setRpmData(null);
        setIsLoading(true);
        try {
            const result = await generateRPM(formData);
            setRpmData(result);
        } catch (err: any) {
            setError(err.message || 'Terjadi kesalahan yang tidak diketahui.');
        } finally {
            setIsLoading(false);
        }
    };

    const levels = {
        'SD': ['1', '2', '3', '4', '5', '6'],
        'SMP': ['7', '8', '9'],
        'SMA': ['10', '11', '12']
    };
    
    const dimensions = [
        "Keimanan & Ketakwaan", "Kewargaan", "Penalaran Kritis", "Kreativitas", 
        "Kolaborasi", "Kemandirian", "Kesehatan", "Komunikasi"
    ];

    const pedagogicalOptions = [
        "Inkuiri-Discovery", "PjBL", "Problem Solving", 
        "Game Based Learning", "Station Learning"
    ];

    const isFormValid = useMemo(() => {
        const requiredFields: (keyof Omit<FormData, 'pedagogicalPractices' | 'graduateDimensions' | 'meetings'>)[] = [
            'schoolName', 'teacherName', 'teacherNip', 'principalName', 'principalNip', 'subject', 
            'learningOutcomes', 'learningObjectives', 'subjectMatter', 'duration'
        ];
        
        for (const field of requiredFields) {
            if (!formData[field] || formData[field].trim() === '') {
                return false;
            }
        }
        
        if (formData.graduateDimensions.length === 0) {
            return false;
        }

        return true;
    }, [formData]);

    return (
        <MainLayout title="Generator Rencana Pembelajaran">
            <div className="max-w-7xl mx-auto py-8 px-4">
                {notification && (
                    <div className={`p-4 mb-4 text-sm rounded-lg ${
                        notification.type === 'success' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        notification.type === 'info' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                        'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`} role="alert">
                        <span className="font-medium">{notification.message}</span>
                    </div>
                )}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 h-fit sticky top-24">
                        <div className="flex justify-between items-center mb-6 border-b pb-4">
                            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Formulir Input RPM</h2>
                             <button 
                                type="button" 
                                onClick={handleLoad}
                                className="px-4 py-2 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                            >
                                Muat Sesi
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* School and Teacher Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <input type="text" name="schoolName" placeholder="Nama Satuan Pendidikan" required className="input-style" value={formData.schoolName} onChange={handleInputChange} />
                                <input type="text" name="teacherName" placeholder="Nama Guru" required className="input-style" value={formData.teacherName} onChange={handleInputChange} />
                                <input type="text" name="teacherNip" placeholder="NIP Guru" required className="input-style" value={formData.teacherNip} onChange={handleInputChange} />
                                <input type="text" name="principalName" placeholder="Nama Kepala Sekolah" required className="input-style" value={formData.principalName} onChange={handleInputChange} />
                                <input type="text" name="principalNip" placeholder="NIP Kepala Sekolah" required className="input-style" value={formData.principalNip} onChange={handleInputChange} />
                            </div>
                            {/* Level and Subject */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <select name="level" value={formData.level} onChange={handleInputChange} className="input-style">
                                    {Object.keys(levels).map(level => <option key={level} value={level}>{level}</option>)}
                                </select>
                                <select name="grade" value={formData.grade} onChange={handleInputChange} className="input-style">
                                    {levels[formData.level as keyof typeof levels].map(grade => <option key={grade} value={grade}>{`Kelas ${grade}`}</option>)}
                                </select>
                                <input type="text" name="subject" placeholder="Mata Pelajaran" required className="input-style" value={formData.subject} onChange={handleInputChange} />
                            </div>
                            {/* Learning Details */}
                            <textarea name="learningOutcomes" placeholder="Capaian Pembelajaran (CP)" required className="input-style" rows={3} value={formData.learningOutcomes} onChange={handleInputChange}></textarea>
                            <textarea name="learningObjectives" placeholder="Tujuan Pembelajaran" required className="input-style" rows={3} value={formData.learningObjectives} onChange={handleInputChange}></textarea>
                            <textarea name="subjectMatter" placeholder="Materi Pelajaran" required className="input-style" rows={3} value={formData.subjectMatter} onChange={handleInputChange}></textarea>

                            {/* Meetings and Duration */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1 dark:text-gray-300">Jumlah Pertemuan</label>
                                    <input type="number" name="meetings" min="1" max="20" required className="input-style" value={formData.meetings} onChange={handleMeetingsChange} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1 dark:text-gray-300">Durasi per Pertemuan</label>
                                    <input type="text" name="duration" placeholder="Contoh: 2 x 35 menit" required className="input-style" value={formData.duration} onChange={handleInputChange} />
                                </div>
                            </div>

                            {/* Pedagogical Practices */}
                            <div>
                                <h3 className="text-lg font-medium mb-2 dark:text-gray-200">Praktik Pedagogis per Pertemuan</h3>
                                <div className="space-y-3 max-h-32 overflow-y-auto pr-2">
                                {formData.pedagogicalPractices.map((p, index) => (
                                    <div key={index} className="flex items-center gap-4">
                                        <span className="font-semibold dark:text-gray-300 w-28">Pertemuan {index + 1}:</span>
                                        <select value={p.practice} onChange={(e) => handlePracticeChange(index, e.target.value)} className="input-style flex-grow">
                                            {pedagogicalOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                        </select>
                                    </div>
                                ))}
                                </div>
                            </div>

                            {/* Graduate Dimensions */}
                            <div>
                                <h3 className="text-lg font-medium mb-2 dark:text-gray-200">Dimensi Lulusan (Wajib Pilih)</h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                    {dimensions.map(dim => (
                                        <label key={dim} className="flex items-center space-x-2 dark:text-gray-300">
                                            <input type="checkbox" value={dim} onChange={handleDimensionChange} checked={formData.graduateDimensions.includes(dim)} className="form-checkbox h-4 w-4 text-blue-600 rounded" />
                                            <span>{dim}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            
                            <button type="submit" disabled={isLoading || !isFormValid} className="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-3 text-center disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors">
                                {isLoading ? 'Menghasilkan...' : 'Buat Rencana Pembelajaran'}
                            </button>
                            {!isFormValid && <p className="text-xs text-center text-yellow-600 dark:text-yellow-500">Harap isi semua kolom yang wajib diisi untuk melanjutkan.</p>}
                        </form>
                    </div>
                    
                    <div className="h-full">
                        {isLoading && (
                            <div className="flex flex-col items-center justify-center bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 h-full min-h-[400px]">
                                <svg className="animate-spin -ml-1 mr-3 h-10 w-10 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <p className="mt-4 text-lg font-semibold dark:text-gray-300">AI sedang bekerja...</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Proses ini mungkin memakan waktu sejenak.</p>
                            </div>
                        )}
                        {error && (
                            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg" role="alert">
                                <p className="font-bold">Terjadi Kesalahan</p>
                                <p>{error}</p>
                            </div>
                        )}
                        {rpmData && (
                            <RPMOutput formData={formData} rpmData={rpmData} onSave={handleSave} />
                        )}
                        {!isLoading && !rpmData && !error && (
                            <div className="flex flex-col items-center justify-center bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 h-full text-center min-h-[400px]">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                <h3 className="mt-4 text-lg font-semibold dark:text-gray-300">Hasil RPM Akan Ditampilkan Di Sini</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Lengkapi formulir di sebelah kiri dan klik "Buat Rencana Pembelajaran" untuk memulai.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
             <style>{`
                .input-style {
                    @apply bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white;
                }
            `}</style>
        </MainLayout>
    );
};

export default GeneratorPage;