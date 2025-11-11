import React, { useState } from 'react';
import { FormData, RPMData } from '../types';

interface RPMOutputProps {
    formData: FormData;
    rpmData: RPMData;
    onSave: () => void;
}

const RPMOutput: React.FC<RPMOutputProps> = ({ formData, rpmData, onSave }) => {
    const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

    const handleCopy = async () => {
        const outputElement = document.getElementById('rpm-output-container');
        if (!outputElement) {
            setCopyStatus('failed');
            return;
        }

        const headerHtml = `
            <div style="text-align: center; margin-bottom: 24px; font-family: Times New Roman, serif;">
                <h1 style="font-size: 16px; font-weight: bold; margin: 0; text-transform: uppercase;">RENCANA PEMBELAJARAN MENDALAM (RPM)</h1>
                <h2 style="font-size: 14px; font-weight: bold; margin: 0; text-transform: uppercase;">${formData.schoolName}</h2>
            </div>
        `;
        const outputHtml = outputElement.innerHTML;
        const fullHtml = `
            <html>
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body { font-family: 'Times New Roman', Times, serif; font-size: 12pt; }
                        table { border-collapse: collapse; width: 100%; table-layout: fixed; }
                        th, td { border: 1px solid black; padding: 8px; text-align: left; vertical-align: top; word-wrap: break-word; }
                        th { background-color: #f2f2f2; font-weight: bold; }
                        .section-title { font-weight: bold; background-color: #e0e0e0; }
                        .justify { text-align: justify; }
                        .signature-container { margin-top: 40px; width: 100%; display: table; border-collapse: collapse; page-break-inside: avoid; }
                        .signature-block { display: table-cell; width: 50%; vertical-align: top; padding: 0 10px; }
                        .signature-block p { margin: 0; }
                        .right-align { text-align: right; }
                        .signature-space { height: 60px; }
                    </style>
                </head>
                <body>
                    ${headerHtml}
                    ${outputHtml}
                </body>
            </html>
        `;

        try {
            const blob = new Blob([fullHtml], { type: 'text/html' });
            const clipboardItem = new ClipboardItem({ 'text/html': blob });
            await navigator.clipboard.write([clipboardItem]);
            setCopyStatus('copied');
            window.open('https://docs.google.com/document/create', '_blank');
        } catch (err) {
            console.error('Failed to copy: ', err);
            setCopyStatus('failed');
        } finally {
            setTimeout(() => setCopyStatus('idle'), 3000);
        }
    };

    const renderTextWithLineBreaks = (text: string) => {
        if (!text) return null;
        return text.split('\n').map((line, index, arr) => (
            <React.Fragment key={index}>
                {line}
                {index < arr.length - 1 && <br />}
            </React.Fragment>
        ));
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-4 border-b pb-3">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Hasil Rencana Pembelajaran</h2>
                <div className="flex items-center gap-2 flex-wrap">
                    <button
                        onClick={onSave}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                    >
                        Simpan Sesi
                    </button>
                    <button
                        onClick={handleCopy}
                        className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                    >
                        {copyStatus === 'idle' && 'Salin & Buka di Google Dokumen'}
                        {copyStatus === 'copied' && 'Tersalin! Membuka Dokumen...'}
                        {copyStatus === 'failed' && 'Gagal Menyalin'}
                    </button>
                </div>
            </div>

            <div id="rpm-output-container" className="text-gray-900 dark:text-gray-200">
                <table className="w-full border-collapse border border-gray-400 dark:border-gray-600">
                    <tbody>
                        {/* Section 1: Identitas */}
                        <tr className="bg-gray-200 dark:bg-gray-700">
                            <td colSpan={2} className="p-2 font-bold text-lg dark:text-white">A. IDENTITAS</td>
                        </tr>
                        <tr>
                            <td className="w-1/3 p-2 font-semibold">Nama Satuan Pendidikan</td>
                            <td className="p-2">{formData.schoolName}</td>
                        </tr>
                        <tr>
                            <td className="p-2 font-semibold">Mata Pelajaran</td>
                            <td className="p-2">{formData.subject}</td>
                        </tr>
                        <tr>
                            <td className="p-2 font-semibold">Kelas/Semester</td>
                            <td className="p-2">{formData.grade}</td>
                        </tr>
                        <tr>
                            <td className="p-2 font-semibold">Durasi Pertemuan</td>
                            <td className="p-2">{formData.duration}</td>
                        </tr>

                        {/* Section 2: Identifikasi */}
                        <tr className="bg-gray-200 dark:bg-gray-700">
                            <td colSpan={2} className="p-2 font-bold text-lg dark:text-white">B. IDENTIFIKASI</td>
                        </tr>
                        <tr>
                            <td className="p-2 font-semibold">Siswa</td>
                            <td className="p-2 text-justify">{renderTextWithLineBreaks(rpmData.identifikasi_siswa)}</td>
                        </tr>
                        <tr>
                            <td className="p-2 font-semibold">Materi Pelajaran</td>
                            <td className="p-2 text-justify">{renderTextWithLineBreaks(formData.subjectMatter)}</td>
                        </tr>
                        <tr>
                            <td className="p-2 font-semibold">Capaian Dimensi Lulusan</td>
                            <td className="p-2">{formData.graduateDimensions.join(', ')}</td>
                        </tr>

                         {/* Section 3: Desain Pembelajaran */}
                        <tr className="bg-gray-200 dark:bg-gray-700">
                            <td colSpan={2} className="p-2 font-bold text-lg dark:text-white">C. DESAIN PEMBELAJARAN</td>
                        </tr>
                        <tr><td className="p-2 font-semibold">Capaian Pembelajaran</td><td className="p-2 text-justify">{renderTextWithLineBreaks(formData.learningOutcomes)}</td></tr>
                        <tr><td className="p-2 font-semibold">Lintas Disiplin Ilmu</td><td className="p-2 text-justify">{renderTextWithLineBreaks(rpmData.desain_lintasDisiplinIlmu)}</td></tr>
                        <tr><td className="p-2 font-semibold">Tujuan Pembelajaran</td><td className="p-2 text-justify">{renderTextWithLineBreaks(formData.learningObjectives)}</td></tr>
                        <tr><td className="p-2 font-semibold">Topik Pembelajaran</td><td className="p-2 text-justify">{renderTextWithLineBreaks(rpmData.desain_topikPembelajaran)}</td></tr>
                        <tr><td className="p-2 font-semibold">Praktik Pedagogis</td><td className="p-2">{formData.pedagogicalPractices.map(p => `Pertemuan ${p.meeting}: ${p.practice}`).join('; ')}</td></tr>
                        <tr><td className="p-2 font-semibold">Kemitraan Pembelajaran</td><td className="p-2 text-justify">{renderTextWithLineBreaks(rpmData.desain_kemitraanPembelajaran)}</td></tr>
                        <tr><td className="p-2 font-semibold">Lingkungan Pembelajaran</td><td className="p-2 text-justify">{renderTextWithLineBreaks(rpmData.desain_lingkunganPembelajaran)}</td></tr>
                        <tr><td className="p-2 font-semibold">Pemanfaatan Digital</td><td className="p-2 text-justify">{renderTextWithLineBreaks(rpmData.desain_pemanfaatanDigital)}</td></tr>
                        
                        {/* Section 4: Pengalaman Belajar */}
                        <tr className="bg-gray-200 dark:bg-gray-700">
                             <td colSpan={2} className="p-2 font-bold text-lg dark:text-white">D. PENGALAMAN BELAJAR</td>
                        </tr>
                        {rpmData.pengalamanBelajar.map((item, index) => (
                            <React.Fragment key={index}>
                                <tr><td colSpan={2} className="p-2 font-bold bg-gray-100 dark:bg-gray-600">Pertemuan ke-{item.pertemuan} ({item.praktikPedagogis})</td></tr>
                                <tr><td className="p-2 font-semibold">Memahami ({item.memahami.sifat})</td><td className="p-2 text-justify">{renderTextWithLineBreaks(item.memahami.kegiatan)}</td></tr>
                                <tr><td className="p-2 font-semibold">Mengaplikasi ({item.mengaplikasi.sifat})</td><td className="p-2 text-justify">{renderTextWithLineBreaks(item.mengaplikasi.kegiatan)}</td></tr>
                                <tr><td className="p-2 font-semibold">Refleksi ({item.refleksi.sifat})</td><td className="p-2 text-justify">{renderTextWithLineBreaks(item.refleksi.kegiatan)}</td></tr>
                            </React.Fragment>
                        ))}

                        {/* Section 5: Asesmen Pembelajaran */}
                        <tr className="bg-gray-200 dark:bg-gray-700">
                            <td colSpan={2} className="p-2 font-bold text-lg dark:text-white">E. ASESMEN PEMBELAJARAN</td>
                        </tr>
                        <tr><td className="p-2 font-semibold">Asesmen Awal</td><td className="p-2 text-justify">{renderTextWithLineBreaks(rpmData.asesmen_awal)}</td></tr>
                        <tr><td className="p-2 font-semibold">Asesmen Proses</td><td className="p-2 text-justify">{renderTextWithLineBreaks(rpmData.asesmen_proses)}</td></tr>
                        <tr><td className="p-2 font-semibold">Asesmen Akhir</td><td className="p-2 text-justify">{renderTextWithLineBreaks(rpmData.asesmen_akhir)}</td></tr>

                    </tbody>
                </table>
                 <div className="signature-container mt-10 flex justify-between">
                    <div className="signature-block w-1/2">
                        <p>Mengetahui,</p>
                        <p>Kepala Sekolah</p>
                        <div className="signature-space h-16"></div>
                        <p className="font-bold">{formData.principalName}</p>
                        <p>NIP. {formData.principalNip}</p>
                    </div>
                    <div className="signature-block w-1/2 text-right">
                        {/* The date can be dynamically added here if needed */}
                        <p>Guru Mata Pelajaran</p>
                        <div className="signature-space h-16"></div>
                        <p className="font-bold">{formData.teacherName}</p>
                        <p>NIP. {formData.teacherNip}</p>
                    </div>
                </div>
            </div>
             <style>{`
                #rpm-output-container table, #rpm-output-container th, #rpm-output-container td {
                    border: 1px solid #9ca3af;
                }
                .text-justify {
                    text-align: justify;
                }
             `}</style>
        </div>
    );
};

export default RPMOutput;