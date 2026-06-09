# Implementation Plan: Avento Design System

## Overview

Implementasi design system Avento secara inkremental — dimulai dari fondasi token CSS dan konfigurasi proyek, kemudian komponen global dan UI, dilanjutkan ke section marketing, dan diakhiri dengan test suite. Setiap tahap di-wire langsung ke komponen yang sudah ada sehingga tidak ada kode yang tergantung (orphaned).

---

## Tasks

- [ ] 1. Fondasi — Design Tokens dan Global CSS
  - [ ] 1.1 Konfigurasi `src/styles/globals.css` dengan semua design token
    - Tulis semua color token di dalam selector `.dark` (tidak ada `:root` overrides)
    - Definisikan `--background: #010104`, `--primary: #0055FF`, `--cardbox: #111112`, dan seluruh token warna sesuai spec
    - Tambahkan `--radius: 0.625rem` dan varian radius (sm, md, lg, xl) di dalam `.dark`
    - Definisikan `@theme inline` untuk font variables (`--font-base`, `--font-heading`, `--font-handwriting`)
    - Tambahkan global rule `h1,h2,h3,h4,h5,h6 { @apply font-heading; }` dan utility class `.title`, `.desc`
    - Tambahkan semua `@keyframes`: `background-shine`, `shimmer`, `marquee`, `marquee-vertical`, `rotate-border`
    - Definisikan CSS variables untuk animate: `--animate-background-shine`, `--animate-marquee`, `--animate-marquee-vertical`
    - Tambahkan class `.badge-glow` dan `.badge-minimal` dengan box-shadow values sesuai spec
    - Tambahkan class `.rotating-border` dengan pseudo-elements `::before` dan `::after`
    - Definisikan token sidebar lengkap di `.dark`
    - _Requirements: 1.1–1.11, 2.5, 2.6, 3.1, 3.2, 6.5–6.9_

  - [ ]* 1.2 Snapshot test untuk CSS design tokens
    - Tulis test yang membaca `src/styles/globals.css` dan assert nilai token utama: `--primary: #0055FF`, `--background: #010104`, `--cardbox: #111112`
    - Assert keyframe `background-shine` dan `shimmer` ada dalam file
    - Assert `badge-glow` dan `badge-minimal` class definitions ada
    - _Requirements: 1.1, 1.3, 1.4, 6.6, 6.7_

  - [ ] 1.3 Setup font exports di `src/constants/index.ts`
    - Export `heading` (Satoshi local font, 6 weights, variable `--font-heading`)
    - Export `base` (Inter Google Font, variable `--font-base`)
    - Export `handwriting` (Caveat Google Font, weights 400/500/600/700, variable `--font-handwriting`)
    - _Requirements: 2.1, 2.2, 2.3, 2.8_

  - [ ] 1.4 Konfigurasi `src/app/layout.tsx` — root layout dan font setup
    - Apply ketiga font variables (`base.variable`, `heading.variable`, `handwriting.variable`) ke `<body>`
    - Tambahkan class `font-base antialiased dark` ke `<body>`
    - Pastikan `<html>` selalu mendapatkan class `dark` (hardcoded)
    - Setup metadata dan `next-themes` provider
    - _Requirements: 2.7, 1.1 (dark-only tokens)_

