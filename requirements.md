# Requirements Document

## Introduction

Dokumen ini mendefinisikan persyaratan untuk **Design System Documentation** website Avento — sebuah SaaS landing page (marketing website) yang dibangun dengan Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui (style: new-york), Framer Motion, GSAP, dan next-themes.

Tujuan dari dokumentasi ini adalah menyediakan referensi lengkap yang memungkinkan developer profesional untuk melakukan clone atau rebuild ulang website Avento dengan desain yang identik. Dokumentasi mencakup semua design token, komponen UI, pola animasi, efek visual, serta panduan implementasi per section halaman.

---

## Glossary

- **Design_System**: Kumpulan token desain, komponen UI, dan panduan visual yang mendefinisikan identitas visual website Avento.
- **Design_Token**: Nilai-nilai primitif desain seperti warna, tipografi, spasi, dan radius yang digunakan secara konsisten di seluruh website.
- **Section**: Blok konten besar pada halaman marketing yang berdiri secara mandiri (misal: Hero, Navbar, Footer).
- **Wrapper**: Komponen layout global (`max-w-7xl mx-auto px-4 md:px-8 lg:px-12 xl:px-16`) yang membungkus konten di tiap section.
- **Container**: Komponen animasi Framer Motion yang meng-wrap konten dengan berbagai preset animasi masuk (fadeUp, blurIn, slideUp, dll).
- **SectionBadge**: Label kecil berbentuk pill di atas heading setiap section, menggunakan efek background-shine animasi.
- **Glassmorphism**: Efek visual `backdrop-blur-xl` dikombinasikan dengan `border: rgba(255,255,255,0.1)` untuk menciptakan kesan kaca buram.
- **Glow**: Efek cahaya menggunakan elemen `div` dengan `blur-[8rem]` dan warna `primary/20–30` yang diposisikan secara absolut.
- **Dot_Grid**: Latar belakang pola titik-titik menggunakan CSS `radial-gradient` dengan mask elips.
- **Flare_Cursor**: Kursor kustom berupa lingkaran kecil berwarna foreground yang mengikuti gerakan mouse via GSAP.
- **Loading_Screen**: Layar loading awal dengan animasi logo slide-in dan progress bar menggunakan GSAP timeline.
- **Blur_In**: Pola animasi di mana teks atau elemen muncul dari kondisi `filter: blur(10px)` ke `blur(0px)` disertai pergerakan vertikal.
- **Rotating_Border**: Efek border berputar menggunakan `conic-gradient` dan animasi CSS `rotate-border`.
- **Background_Shine**: Animasi efek kilap pada elemen teks menggunakan `bg-size-[200%_100%]` dan `animate-background-shine`.
- **Badge_Glow**: Gaya badge dengan `box-shadow` berwarna primary dan background semi-transparan.
- **Badge_Minimal**: Gaya badge dengan border putih tipis dan background semi-transparan tanpa glow.
- **Marquee**: Komponen konten bergerak horizontal/vertikal secara terus-menerus via CSS animation.
- **Cardbox**: Warna background khusus untuk card (`#111112`) yang berbeda dari background utama halaman.
- **NumberFlow**: Komponen animasi angka dari library `@number-flow/react` yang digunakan pada tampilan harga.
- **AnimatedTooltip**: Komponen avatar bertumpuk dengan tooltip yang muncul saat hover.
- **Particles**: Komponen partikel interaktif dari shadcn/ui yang digunakan pada section Integrations.

---

## Requirements

### Persyaratan 1: Design Token — Warna

