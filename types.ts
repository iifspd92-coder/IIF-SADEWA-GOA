
export interface FormData {
    schoolName: string;
    teacherName: string;
    teacherNip: string;
    principalName: string;
    principalNip: string;
    level: string;
    grade: string;
    subject: string;
    learningOutcomes: string;
    learningObjectives: string;
    subjectMatter: string;
    meetings: number;
    duration: string;
    pedagogicalPractices: { meeting: number; practice: string }[];
    graduateDimensions: string[];
}

export interface PengalamanBelajar {
    pertemuan: number;
    praktikPedagogis: string;
    memahami: {
        sifat: string;
        kegiatan: string;
    };
    mengaplikasi: {
        sifat: string;
        kegiatan: string;
    };
    refleksi: {
        sifat: string;
        kegiatan: string;
    };
}

export interface RPMData {
    identifikasi_siswa: string;
    desain_lintasDisiplinIlmu: string;
    desain_topikPembelajaran: string;
    desain_kemitraanPembelajaran: string;
    desain_lingkunganPembelajaran: string;
    desain_pemanfaatanDigital: string;
    pengalamanBelajar: PengalamanBelajar[];
    asesmen_awal: string;
    asesmen_proses: string;
    asesmen_akhir: string;
}
