import { GoogleGenAI, Type } from "@google/genai";
import { FormData, RPMData } from '../types';

const rpmSchema = {
    type: Type.OBJECT,
    properties: {
        identifikasi_siswa: { type: Type.STRING, description: "Deskripsi umum tentang karakteristik siswa, termasuk potensi kebutuhan belajar mereka." },
        desain_lintasDisiplinIlmu: { type: Type.STRING, description: "Identifikasi dan penjelasan singkat 2-3 disiplin ilmu lain yang relevan." },
        desain_topikPembelajaran: { type: Type.STRING, description: "Pemecahan materi pelajaran menjadi beberapa topik atau sub-topik pembelajaran yang spesifik." },
        desain_kemitraanPembelajaran: { type: Type.STRING, description: "Saran 1-2 pihak kemitraan yang relevan dan penjelasan peran mereka." },
        desain_lingkunganPembelajaran: { type: Type.STRING, description: "Deskripsi lingkungan belajar yang kondusif, baik di dalam maupun di luar kelas." },
        desain_pemanfaatanDigital: { type: Type.STRING, description: "Saran 2-3 alat atau platform digital (beserta link jika memungkinkan) dan cara penggunaannya." },
        pengalamanBelajar: {
            type: Type.ARRAY,
            description: "Rencana kegiatan detail untuk setiap pertemuan.",
            items: {
                type: Type.OBJECT,
                properties: {
                    pertemuan: { type: Type.INTEGER },
                    praktikPedagogis: { type: Type.STRING },
                    memahami: {
                        type: Type.OBJECT,
                        properties: {
                            sifat: { type: Type.STRING, description: "Satu kata sifat (Berkesadaran, Bermakna, atau Menggembirakan)." },
                            kegiatan: { type: Type.STRING, description: "Langkah-langkah kegiatan awal." }
                        }
                    },
                    mengaplikasi: {
                        type: Type.OBJECT,
                        properties: {
                            sifat: { type: Type.STRING, description: "Satu kata sifat (Berkesadaran, Bermakna, atau Menggembirakan)." },
                            kegiatan: { type: Type.STRING, description: "Langkah-langkah kegiatan inti sesuai sintaks praktik pedagogis." }
                        }
                    },
                    refleksi: {
                        type: Type.OBJECT,
                        properties: {
                            sifat: { type: Type.STRING, description: "Satu kata sifat (Berkesadaran, Bermakna, atau Menggembirakan)." },
                            kegiatan: { type: Type.STRING, description: "Langkah-langkah kegiatan penutup." }
                        }
                    }
                }
            }
        },
        asesmen_awal: { type: Type.STRING, description: "Metode asesmen diagnostik atau apersepsi." },
        asesmen_proses: { type: Type.STRING, description: "Cara melakukan asesmen formatif selama proses pembelajaran." },
        asesmen_akhir: { type: Type.STRING, description: "Bentuk asesmen sumatif untuk mengukur ketercapaian tujuan." }
    },
    required: [
        "identifikasi_siswa", "desain_lintasDisiplinIlmu", "desain_topikPembelajaran",
        "desain_kemitraanPembelajaran", "desain_lingkunganPembelajaran", "desain_pemanfaatanDigital",
        "pengalamanBelajar", "asesmen_awal", "asesmen_proses", "asesmen_akhir"
    ]
};