**User Story:** Sebagai developer yang ingin mereplikasi website Avento, saya ingin memiliki dokumentasi lengkap semua design token warna, agar saya dapat mengkonfigurasi `globals.css` dengan nilai yang identik.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendefinisikan warna `background` dengan nilai `#010104` sebagai warna dasar halaman.
2. THE Design_System SHALL mendefinisikan warna `foreground` dengan nilai `oklch(0.985 0 0)` (mendekati putih) untuk teks utama.
3. THE Design_System SHALL mendefinisikan warna `primary` dengan nilai `#0055FF` dan `primary-foreground` dengan nilai `oklch(0.205 0 0)`, serta `ring` yang menggunakan nilai `#0055FF` yang sama dengan `primary`.
4. THE Design_System SHALL mendefinisikan warna `cardbox` dengan nilai `#111112` sebagai background card section (berbeda dari `card: oklch(0.205 0 0)`).
5. THE Design_System SHALL mendefinisikan warna `muted-foreground` dengan nilai `oklch(0.708 0 0)` untuk teks sekunder dan placeholder.
6. THE Design_System SHALL mendefinisikan warna `border` dengan nilai `oklch(1 0 0 / 10%)` dan `input` dengan nilai `oklch(1 0 0 / 15%)` untuk border dan input elemen.
7. THE Design_System SHALL mendefinisikan warna `tertiary` dengan nilai `hsl(280 70% 60%)` beserta `tertiary-foreground: hsl(0 0% 100%)`.
8. THE Design_System SHALL mendefinisikan warna `secondary` dengan nilai `oklch(0.269 0 0)`, `secondary-foreground` dengan nilai `oklch(0.985 0 0)`, dan `muted` serta `muted-foreground` dengan nilai yang identik dengan `secondary` dan `secondary-foreground` masing-masing.
9. THE Design_System SHALL mendefinisikan varian warna chart dengan nilai oklch berikut: `chart-1: oklch(0.488 0.243 264.376)`, `chart-2: oklch(0.696 0.17 162.48)`, `chart-3: oklch(0.769 0.188 70.08)`, `chart-4: oklch(0.627 0.265 303.9)`, `chart-5: oklch(0.645 0.246 16.439)`.
10. THE Design_System SHALL mendefinisikan semua token warna di dalam selector `.dark` pada file `globals.css`, termasuk: `accent: oklch(0.269 0 0)`, `accent-foreground: oklch(0.985 0 0)`, `card: oklch(0.205 0 0)`, `card-foreground: oklch(0.985 0 0)`, `popover: oklch(0.205 0 0)`, `popover-foreground: oklch(0.985 0 0)`, `destructive: oklch(0.704 0.191 22.216)`, dan token sidebar lengkap.
11. THE Design_System SHALL mendefinisikan token sidebar: `sidebar: oklch(0.205 0 0)`, `sidebar-foreground: oklch(0.985 0 0)`, `sidebar-primary: oklch(0.488 0.243 264.376)`, `sidebar-primary-foreground: oklch(0.985 0 0)`, `sidebar-accent: oklch(0.269 0 0)`, `sidebar-accent-foreground: oklch(0.985 0 0)`, `sidebar-border: oklch(1 0 0 / 10%)`, `sidebar-ring: oklch(0.556 0 0)`.

---

### Persyaratan 2: Design Token — Tipografi

**User Story:** Sebagai developer, saya ingin mengetahui semua font yang digunakan beserta cara pemuatannya, agar tampilan tipografi identik saat direplikasi.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendefinisikan font `Satoshi` sebagai `--font-heading` yang dimuat sebagai local font dari direktori `public/fonts/` dengan format `.woff2`.
2. THE Design_System SHALL mendefinisikan font `Inter` (Google Font) sebagai `--font-base` untuk teks body, dimuat via `next/font/google` dengan subset `latin`.
3. THE Design_System SHALL mendefinisikan font `Caveat` (Google Font) sebagai `--font-handwriting` untuk aksen tulisan tangan, dimuat via `next/font/google` dengan weight `400`, `500`, `600`, `700` dan subset `latin`.
4. THE Design_System SHALL mendefinisikan `font-heading` sebagai font default untuk semua elemen `h1` hingga `h6` melalui aturan global CSS `@apply font-heading`.
5. THE Design_System SHALL mendefinisikan class `.title` sebagai `text-3xl md:text-4xl font-medium text-center text-balance leading-tight` dengan efek gradient text `bg-linear-to-r from-foreground to-foreground/70 text-transparent bg-clip-text`.
6. THE Design_System SHALL mendefinisikan class `.desc` sebagai `text-base md:text-lg text-muted-foreground text-balance text-center max-w-lg mx-auto`.
7. WHEN halaman dirender, THE Design_System SHALL mengaplikasikan ketiga font variable (`--font-heading`, `--font-base`, `--font-handwriting`) sebagai CSS custom property class pada elemen `<body>`, dengan `font-base` sebagai utility class Tailwind aktif dan `antialiased` sebagai rendering hint.
8. THE Design_System SHALL menyertakan font Satoshi dalam 6 varian file: Light (300), Regular (400), Medium (500), Bold (700), Black (800), dan Variable (weight range `100 900`).

---

### Persyaratan 3: Design Token — Spacing, Radius, dan Layout