- [ ] 2. Komponen Global — Layout dan Animasi
  - [ ] 2.1 Implementasi `src/components/global/wrapper.tsx`
    - Tulis komponen `Wrapper` dengan class `w-full mx-auto max-w-7xl px-4 md:px-8 lg:px-12 xl:px-16`
    - Dukung prop `className` yang dimerge via `cn()`
    - _Requirements: 3.3_

  - [ ] 2.2 Implementasi `src/hooks/useIsMobile.ts`
    - Tulis hook `useIsMobile()` yang mendeteksi viewport mobile
    - Default ke `true` saat SSR (window tidak tersedia) untuk mencegah FOUC
    - _Requirements: 4.7_

  - [ ] 2.3 Implementasi `src/components/global/container.tsx`
    - Tulis komponen `Container` dengan 11 preset animasi sesuai tabel initial states di design doc
    - Implementasi prop `animation`, `delay`, `duration`, `words`, `once`, `threshold`
    - Gunakan `useIsMobile()` hook — render static `div` tanpa motion pada mobile
    - Implementasi mode `words={true}` untuk word-by-word blur-in animation dengan stagger
    - Semua preset animate ke `{ opacity: 1, y: 0, x: 0, scale: 1, rotate: 0, filter: "blur(0px)" }` dengan easing `[0.22, 0.61, 0.36, 1]`
    - _Requirements: 4.6, 4.7_

  - [ ]* 2.4 Write unit tests untuk `Container` mobile behavior
    - Mock `useIsMobile` → `true`, assert render static `div` (tidak ada motion wrapper)
    - Mock `useIsMobile` → `false`, assert motion wrapper dirender
    - _Requirements: 4.7_

  - [ ] 2.5 Implementasi `src/components/global/background.tsx`
    - Render absolute glow: `top-0 inset-x-0 w-1/4 h-1/4 blur-[8rem] bg-primary/30`
    - Render dot-grid dengan inline style: `radial-gradient(circle, rgba(255,255,255,0.1) 1.35px, transparent 1.35px)`, `backgroundSize: '24px 24px'`, mask elips
    - Pastikan `WebkitMaskImage` juga di-set (vendor prefix)
    - _Requirements: 6.2, 6.3_

  - [ ] 2.6 Implementasi `src/components/global/loading-screen.tsx`
    - Tulis GSAP timeline dengan urutan tepat sesuai design doc (8 langkah: set overlay → set progressBar → set logo → set progressFill → to progressBar → to logo concurrent → to progressFill concurrent → to overlay exit)
    - Guard dengan early return jika refs null
    - `onComplete` → `setIsLoading(false)`, render `null` saat `!isLoading`
    - Cleanup timeline di `useEffect` return
    - _Requirements: 5.1_

  - [ ] 2.7 Implementasi `src/components/global/flare-cursor.tsx`
    - Render fixed `div` `14×14px`, `hidden lg:block` (hidden on mobile)
    - GSAP follow mouse: `duration: 0.5, ease: "power2.out"`
    - `mousedown` → scale 0.9 `ease: "back.out(3)"`, `mouseup` → scale 1 `ease: "elastic.out(1, 0.3)"`
    - Hover interactive element → scale 1.4, leave → scale 1
    - _Requirements: 5.3, 5.4, 5.5_

- [ ] 3. Komponen UI — Button dan SectionBadge
  - [ ] 3.1 Implementasi `src/components/ui/button.tsx` dengan CVA
    - Tulis `buttonVariants` menggunakan `class-variance-authority`
    - Base classes: `rounded-full cursor-pointer select-none relative overflow-hidden`
    - 9 variant: `default` (gradient bg-linear-to-r + bg-size animate), `destructive`, `outline` (border + backdrop-blur-lg), `secondary` (bg-neutral-800), `ghost`, `link`, `stroke`, `white` (hover:bg-primary), `shimmer`
    - 6 size: `default` (h-9), `sm` (h-8), `lg` (h-10), `icon` (size-9), `icon-sm` (size-8), `icon-lg` (size-10)
    - Wrap children dalam `<span className="relative z-10 flex items-center justify-center gap-2">`
    - `disabled` → `opacity-50 pointer-events-none`
    - _Requirements: 7.1–7.8_

  - [ ]* 3.2 Write property test untuk `buttonVariants` (Property 1)
    - **Property 1: Button Variant Class Mapping**
    - Import `fc` dari `fast-check` dan `buttonVariants` dari `@/components/ui/button`
    - Generate semua 9 variants dan 6 sizes menggunakan `fc.constantFrom`
    - Assert result selalu `typeof "string"` dan `length > 0` untuk semua 54 kombinasi
    - Assert varian-specific classes: `default` mengandung `bg-linear-to-r`, `outline` mengandung `backdrop-blur-lg`
    - Assert size-specific classes: `lg` mengandung `h-10`, `sm` mengandung `h-8`
    - `numRuns: 200`
    - **Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6**

  - [ ]* 3.3 Write unit tests untuk Button `disabled` state
    - Render `Button disabled` dan assert class `opacity-50` dan `pointer-events-none` ada
    - _Requirements: 7.8_

  - [ ] 3.4 Implementasi `src/components/ui/section-badge.tsx`
    - Render sebagai `motion.div` dengan `whileInView` fadeUp
    - Inner text menggunakan `bg-[linear-gradient(110deg,#a3a3a3,45%,#fafafa,55%,#a3a3a3)] bg-size-[250%_100%] bg-clip-text animate-background-shine text-transparent`
    - Container: `shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.15),_0_0_0_1px_rgba(255,255,255,0.05)]`
    - Absolute top glow: `h-1.5 w-4/5 mx-auto bg-primary blur-lg`
    - _Requirements: 6.9_

  - [ ]* 3.5 Write snapshot test untuk `SectionBadge`
    - Render `SectionBadge` dengan title prop dan ambil snapshot
    - Assert output mengandung `animate-background-shine` dan text title
    - _Requirements: 6.9_