const buildPrompt = (formData: FormData): string => {
    return `
Anda adalah asisten ahli dalam penyusunan Rencana Pembelajaran Mendalam (RPM) untuk kurikulum di Indonesia. Berdasarkan input berikut, buatlah RPM yang komprehensif, terstruktur, dan berkualitas tinggi.

**INPUT DATA:**
- Nama Satuan Pendidikan: ${formData.schoolName}
- Nama Guru: ${formData.teacherName}
- NIP Guru: ${formData.teacherNip}
- Nama Kepala Sekolah: ${formData.principalName}
- NIP Kepala Sekolah: ${formData.principalNip}
- Jenjang Pendidikan: ${formData.level}
- Kelas: ${formData.grade}
- Mata Pelajaran: ${formData.subject}
- Capaian Pembelajaran (CP): ${formData.learningOutcomes}
- Tujuan Pembelajaran: ${formData.learningObjectives}
- Materi Pelajaran: ${formData.subjectMatter}
- Jumlah Pertemuan: ${formData.meetings}
- Durasi Setiap Pertemuan: ${formData.duration}
- Dimensi Lulusan: ${formData.graduateDimensions.join(', ')}
- Praktik Pedagogis per Pertemuan: ${formData.pedagogicalPractices.map(p => `Pertemuan ${p.meeting}: ${p.practice}`).join('; ')}

**TUGAS ANDA:**
Hasilkan output dalam format JSON yang valid, sesuai dengan skema yang diberikan. Jangan menyertakan markdown, backticks JSON, atau teks lain di luar objek JSON. Isi setiap bagian dengan konten yang relevan, mendalam, dan sesuai dengan konteks pendidikan di Indonesia. Tulis semua konten dalam Bahasa Indonesia yang baik dan benar dengan gaya bahasa formal pendidikan.

**INSTRUKSI DETIL PER BAGIAN:**

1.  **identifikasi_siswa:** Berikan deskripsi umum tentang karakteristik siswa di kelas ${formData.grade} ${formData.level}, termasuk potensi kebutuhan belajar mereka terkait materi "${formData.subjectMatter}".

2.  **desain_lintasDisiplinIlmu:** Identifikasi dan jelaskan secara singkat 2-3 disiplin ilmu lain yang relevan dan dapat diintegrasikan dengan materi "${formData.subjectMatter}".

3.  **desain_topikPembelajaran:** Berdasarkan "${formData.subjectMatter}", pecah menjadi beberapa topik atau sub-topik pembelajaran yang lebih spesifik dan terstruktur.

4.  **desain_kemitraanPembelajaran:** Sarankan 1-2 pihak kemitraan yang relevan (misalnya: orang tua, komunitas lokal, profesional di bidang terkait) yang dapat mendukung pembelajaran ini dan jelaskan peran mereka.

5.  **desain_lingkunganPembelajaran:** Deskripsikan lingkungan belajar yang kondusif untuk topik ini, baik di dalam maupun di luar kelas.

6.  **desain_pemanfaatanDigital:** Sarankan 2-3 alat atau platform digital (contoh: Quizizz, Canva for Education, Phet Simulations) yang dapat digunakan untuk mendukung pembelajaran dan jelaskan bagaimana cara menggunakannya. Sertakan tautan jika relevan.

7.  **pengalamanBelajar:** Buat rencana kegiatan untuk setiap pertemuan dari 1 sampai ${formData.meetings}. Untuk setiap pertemuan, detailkan 3 fase: Memahami, Mengaplikasi, dan Refleksi.
    - **PENTING:** Fase 'Mengaplikasi' harus secara ketat mengikuti sintaks dari Praktik Pedagogis yang dipilih untuk pertemuan tersebut.
    - Contoh Sintaks:
        - Inkuiri-Discovery Learning: Orientasi, Merumuskan Masalah, Merumuskan Hipotesis, Mengumpulkan Data, Menguji Hipotesis, Merumuskan Kesimpulan.
        - PjBL (Project-Based Learning): Pertanyaan Mendasar, Mendesain Perencanaan Proyek, Menyusun Jadwal, Memonitor Kemajuan Proyek, Menguji Hasil, Mengevaluasi Pengalaman.
        - Problem Based Learning: Orientasi Masalah, Mengorganisasi Siswa, Membimbing Penyelidikan, Mengembangkan dan Menyajikan Hasil Karya, Menganalisis dan Mengevaluasi.
        - Game Based Learning: Pengenalan Aturan, Gameplay, Debriefing/Refleksi.
        - Station Learning: Persiapan Stasiun, Rotasi Siswa, Pengerjaan Tugas di Stasiun, Diskusi Kelas.
    - Tentukan satu kata sifat (Berkesadaran, Bermakna, atau Menggembirakan) yang paling sesuai untuk setiap fase.
    - Uraikan langkah-langkah kegiatan secara jelas, detail, dan praktis untuk guru.

8.  **asesmen_awal:** Jelaskan satu metode asesmen diagnostik atau apersepsi yang relevan untuk awal pembelajaran.
9.  **asesmen_proses:** Jelaskan bagaimana guru dapat melakukan asesmen formatif selama proses pembelajaran (misalnya: observasi, rubrik diskusi, tanya jawab).
10. **asesmen_akhir:** Sarankan satu atau dua bentuk asesmen sumatif yang sesuai untuk mengukur ketercapaian tujuan pembelajaran (misalnya: presentasi produk, portofolio, tes unjuk kerja).

Pastikan teks di setiap deskripsi panjang dan detail, dan bisa diformat sebagai justifikasi (rata kanan-kiri) saat dirender.
`;
};

export const generateRPM = async (formData: FormData): Promise<RPMData> => {
    // This is a browser environment, so `process.env` is not available directly.
    // The build environment (like Netlify/Vercel) must make the variable available.
    // We check for `window.process` or a similar polyfill provided by the platform.
    const apiKey = (window as any).process?.env?.API_KEY;

    if (!apiKey) {
        throw new Error("Kunci API tidak ditemukan. Jika ini adalah website yang sudah di-deploy, pastikan variabel lingkungan 'API_KEY' sudah diatur di pengaturan hosting Anda (misalnya Netlify atau Vercel).");
    }

    try {
        const ai = new GoogleGenAI({ apiKey: apiKey });
        const prompt = buildPrompt(formData);

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: rpmSchema,
                temperature: 0.7,
            },
        });

        const jsonText = response.text.trim();
        const parsedData: RPMData = JSON.parse(jsonText);
        return parsedData;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error && error.message.includes('API key not valid')) {
             throw new Error("Gagal terhubung ke AI: Kunci API tidak valid. Mohon periksa kembali kunci API di pengaturan hosting Anda.");
        }
        throw new Error("Gagal menghasilkan RPM. Terjadi masalah saat menghubungi layanan AI. Silakan coba lagi nanti.");
    }
};