**User Story:** Sebagai developer, saya ingin mengetahui semua nilai spacing, border-radius, dan sistem layout, agar struktur halaman dapat direplikasi secara akurat.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendefinisikan `--radius` dengan nilai `0.625rem` yang dideklarasikan di dalam selector `.dark` pada file `globals.css` (bukan di `:root`).
2. THE Design_System SHALL mendefinisikan varian radius: `radius-sm` (`calc(var(--radius) - 4px)`), `radius-md` (`calc(var(--radius) - 2px)`), `radius-lg` (`var(--radius)`), dan `radius-xl` (`calc(var(--radius) + 4px)`).
3. THE Design_System SHALL mendefinisikan komponen `Wrapper` dengan class `w-full mx-auto max-w-7xl px-4 md:px-8 lg:px-12 xl:px-16` sebagai layout container utama, dengan dukungan merge class tambahan melalui prop `className` yang diproses via fungsi `cn()`.
4. THE Design_System SHALL mendokumentasikan breakpoint responsif: `md` (768px), `lg` (1024px), dan `xl` (1280px) sesuai standar Tailwind CSS v4.
5. THE Design_System SHALL mendefinisikan pola vertical rhythm section dengan `py-16 lg:py-24` untuk section: Difference, Workflow, Capabilities, Integrations, Membership, dan Wall of Love. Section CTA menggunakan variasi `py-16 lg:pt-24`, dan Hero menggunakan `pt-16 lg:pt-32 pb-4`.

---

### Persyaratan 4: Animasi — Pola Framer Motion

**User Story:** Sebagai developer, saya ingin memahami semua pola animasi Framer Motion yang digunakan, agar saya dapat mereplikasi micro-interaction dan entrance animation yang identik.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan pola **blur-in text** per kata: `initial: { filter: "blur(10px)", opacity: 0, y: 10 }` → `animate: { filter: "blur(0px)", opacity: 1, y: 0 }` dengan stagger `delay: index * 0.05`.
2. THE Design_System SHALL mendokumentasikan pola **whileInView** standar: `initial: { opacity: 0, y: 20 }` → `whileInView: { opacity: 1, y: 0 }` dengan `viewport: { once: true }`.
3. THE Design_System SHALL mendokumentasikan easing curve kustom yang digunakan: `[0.16, 1, 0.3, 1]` (spring-like) dan `[0.22, 0.61, 0.36, 1]` (ease-out cubic).
4. THE Design_System SHALL mendokumentasikan pola **floating badge**: animasi `y: [0, -10, 0]` dengan `repeat: Infinity` dan durasi berbeda per index untuk efek mengapung asinkron.
5. THE Design_System SHALL mendokumentasikan pola **AnimatePresence** pada carousel testimonial: `enter/center/exit` dengan arah `x` berbeda berdasarkan nilai `direction`.
6. THE Design_System SHALL mendokumentasikan komponen `Container` dengan 11 preset animasi: `fadeUp`, `fadeDown`, `fadeLeft`, `fadeRight`, `scaleUp`, `blurIn`, `slideUp`, `slideDown`, `zoomIn`, `zoomOut`, `rotateIn`.
7. WHEN perangkat mobile terdeteksi, THE Container SHALL menonaktifkan semua animasi dan merender konten langsung tanpa motion wrapper.
8. THE Design_System SHALL mendokumentasikan animasi dashboard preview masuk: `initial: { opacity: 0, filter: "blur(20px)", y: 30 }` dengan `ease: [0.16, 1, 0.3, 1]` dan `delay: 0.7`.

---

### Persyaratan 5: Animasi — GSAP

**User Story:** Sebagai developer, saya ingin mengetahui semua animasi berbasis GSAP, agar saya dapat mereplikasi loading screen dan efek logo carousel dengan tepat.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan GSAP timeline `LoadingScreen` dengan urutan: set overlay opacity 1 → animasi progress bar masuk (y: 20→0, opacity 0→1, 0.3s) → animasi logo masuk (x: 100→0, opacity 0→1, 0.4s) → fill progress bar (scaleX 0→1, 0.8s, easeInOut) → slide overlay keluar (y: '-100%', 0.6s).
2. THE Design_System SHALL mendokumentasikan animasi logo swap pada section Socials: GSAP timeline dengan `y: -20, opacity: 0, filter: blur(10px)` untuk exit, dan stagger re-entry tiap 3 detik dengan interval per elemen `0.05s`.
3. THE Design_System SHALL mendokumentasikan `FlareCursor` menggunakan `gsap.to` dengan `duration: 0.5, ease: "power2.out"` untuk mengikuti posisi mouse.
4. WHEN user menekan tombol mouse, THE FlareCursor SHALL menganimasikan scale ke `0.9` dengan `ease: "back.out(3)"`.
5. WHEN kursor memasuki elemen interaktif, THE FlareCursor SHALL menganimasikan scale ke `1.4` dengan `ease: "power2.out"`.

---

### Persyaratan 6: Efek Visual Khusus