- [ ] 4. Komponen UI — Marquee, AnimatedTooltip, Particles
  - [ ] 4.1 Implementasi `src/components/ui/marquee.tsx`
    - Tulis komponen dengan props: `reverse`, `pauseOnHover`, `vertical`, `repeat` (default 4)
    - Render `repeat` copies dari children dengan class `animate-marquee` atau `animate-marquee-vertical`
    - `pauseOnHover` → tambahkan `group-hover:[animation-play-state:paused]`
    - CSS var `--duration` dikontrol dari parent via Tailwind arbitrary value `[--duration:30s]`
    - _Requirements: 8.1, 8.2_

  - [ ]* 4.2 Write unit tests untuk Marquee `repeat` prop
    - Render `Marquee repeat={3}` dengan satu child, assert render 3 container child
    - _Requirements: 8.1_

  - [ ] 4.3 Verifikasi dan pastikan `AnimatedTooltip` tersedia di `src/components/ui/`
    - Komponen harus menampilkan avatar bertumpuk dengan tooltip name on hover
    - Digunakan di Capabilities stats card
    - _Requirements: 14.3_

  - [ ] 4.4 Verifikasi dan pastikan `Particles` tersedia di `src/components/ui/`
    - Pastikan props `quantity`, `ease`, `color`, `vx`, `vy` berfungsi
    - Digunakan di section Integrations dengan `quantity={100} ease={10}`
    - _Requirements: 15.5_

- [ ] 5. Checkpoint — Fondasi dan Komponen Dasar
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Marketing Sections — Navbar dan Hero
  - [ ] 6.1 Implementasi `src/components/marketing/navbar.tsx`
    - Struktur: `fixed top-4 inset-x-0 mx-auto max-w-6xl px-2 md:px-12 z-100`
    - Inner container: `backdrop-blur-xl rounded-xl lg:rounded-full border border-[rgba(255,255,255,0.1)]`
    - Logo dengan `hover:drop-shadow-[0_0_8px_rgba(0,85,255,0.6)]`
    - Nav links: posisi `absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`, gap `gap-1`, style `text-sm text-foreground/70 hover:text-foreground`
    - Background gradient mask: `fixed h-[88px] bg-[rgba(10,10,10,0.8)] backdrop-blur-sm [mask:linear-gradient(to_bottom,#000_20%,transparent_calc(100%-20%))]`
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.7_

  - [ ] 6.2 Implementasi `src/components/marketing/mobile-menu.tsx` dan mobile navbar behavior
    - Toggle height `h-14` → `h-[calc(100dvh-2rem)]` via `overflow-hidden`
    - `document.body.style.overflow = 'hidden'` saat menu dibuka, restore di `useEffect` cleanup
    - Render `MobileMenu` component di bawah header row
    - _Requirements: 9.5, 9.6_

  - [ ] 6.3 Implementasi `src/components/marketing/hero.tsx`
    - Layout: `pt-16 lg:pt-32 pb-4`
    - Hero badge: `.badge-glow backdrop-blur-md rounded-full` dengan "New" pill `bg-foreground text-background`
    - `h1` dengan blur-in per kata, stagger `delay: index * 0.05`; kata "Performance" menggunakan shimmer gradient `from-primary via-blue-500 to-primary`
    - Deskripsi `<p>` blur-in per kata, stagger `delay: 0.3 + index * 0.02`
    - CTA buttons: `Button default size="lg"` + `Button outline size="lg"`
    - Dashboard preview wrapper dengan outer/inner borders dan backdrop-blur
    - Glow di belakang dashboard: `absolute top-1/4 left-1/2 w-4/5 h-1/3 bg-primary/20 blur-[10rem] opacity-50`
    - Dashboard entrance animation: `initial: { opacity: 0, filter: "blur(20px)", y: 30 }`, `ease: [0.16, 1, 0.3, 1]`, `delay: 0.7`
    - Fade-out gradient: `absolute inset-x-0 bottom-0 z-20 h-3/4 bg-linear-to-t from-background to-background/0 from-10%`
    - 4 `FloatingBadge` dengan posisi absolut berbeda, Caveat font, `y: [0, -10, 0] repeat: Infinity`, durasi `3 + index`
    - _Requirements: 10.1–10.9, 4.1, 4.4, 6.4_

  - [ ] 6.4 Implementasi `src/components/marketing/dashboard.tsx`
    - Render tampilan data dummy sebagai simulasi iframe dashboard
    - _Requirements: 10.10_

