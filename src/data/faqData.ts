export interface FaqItem {
  number: string;
  q: string;
  a: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    number: '01',
    q: 'Apa itu YukPlanning?',
    a: 'YukPlanning adalah ekosistem pernikahan digital modular untuk calon pengantin Indonesia yang menyatukan Wedding Planner kolaboratif berdua, Undangan Digital, Buku Tamu Digital QR & Pager Ayu untuk hari-H, serta YukMoment (segera hadir) dalam satu tempat.',
  },
  {
    number: '02',
    q: 'Paket apa saja yang tersedia dan bagaimana skema pembayarannya?',
    a: 'Kamu bisa memilih layanan satuan—Wedding Planner (Rp 79.999), Undangan Digital (Rp 149.999), atau Undangan Digital Pro + Buku Tamu QR (Rp 499.999)—maupun langsung mengambil Paket All-in-One (Rp 549.999) yang mencakup semuanya. Seluruh paket berlaku sekali bayar untuk 1 acara pernikahan tanpa biaya langganan bulanan.',
  },
  {
    number: '03',
    q: 'Bisakah saya menggabungkan layanan satuan atau upgrade nanti?',
    a: 'Tentu bisa. Di halaman Keranjang Pintar (/pilih-layanan), kamu dapat menggabungkan layanan lintas pilar dalam 1 kali checkout—dan jika memilih Wedding Planner + Undangan Digital Pro sekaligus, sistem otomatis meleburnya ke harga Paket All-in-One yang lebih hemat. Jika sudah membeli paket satuan, kamu juga bisa upgrade kapan saja cukup dengan membayar selisih harga katalog.',
  },
  {
    number: '04',
    q: 'Berapa lama masa aktif layanan dan website Undangan Digital?',
    a: 'Satu pembelian berlaku untuk 1 acara pernikahan. Halaman publik Undangan Digital dan sistem Scanner QR aktif penuh sejak pembelian hingga H+6 bulan setelah tanggal pernikahan (batas maksimal 24 bulan sejak pembelian pertama). Setelah masa tayang berakhir, halaman publik otomatis diarsipkan demi privasi, sementara Dashboard Pengantin tetap bisa diakses untuk melihat kenangan data anggaran, ucapan doa, kehadiran, dan ekspor PDF.',
  },
  {
    number: '05',
    q: 'Apakah pasangan atau panitia meja registrasi (Pager Ayu) perlu bayar lagi?',
    a: 'Tidak perlu. Hak akses fitur menempel pada acara pernikahan berdua, sehingga kamu dan pasangan bisa berkolaborasi real-time di HP masing-masing tanpa biaya tambahan. Khusus pemilik Undangan Digital Pro atau All-in-One, kamu juga bisa membuatkan akun login khusus panitia penerima tamu (Pager Ayu) untuk kios scan QR hari-H.',
  },
  {
    number: '06',
    q: 'Apa perbedaan Undangan Digital Basic dengan Undangan Digital Pro?',
    a: 'Undangan Digital Basic mencakup Canvas Studio (8 widget standar, 40 kuota media pribadi), publikasi URL web, auto-link kirim WhatsApp dari Buku Tamu, serta RSVP & Kotak Doa Restu online. Undangan Digital Pro menambahkan seluruh sistem meja penerima tamu hari-H: E-Ticket QR personal (YUK-XXXX), akun login Pager Ayu, kios kamera scan QR, deteksi tamu VIP, dan kontrol pembagian suvenir anti-dobel.',
  },
  {
    number: '07',
    q: 'Kapan layanan YukMoment bisa digunakan & bagaimana jika tagihan saya masih tertunda?',
    a: 'YukMoment (Digital Disposable Camera berbasis QR di meja resepsi) saat ini sedang dalam tahap finalisasi dan membuka pendaftaran Early Access. Sementara jika kamu sudah mendaftar dan checkout namun belum sempat membayar, cukup masuk kembali ke akunmu—tagihan yang masih aktif otomatis muncul untuk langsung dilanjutkan tanpa perlu daftar ulang.',
  },
];