**User Story:** Sebagai developer, saya ingin mendapatkan spesifikasi teknis semua efek visual khusus yang digunakan, agar saya dapat mereplikasi estetika premium website Avento.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan implementasi **glassmorphism** Navbar: `backdrop-blur-xl`, `border: border-[rgba(255,255,255,0.1)]`, `rounded-full` (desktop) / `rounded-xl` (mobile), posisi `fixed top-4` dengan `max-w-6xl`.
2. THE Design_System SHALL mendokumentasikan implementasi **dot grid background**: `radial-gradient(circle, rgba(255,255,255,0.1) 1.35px, transparent 1.35px)` dengan `backgroundSize: '24px 24px'`, mask elips menggunakan `maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 40%, transparent 100%)'` dan properti vendor `-webkit-mask-image` dengan nilai identik.
3. THE Design_System SHALL mendokumentasikan dua varian implementasi **glow**: glow standar menggunakan `blur-[8rem]` dengan `bg-primary/20` atau `bg-primary/30`, dan glow kuat pada dashboard preview menggunakan `blur-[10rem]` dengan `bg-primary/20 opacity-50`.
4. THE Design_System SHALL mendokumentasikan implementasi **gradient text**: class `bg-linear-to-r from-foreground to-foreground/70 text-transparent bg-clip-text` untuk heading biasa, dan `bg-linear-to-r from-primary via-blue-500 to-primary` untuk teks berwarna primary.
5. THE Design_System SHALL mendokumentasikan dua animasi teks yang berbeda: **shimmer** (keyframe: `200% 0` → `-200% 0`) digunakan pada hero text "Performance" dengan `animate-[shimmer_3s_ease-in-out_infinite]`, dan **background-shine** (keyframe: `0 0` → `-200% 0`) didefinisikan via `--animate-background-shine: background-shine 5s linear infinite` digunakan pada SectionBadge.
6. THE Design_System SHALL mendokumentasikan class `.badge-glow`: `background: rgba(255,255,255,0.08)`, `border: 1px solid rgba(255,255,255,0.05)`, `box-shadow: 0 0 20px rgba(0,85,255,0.05), inset 0 1px 0 rgba(255,255,255,0.03)`.
7. THE Design_System SHALL mendokumentasikan class `.badge-minimal`: `background: rgba(255,255,255,0.06)`, `border: 1px solid rgba(255,255,255,0.12)`, `box-shadow: 0 2px 8px rgba(0,0,0,0.2)`.
8. THE Design_System SHALL mendokumentasikan implementasi **rotating border** dengan dua pseudo-element: `::before` menggunakan `conic-gradient(from 0deg, transparent 0%, hsl(var(--primary)) 50%, transparent 100%)`, `inset: -2px`, `z-index: -1`, `animation: rotate-border 3s linear infinite`; dan `::after` menggunakan `background: hsl(var(--background) / 0.05)`, `inset: 0`, `z-index: -1` sebagai layer masking di atas `::before`.
9. THE Design_System SHALL mendokumentasikan implementasi **SectionBadge**: pill `rounded-full` dengan teks menggunakan `bg-[linear-gradient(110deg,#a3a3a3,45%,#fafafa,55%,#a3a3a3)] bg-size-[250%_100%] bg-clip-text animate-background-shine`, container menggunakan `shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.15),_0_0_0_1px_rgba(255,255,255,0.05)]`, dan pseudo-element atas untuk glow menggunakan `blur-lg bg-foreground/20`.
10. THE Design_System SHALL mendokumentasikan implementasi **fade-out gradient hero**: `div` absolut `inset-x-0 bottom-0 z-20 w-full h-3/4` dengan `bg-linear-to-t from-background to-background/0 from-10% pointer-events-none` di bagian bawah dashboard preview.

---

### Persyaratan 7: Komponen UI — Button

**User Story:** Sebagai developer, saya ingin mendapatkan spesifikasi lengkap semua varian Button, agar saya dapat menggunakannya secara konsisten dalam proses rebuild.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan 8 varian Button: `default`, `destructive`, `outline`, `secondary`, `ghost`, `link`, `stroke`, `white`, dan `shimmer`.
2. THE Design_System SHALL mendokumentasikan varian `default` sebagai gradient `bg-linear-to-r from-primary via-blue-400 to-primary` dengan `bg-size-[200%_100%]` dan animasi background-position hover `bg-left` → `bg-right`.
3. THE Design_System SHALL mendokumentasikan varian `white` sebagai `bg-white text-black` yang berubah menjadi `hover:bg-primary hover:text-white`.
4. THE Design_System SHALL mendokumentasikan varian `outline` dengan `border border-foreground/20 bg-background/20 backdrop-blur-lg`.
5. THE Design_System SHALL mendokumentasikan varian `secondary` sebagai `bg-neutral-800 hover:bg-foreground text-foreground hover:text-background`.
6. THE Design_System SHALL mendokumentasikan 6 ukuran Button: `default` (h-9), `sm` (h-8), `lg` (h-10), `icon` (size-9), `icon-sm` (size-8), `icon-lg` (size-10).
7. THE Design_System SHALL mendokumentasikan bahwa semua Button menggunakan `rounded-full` dan `cursor-pointer select-none relative overflow-hidden`.
8. WHEN Button dalam keadaan `disabled`, THE Button SHALL menampilkan `opacity-50` dan menonaktifkan pointer events.