- [ ] 7. Marketing Sections — Socials dan Difference
  - [ ] 7.1 Implementasi `src/components/marketing/socials.tsx`
    - Layout: `grid grid-cols-3 max-w-3xl mx-auto`, tampil 6 logo dari 12 total
    - Label: gradient `from-white/10 via-white/70 to-white/10`, font-heading, uppercase, tracking-wider
    - GSAP logo swap setiap 3 detik: exit phase `y: -20, blur(10px), ease: power2.in` stagger `0.05s` → set state → re-entry `y: 0, blur(0px), ease: power2.out` stagger `0.05s`
    - Cleanup interval di `useEffect` return (`clearInterval`)
    - Hover overlay `opacity-0 group-hover:opacity-100 backdrop-blur-[2px]` dengan "Meet our partners"
    - _Requirements: 11.1–11.5, 5.2_

  - [ ] 7.2 Implementasi `src/components/marketing/difference.tsx`
    - Grid: `grid lg:grid-cols-2 gap-16 lg:gap-28`, entrance `scale: 0.95 → 1` ease `[0.16, 1, 0.3, 1]`
    - Kolom kiri: `bg-foreground/5 border border-foreground/5`, bullet `bg-red-500/70`
    - Kolom kanan: `bg-primary/7.5 border border-primary/10 hover:bg-primary/10 hover:border-primary/20`, bullet `bg-primary shadow-[0_0_8px_rgba(0,85,255,0.6)]`
    - Divider tengah: garis vertikal gradient + ikon center `border-2 border-primary/40 shadow-[0_0_30px_rgba(0,85,255,0.4)]` + pulse ring `scale: [1, 1.4, 1]`
    - _Requirements: 12.1–12.5_

- [ ] 8. Marketing Sections — Workflow, Capabilities, Integrations
  - [ ] 8.1 Implementasi `src/components/marketing/workflow.tsx`
    - Grid: `grid grid-cols-1 md:grid-cols-3 gap-y-16 md:gap-y-8 gap-x-8 lg:gap-x-16`
    - Nomor step: `text-[120px] md:text-[140px] font-bold leading-none bg-linear-to-b from-primary/40 to-primary/0 text-transparent bg-clip-text`
    - Connector SVG (`/icons/arrow.svg`): `hidden md:flex` desktop horizontal, `flex md:hidden rotate-90` mobile vertical
    - Background glow: `absolute -z-10 top-0 -right-1/4 size-1/3 bg-primary/10 rounded-full blur-[8rem]`
    - _Requirements: 13.1–13.4_

  - [ ] 8.2 Implementasi `src/components/marketing/capibilities.tsx`
    - Bento grid: `grid-cols-1 lg:grid-cols-12 gap-4 mt-12 max-w-5xl mx-auto`
    - Pembagian kolom: Client Hub `lg:col-span-7`, Project Mgmt `lg:col-span-5`, Invoices/Tasks masing-masing `lg:col-span-4`, Stats `lg:col-span-4`
    - Card style: `bg-cardbox rounded-xl lg:rounded-2xl p-8 overflow-hidden`, `whileInView` stagger `delay: 0.4 + index * 0.1`
    - Stats card: `AnimatedTooltip` avatars + gradient text value (bg-linear-to-r from-foreground to-foreground/70)
    - Ilustrasi card: `Image` dengan `object-contain object-center h-48 w-full`
    - _Requirements: 14.1–14.5_

  - [ ] 8.3 Implementasi `src/components/marketing/integrations.tsx`
    - Orbit outer dan inner ring: `aspect-square rounded-full border-t border-foreground/5` dengan inner `inset-16 scale-90`
    - Hover spin: `animate-spin duration-[3.5s] bg-linear-to-b from-primary/15 opacity-0 group-hover:opacity-100`, inner ring `animationDirection: 'reverse'`
    - 6 `IntegrationCard`: `size-12 rounded-full border border-foreground/10 bg-background` diposisikan absolut
    - Center Avento icon: `size-14 bg-primary/5`
    - `Particles` dengan `quantity={100} ease={10} color={isMobile ? "#404040" : "#525252"}`
    - Dua background glow sesuai spec
    - _Requirements: 15.1–15.6_

- [ ] 9. Marketing Sections — Membership, Wall of Love, CTA, Footer
  - [ ] 9.1 Implementasi `src/components/marketing/membership.tsx`
    - Billing toggle: track `w-10 h-6 rounded-full bg-foreground/10`, indicator `size-5 bg-primary shadow-[0_0_10px_rgba(0,85,255,0.8)]`
    - Label "2 months free" dengan `font-handwriting` + `curved-arrow.svg`
    - Price display: `NumberFlow` untuk animasi angka + `motion.span` blur-in saat `billingCycle` berubah
    - Popular card decorations: top border gradient via-primary/50, glow `h-6 w-4/5 bg-primary blur-[3rem]`
    - Feature list: highlighted `text-foreground font-medium` + `Check text-primary`, normal `text-muted-foreground`
    - "Trusted Companies" card: double Marquee `[--duration:30s] opacity-40` berlawanan arah, fade masks `from-cardbox`
    - _Requirements: 16.1–16.7, 8.3, 8.4_

  - [ ]* 9.2 Write property test untuk pricing billing cycle selection (Property 2)
    - **Property 2: Pricing Billing Cycle Selection**
    - Generate `fc.record({ monthly: fc.float({ min: 0, max: 9999 }), yearly: fc.float({ min: 0, max: 9999 }) })` dan `fc.constantFrom("monthly", "yearly")`
    - Assert `prices[cycle]` === selected value
    - Assert jika `prices.monthly !== prices.yearly` maka selected tidak sama dengan nilai cycle lain
    - `numRuns: 500`
    - **Validates: Requirements 16.1, 16.2**

  - [ ] 9.3 Implementasi `src/components/marketing/wall-of-love.tsx`
    - `AnimatePresence mode="wait"` dengan carousel variants: `enter/center/exit` menggunakan `x: ±100` dan `filter: blur(10px)` berdasarkan `direction`
    - Auto-play `setInterval(5000)`, cleanup di `useEffect`
    - Avatar: `size-20 rounded-full border-2 border-primary/20` + glow `bg-primary/20 rounded-full blur-xl`
    - Container: `bg-cardbox rounded-2xl px-6 py-8 lg:p-12`
    - Nav buttons: `size-10 rounded-full bg-foreground/5 border border-foreground/10 hover:border-primary/30`
    - _Requirements: 17.1–17.5_

  - [ ]* 9.4 Write property test untuk carousel index wrapping (Property 3)
    - **Property 3: Carousel Direction-Index Invariant**
    - Ekstrak/tulis helper pure functions `nextIndex(current, length)` dan `prevIndex(current, length)`
    - Generate `fc.integer({ min: 1, max: 100 })` (length N) dan `fc.integer({ min: 0, max: 99 })` (raw idx)
    - Assert next dan prev selalu dalam range `[0, N-1]`
    - Assert round-trip: `prevIndex(nextIndex(idx, N), N) === idx` ketika `N > 1`
    - `numRuns: 500`
    - **Validates: Requirements 17.1, 17.2**

  - [ ] 9.5 Implementasi `src/components/marketing/cta.tsx`
    - Grid background: `linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)` + `linear-gradient(90deg, ...)` dengan `backgroundSize: '48px 48px'`
    - Mask radial grid: `radial-gradient(ellipse 70% 50% at 50% 50%, transparent 40%, white 70%)`
    - Center glow animasi: `scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3]`, `repeat: Infinity, duration: 4`
    - Logo hover: `whileHover={{ scale: 1.05, rotate: [0, -5, 5, 0] }}` + glow `bg-primary/40 rounded-2xl blur-2xl`
    - Teks: `text-3xl md:text-4xl lg:text-5xl font-medium` gradient `from-foreground to-foreground/70`
    - _Requirements: 18.1–18.5_

  - [ ] 9.6 Implementasi `src/components/marketing/footer.tsx`
    - Top border: `h-px bg-linear-to-r from-foreground/0 via-foreground/20 to-foreground/0` + glow `w-1/2 h-4 bg-foreground/40 blur-[4rem]`
    - Grid: `grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16`, branding `lg:col-span-4`, link kolom `lg:col-span-6`
    - Newsletter: `Input` dengan `h-8.5 rounded-full px-4 bg-foreground/5 border-foreground/10 focus-visible:ring-0` + `Button size="sm"`
    - Tiga kolom link: Product, Resources, Company
    - Bottom bar: `border-t border-foreground/5`, copyright kiri, social icons kanan `opacity-60 hover:opacity-100 grayscale`
    - Social icons sebagai `Image` SVG dari `/icons/integrations/`, `size-5` (umum), `size-4` (X/Twitter)
    - _Requirements: 19.1–19.6_

  - [ ]* 9.7 Write snapshot test untuk Footer link columns
    - Render `Footer` dan ambil snapshot
    - Assert tiga kolom (Product, Resources, Company) ada dalam output
    - _Requirements: 19.4_