---

### Persyaratan 8: Komponen UI — Marquee

**User Story:** Sebagai developer, saya ingin mengetahui implementasi komponen Marquee, agar saya dapat mereplikasi efek konten bergerak yang digunakan di beberapa section.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan komponen `Marquee` dengan prop `pauseOnHover`, `reverse`, dan CSS variable `--duration` untuk konfigurasi kecepatan.
2. THE Design_System SHALL mendokumentasikan keyframe CSS `marquee`: `translateX(0)` → `translateX(calc(-100% - var(--gap)))`.
3. THE Design_System SHALL mendokumentasikan penggunaan Marquee di section Membership: dua baris logo integrasi berlawanan arah dengan `[--duration:30s]` dan `opacity-40`.
4. THE Design_System SHALL mendokumentasikan fade mask pada sisi kiri dan kanan Marquee menggunakan `bg-linear-to-r from-cardbox` dan `bg-linear-to-l from-cardbox`.

---

### Persyaratan 9: Section — Navbar

**User Story:** Sebagai developer, saya ingin mendapatkan spesifikasi lengkap komponen Navbar, agar saya dapat mereplikasi navigasi floating dengan glassmorphism yang identik.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan Navbar sebagai elemen `fixed top-4 inset-x-0 mx-auto max-w-6xl px-2 md:px-12 z-100`.
2. THE Design_System SHALL mendokumentasikan inner container Navbar: `backdrop-blur-xl rounded-xl lg:rounded-full border border-[rgba(255,255,255,0.1)]`.
3. THE Design_System SHALL mendokumentasikan background gradient mask di atas Navbar: `fixed h-[88px] bg-[rgba(10,10,10,0.8)] backdrop-blur-sm [mask:linear-gradient(to_bottom,#000_20%,transparent_calc(100%-20%))]`.
4. THE Design_System SHALL mendokumentasikan nav links sebagai posisi `absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2` dengan gap antar link menggunakan `gap-1` dan style `text-sm text-foreground/70 hover:text-foreground`.
5. THE Design_System SHALL mendokumentasikan perilaku mobile Navbar: toggle menu dengan animasi height `h-14` → `h-[calc(100dvh-2rem)]` dan `overflow-hidden`.
6. WHEN menu mobile dibuka, THE Navbar SHALL mengunci scroll body dengan `document.body.style.overflow = 'hidden'`.
7. THE Design_System SHALL mendokumentasikan logo wordmark dengan efek `hover:drop-shadow-[0_0_8px_rgba(0,85,255,0.6)]`.

---

### Persyaratan 10: Section — Hero

**User Story:** Sebagai developer, saya ingin mendapatkan spesifikasi lengkap section Hero, agar saya dapat mereplikasi layout, animasi teks, dan dashboard preview yang identik.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan struktur section Hero: `pt-16 lg:pt-32 pb-4` dengan konten center-aligned.
2. THE Design_System SHALL mendokumentasikan badge hero menggunakan class `.badge-glow backdrop-blur-md` berbentuk `rounded-full` dengan elemen "New" label `bg-foreground text-background`.
3. THE Design_System SHALL mendokumentasikan animasi heading `h1` menggunakan pola blur-in per kata dengan stagger `delay: index * 0.05`.
4. THE Design_System SHALL mendokumentasikan kata "Performance" pada `h1` menggunakan efek shimmer gradient: `bg-linear-to-r from-primary via-blue-500 to-primary`.
5. THE Design_System SHALL mendokumentasikan animasi deskripsi paragraf dengan stagger `delay: 0.3 + index * 0.02`.
6. THE Design_System SHALL mendokumentasikan pasangan CTA button: Button `default` size `lg` ("Start for free") dan Button `outline` size `lg` ("Get demo").
7. THE Design_System SHALL mendokumentasikan wrapper dashboard preview: `rounded-2xl md:rounded-[32px] border border-foreground/10 bg-foreground/5 backdrop-blur-lg p-2` dengan inner `rounded-lg md:rounded-[24px] border border-foreground/10 bg-background`.
8. THE Design_System SHALL mendokumentasikan glow di atas dashboard: `absolute top-1/4 left-1/2 w-4/5 h-1/3 bg-primary/20 blur-[10rem] opacity-50`.
9. THE Design_System SHALL mendokumentasikan 4 `FloatingBadge` dengan posisi absolut berbeda, menggunakan Caveat font, animasi mengapung `y: [0, -10, 0]` dengan `repeat: Infinity`.
10. THE Design_System SHALL mendokumentasikan komponen `Dashboard` sebagai iframe simulasi menggunakan React dengan tampilan data dummy.

---

### Persyaratan 11: Section — Socials (Logo Marquee)

**User Story:** Sebagai developer, saya ingin mengetahui implementasi section Socials, agar saya dapat mereplikasi efek logo carousel berbasis GSAP.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan section Socials sebagai grid `grid-cols-3 max-w-3xl` dengan 6 logo per frame berukuran `h-16 md:h-20`.
2. THE Design_System SHALL mendokumentasikan teks label `"Works seamlessly with"` menggunakan gradient `from-white/10 via-white/70 to-white/10` dengan `bg-clip-text`, font heading, uppercase, tracking-wider.
3. THE Design_System SHALL mendokumentasikan mekanisme logo swap GSAP: setiap 3 detik, 6 logo di-exit dengan `y: -20, blur(10px)` → set ke batch berikutnya → re-entry dengan `y: 0, blur(0px)` stagger `0.05s`.
4. THE Design_System SHALL mendokumentasikan overlay hover "Meet our partners": `opacity-0 group-hover:opacity-100` dengan `backdrop-blur-[2px]`.
5. THE Design_System SHALL mendokumentasikan daftar 12 logo mitra: Ramp, Boom, OpenAI, Cash App, Scale, Vercel, Slack, Notion, Linear, Figma, Webflow, Monday.

---

### Persyaratan 12: Section — Difference

**User Story:** Sebagai developer, saya ingin mengetahui implementasi section Difference, agar saya dapat mereplikasi layout perbandingan dua kolom dengan divider animasi.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan layout dua kolom `grid lg:grid-cols-2 gap-16 lg:gap-28` dengan animasi masuk `scale: 0.95 → 1`.
2. THE Design_System SHALL mendokumentasikan item kolom kiri ("Other tools"): `bg-foreground/5 border border-foreground/5` dengan bullet `bg-red-500/70`.
3. THE Design_System SHALL mendokumentasikan item kolom kanan ("Avento"): `bg-primary/7.5 border border-primary/10` dengan bullet `bg-primary shadow-[0_0_8px_rgba(0,85,255,0.6)]`.
4. THE Design_System SHALL mendokumentasikan divider tengah: garis vertikal `bg-linear-to-b from-transparent via-primary/30 to-transparent` dengan ikon di tengah `size-14 border-2 border-primary/40 shadow-[0_0_30px_rgba(0,85,255,0.4)]` dan pulse animation `scale: [1, 1.4, 1]`.
5. WHEN item pada kolom Avento di-hover, THE item SHALL mengubah background ke `bg-primary/10` dan border ke `border-primary/20`.

---

### Persyaratan 13: Section — Workflow

**User Story:** Sebagai developer, saya ingin mengetahui implementasi section Workflow, agar saya dapat mereplikasi layout 3 langkah dengan nomor besar gradient.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan layout 3 kolom `grid md:grid-cols-3 gap-x-8 lg:gap-x-16`.
2. THE Design_System SHALL mendokumentasikan nomor step besar `text-[120px] md:text-[140px] font-bold` dengan gradient `bg-linear-to-b from-primary/40 to-primary/0 text-transparent bg-clip-text`.
3. THE Design_System SHALL mendokumentasikan panah konektor SVG (`/icons/arrow.svg`): tampil horizontal `hidden md:flex` di antara step, dan tampil vertikal `rotate-90 flex md:hidden` pada mobile.
4. THE Design_System SHALL mendokumentasikan glow latar belakang kanan atas: `absolute -right-1/4 size-1/3 bg-primary/10 blur-[8rem]`.

---

### Persyaratan 14: Section — Capabilities

**User Story:** Sebagai developer, saya ingin mengetahui implementasi section Capabilities, agar saya dapat mereplikasi bento grid layout dengan card ilustrasi.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan bento grid layout: `grid-cols-1 lg:grid-cols-12 gap-4 max-w-5xl` dengan pembagian kolom: card besar `lg:col-span-7`, card medium `lg:col-span-5`, dua card kecil `lg:col-span-4` masing-masing, dan kolom stats `lg:col-span-4`.
2. THE Design_System SHALL mendokumentasikan style card capability: `bg-cardbox rounded-xl lg:rounded-2xl p-8 overflow-hidden` dengan animasi whileInView stagger delay per card.
3. THE Design_System SHALL mendokumentasikan komponen `AnimatedTooltip` untuk avatar bertumpuk di card stats, menampilkan tooltip nama saat hover.
4. THE Design_System SHALL mendokumentasikan card stats menggunakan gradient text `bg-linear-to-r from-foreground to-foreground/70 text-transparent bg-clip-text` untuk nilai numerik.
5. THE Design_System SHALL mendokumentasikan ilustrasi card menggunakan `Image` dengan `object-contain object-center h-48 w-full`.