- [ ] 10. Checkpoint — Marketing Sections
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 11. Wiring — Page Composition dan Providers
  - [ ] 11.1 Setup `src/components/global/providers.tsx`
    - Wrap `ThemeProvider` dari `next-themes` sebagai `"use client"` component
    - _Requirements: 20.6_

  - [ ] 11.2 Konfigurasi `src/app/(marketing)/layout.tsx`
    - Susun `Navbar` + children + `Footer`
    - Render `Background` sebagai background layer
    - _Requirements: 20.1_

  - [ ] 11.3 Konfigurasi `src/app/(marketing)/page.tsx`
    - Susun semua marketing sections dalam urutan: Hero → Socials → Difference → Workflow → Capabilities → Integrations → Membership → Wall of Love → CTA
    - Setiap section menggunakan vertical rhythm `py-16 lg:py-24` kecuali Hero (`pt-16 lg:pt-32 pb-4`) dan CTA (`py-16 lg:pt-24`)
    - _Requirements: 3.5_

  - [ ] 11.4 Update root layout `src/app/layout.tsx`
    - Mount `LoadingScreen` dan `FlareCursor` di root layout
    - Mount `Providers` wrapper
    - _Requirements: 20.1_

- [ ] 12. Testing — Setup dan Unit Tests
  - [ ] 12.1 Setup Vitest + `@testing-library/react` + `fast-check`
    - Buat atau update `vitest.config.ts` dengan `jsdom` environment
    - Install `fast-check`, `@testing-library/react`, `@testing-library/jest-dom` jika belum ada
    - Buat file setup `src/__tests__/setup.ts` atau sesuai konvensi proyek
    - _Requirements: 20.6 (stack dependencies)_

  - [ ] 12.2 Konsolidasikan semua property tests dan unit tests ke direktori `src/__tests__/`
    - Pastikan semua file test yang ditulis di subtask sebelumnya (3.2, 3.3, 3.5, 4.2, 9.2, 9.4, 9.7, 1.2) ter-import dan berjalan
    - Jalankan `vitest --run` dan pastikan semua test pass
    - _Requirements: semua property-related requirements_

- [ ] 13. Final Checkpoint — Semua Tests Pass
  - Ensure all tests pass, ask the user if questions arise.

---

## Notes

- Tasks bertanda `*` bersifat opsional dan dapat dilewati untuk MVP yang lebih cepat
- Setiap task mereferensikan persyaratan spesifik untuk traceability
- Checkpoint memastikan validasi inkremental di setiap tahap
- Property tests (Property 1, 2, 3) memvalidasi correctness properties untuk `buttonVariants`, pricing cycle, dan carousel index arithmetic menggunakan `fast-check`
- Unit tests memvalidasi contoh spesifik dan edge cases
- Snapshot tests memvalidasi CSS token values dan component rendering
- Semua CSS token hanya ada di selector `.dark` — tidak ada `:root` overrides
- `<html>` selalu mendapatkan class `dark` secara hardcoded; tidak ada light mode

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.3"] },
    { "id": 1, "tasks": ["1.2", "1.4", "2.1", "2.2"] },
    { "id": 2, "tasks": ["2.3", "2.5", "2.6", "2.7", "3.1"] },
    { "id": 3, "tasks": ["2.4", "3.2", "3.3", "3.4", "4.1"] },
    { "id": 4, "tasks": ["3.5", "4.2", "4.3", "4.4"] },
    { "id": 5, "tasks": ["6.1", "6.4", "7.2", "8.1"] },
    { "id": 6, "tasks": ["6.2", "6.3", "7.1", "8.2", "8.3"] },
    { "id": 7, "tasks": ["9.1", "9.3", "9.5", "9.6"] },
    { "id": 8, "tasks": ["9.2", "9.4", "9.7"] },
    { "id": 9, "tasks": ["11.1", "11.2", "11.3"] },
    { "id": 10, "tasks": ["11.4"] },
    { "id": 11, "tasks": ["12.1"] },
    { "id": 12, "tasks": ["12.2"] }
  ]
}
```