---

### Persyaratan 15: Section — Integrations

**User Story:** Sebagai developer, saya ingin mengetahui implementasi section Integrations, agar saya dapat mereplikasi visualisasi orbit lingkaran dengan ikon integrasi.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan struktur orbit: dua `div` konsentris `aspect-square rounded-full border-t border-foreground/5` dengan inner ring diskala `scale-90 inset-16`.
2. THE Design_System SHALL mendokumentasikan efek spin orbit saat hover `group`: `bg-linear-to-b from-primary/15 animate-spin duration-[3.5s] opacity-0 group-hover:opacity-100`, inner ring dengan `animationDirection: 'reverse'`.
3. THE Design_System SHALL mendokumentasikan 6 `IntegrationCard` sebagai `size-12 rounded-full border border-foreground/10 bg-background` yang diposisikan absolut di orbit luar dan dalam.
4. THE Design_System SHALL mendokumentasikan ikon pusat Avento sebagai `size-14` dengan `bg-primary/5` dan `border border-foreground/10`.
5. THE Design_System SHALL mendokumentasikan komponen `Particles` dengan `quantity: 100, ease: 10` dan warna `#525252` (desktop) / `#404040` (mobile).
6. THE Design_System SHALL mendokumentasikan dua glow latar: pojok kanan atas `bg-primary/5 blur-[8rem]` dan tengah `size-52 lg:size-80 bg-primary/10 blur-[8rem]`.

---

### Persyaratan 16: Section — Membership (Pricing)

**User Story:** Sebagai developer, saya ingin mengetahui implementasi section Membership, agar saya dapat mereplikasi pricing cards dengan toggle billing dan animasi harga.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan toggle billing cycle (Monthly/Yearly) menggunakan state React dengan komponen toggle `w-10 h-6 rounded-full bg-foreground/10` dan indicator `size-5 rounded-full bg-primary shadow-[0_0_10px_rgba(0,85,255,0.8)]`.
2. THE Design_System SHALL mendokumentasikan animasi transisi harga menggunakan `motion.span` dengan blur-in: `initial: { y: 20, opacity: 0, filter: 'blur(10px)' }` dan komponen `NumberFlow` untuk animasi angka.
3. THE Design_System SHALL mendokumentasikan pricing card popular: dekorasi top border `h-px bg-linear-to-r from-primary/0 via-primary/50 to-primary/0` dan glow `h-6 w-4/5 bg-primary blur-[3rem]`.
4. THE Design_System SHALL mendokumentasikan struktur pricing card: background `bg-cardbox rounded-xl lg:rounded-2xl p-5 lg:p-8`, badge "Most Popular" di kanan atas, harga dengan `text-5xl font-semibold`, list fitur dengan ikon Check berwarna `text-primary` (highlighted) atau `text-muted-foreground`.
5. THE Design_System SHALL mendokumentasikan card "Trusted Companies" dengan layout dua kolom: teks kiri dan double Marquee logo kanan dengan arah berlawanan.
6. THE Design_System SHALL mendokumentasikan indikator fitur highlighted: `text-foreground font-medium` dan ikon check `text-primary`.
7. THE Design_System SHALL mendokumentasikan label "2 months free" menggunakan font `font-handwriting` dengan ikon panah `curved-arrow.svg` di dekatnya.

---

### Persyaratan 17: Section — Wall of Love (Testimonial)

**User Story:** Sebagai developer, saya ingin mengetahui implementasi section Wall of Love, agar saya dapat mereplikasi carousel testimonial dengan animasi masuk/keluar.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan carousel testimonial menggunakan `AnimatePresence mode="wait"` dengan arah animasi `x: ±100, filter: blur(10px)` berdasarkan nilai `direction`.
2. THE Design_System SHALL mendokumentasikan auto-play carousel dengan `setInterval` 5 detik.
3. THE Design_System SHALL mendokumentasikan layout testimonial: avatar `size-20 rounded-full border-2 border-primary/20` dengan glow `bg-primary/20 rounded-full blur-xl` di belakang avatar.
4. THE Design_System SHALL mendokumentasikan container testimonial: `bg-cardbox rounded-2xl px-6 py-8 lg:p-12`.
5. THE Design_System SHALL mendokumentasikan tombol navigasi: `size-10 rounded-full bg-foreground/5 border border-foreground/10 hover:border-primary/30` dengan ikon `ChevronLeft`/`ChevronRight` berwarna `text-muted-foreground group-hover:text-primary`.

---

### Persyaratan 18: Section — CTA

**User Story:** Sebagai developer, saya ingin mengetahui implementasi section CTA, agar saya dapat mereplikasi layout full-width dengan efek grid background dan glow.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan grid background CTA: `linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)` dan `linear-gradient(90deg, ...)` dengan `backgroundSize: '48px 48px'`.
2. THE Design_System SHALL mendokumentasikan mask radial pada grid: `radial-gradient(ellipse 70% 50% at 50% 50%, transparent 40%, white 70%)` untuk menyembunyikan pinggiran grid.
3. THE Design_System SHALL mendokumentasikan glow pusat CTA: `w-1/2 h-3/4 bg-primary/20 blur-[6rem]` animasi `scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3]` dengan `repeat: Infinity, duration: 4`.
4. THE Design_System SHALL mendokumentasikan logo dengan animasi hover `whileHover: { scale: 1.05, rotate: [0, -5, 5, 0] }` dan glow `bg-primary/40 rounded-2xl blur-2xl`.
5. THE Design_System SHALL mendokumentasikan teks CTA menggunakan heading `text-3xl md:text-4xl lg:text-5xl font-medium` dengan gradient `from-foreground to-foreground/70`.

---

### Persyaratan 19: Section — Footer

**User Story:** Sebagai developer, saya ingin mengetahui implementasi section Footer, agar saya dapat mereplikasi layout footer dengan newsletter form dan navigasi link.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan top border footer: `h-px bg-linear-to-r from-foreground/0 via-foreground/20 to-foreground/0` dengan glow `w-1/2 h-4 bg-foreground/40 blur-[4rem]`.
2. THE Design_System SHALL mendokumentasikan grid footer: `grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16` dengan branding/newsletter `lg:col-span-4` dan link kolom `lg:col-span-6`.
3. THE Design_System SHALL mendokumentasikan form newsletter: `Input` dengan class `h-8.5 rounded-full px-4 bg-foreground/5 border-foreground/10 focus-visible:ring-0` berdampingan dengan `Button size="sm"`.
4. THE Design_System SHALL mendokumentasikan tiga kolom link footer: Product, Resources, Company, dengan heading `text-sm font-semibold` dan item `text-sm text-muted-foreground hover:text-foreground`.
5. THE Design_System SHALL mendokumentasikan bottom bar footer: `border-t border-foreground/5` dengan copyright kiri dan ikon sosial kanan dengan `opacity-60 hover:opacity-100`.
6. THE Design_System SHALL mendokumentasikan ikon sosial footer sebagai `Image` SVG dari `/icons/integrations/` dengan class `grayscale` berukuran `size-5` (umum) dan `size-4` (ikon X/Twitter).

---

### Persyaratan 20: Struktur File dan Konvensi Kode

**User Story:** Sebagai developer, saya ingin mengetahui struktur direktori dan konvensi kode yang digunakan, agar saya dapat mengorganisir proyek clone secara konsisten.

#### Kriteria Penerimaan

1. THE Design_System SHALL mendokumentasikan struktur direktori utama: `src/app/`, `src/components/global/`, `src/components/marketing/`, `src/components/ui/`, `src/constants/`, `src/styles/`, `public/fonts/`, `public/icons/`, `public/images/`.
2. THE Design_System SHALL mendokumentasikan konvensi penamaan: PascalCase untuk komponen React, camelCase untuk fungsi dan variabel, SCREAMING_SNAKE_CASE untuk konstanta data array.
3. THE Design_System SHALL mendokumentasikan penggunaan path alias `@/` yang dipetakan ke direktori `src/`.
4. THE Design_System SHALL mendokumentasikan pola barrel export melalui file `index.ts` di folder `constants/`.
5. THE Design_System SHALL mendokumentasikan utility function `cn()` dari `@/utils` sebagai wrapper `clsx` + `tailwind-merge` untuk class merging kondisional.
6. THE Design_System SHALL mendokumentasikan semua dependencies utama beserta versinya: Next.js 16.0.7, React 19.2.0, TypeScript 5, Tailwind CSS v4, motion (Framer Motion) 12.x, GSAP 3.13.0, next-themes 0.4.6, shadcn/ui (new-york style).
7. THE Design_System SHALL mendokumentasikan konfigurasi `components.json` shadcn/ui: `style: "new-york"`, `rsc: true`, `tsx: true`, `baseColor: "neutral"`.
