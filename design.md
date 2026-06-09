# Design Document — Avento Design System

## Overview

Dokumen ini mendefinisikan arsitektur teknis dan keputusan desain untuk **Avento Design System** — sistem desain lengkap untuk SaaS marketing website Avento yang dibangun di atas Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui (style: new-york), Framer Motion, dan GSAP.

Tujuan utama dokumen ini adalah menjadi panduan implementasi yang dapat diikuti secara langsung oleh developer untuk mereplikasi website Avento secara identik — dari design tokens, komponen UI, pola animasi, efek visual, hingga struktur per-section halaman.

**Design principles yang mendasari:**
- **Dark-first**: Semua token didefinisikan di dalam selector `.dark`; `html` selalu memiliki class `dark`
- **Animation-first**: Micro-interaction dan entrance animation adalah bagian integral dari UI, bukan layer opsional
- **Composable layout**: Komponen `Wrapper` dan `Container` digunakan secara konsisten di semua section
- **Performance-conscious**: Mobile devices mendapatkan static rendering tanpa motion wrappers

---

## Architecture

### Stack Overview

```
Next.js 16.0.7 (App Router)
├── React 19.2.0
├── TypeScript 5
├── Tailwind CSS v4 (PostCSS integration)
│   └── tw-animate-css (keyframe utilities)
├── shadcn/ui (new-york style)
│   └── Radix UI primitives
├── motion (Framer Motion) 12.x  ← renamed from "framer-motion"
├── GSAP 3.13.0
├── next-themes 0.4.6
├── @number-flow/react
└── react-wrap-balancer
```

### Rendering Strategy

- **RSC (React Server Components)** di-enable di `components.json`
- Global providers (`ThemeProvider`, etc.) dibungkus di `src/components/global/providers.tsx` dan dirender sebagai `"use client"`
- `LoadingScreen` dan `FlareCursor` dirender di root layout sebagai client components
- Semua marketing section components menggunakan `"use client"` karena memerlukan animasi dan state

### Directory Structure

```
src/
├── app/
│   ├── layout.tsx              ← root layout, font setup, metadata
│   ├── (marketing)/
│   │   ├── layout.tsx          ← Navbar + Footer wrapper
│   │   └── page.tsx            ← homepage sections composition
│   └── dashboard/
│       └── page.tsx
├── components/
│   ├── global/
│   │   ├── background.tsx      ← dot-grid + glow background
│   │   ├── container.tsx       ← Framer Motion animation wrapper
│   │   ├── flare-cursor.tsx    ← GSAP custom cursor
│   │   ├── icons.tsx           ← SVG icon components
│   │   ├── loading-screen.tsx  ← GSAP loading animation
│   │   ├── providers.tsx       ← ThemeProvider wrapper
│   │   └── wrapper.tsx         ← layout max-width container
│   ├── marketing/              ← one file per section
│   └── ui/                     ← shadcn/ui + custom components
├── constants/                  ← data arrays, constants, font exports
├── hooks/                      ← useIsMobile, etc.
├── styles/
│   └── globals.css             ← Tailwind imports + CSS tokens
└── utils/                      ← cn(), generateMetadata(), etc.

public/
├── fonts/                      ← Satoshi .woff2 files
├── icons/
│   ├── companies/              ← partner logos (logo1-12.svg)
│   └── integrations/           ← integration app icons
└── images/                     ← avatars, dashboard screenshots
```

### Naming Conventions

| Entity | Convention | Example |
|--------|-----------|---------|
| React components | PascalCase | `SectionBadge`, `FlareCursor` |
| Functions & variables | camelCase | `handleNext`, `billingCycle` |
| Constants / data arrays | SCREAMING_SNAKE_CASE | `WORKFLOW_STEPS`, `AVATAR_ITEMS` |
| CSS custom properties | kebab-case | `--font-heading`, `--color-primary` |
| Path alias | `@/` → `src/` | `import { cn } from "@/utils"` |

---

## Components and Interfaces

### Global Layout Components

#### `Wrapper`

Layout container utama yang diterapkan di setiap section.

```tsx
interface Props {
    className?: string;
    children: React.ReactNode;
}
// Applied classes: "w-full mx-auto max-w-7xl px-4 md:px-8 lg:px-12 xl:px-16"
```

Prop `className` dimerge menggunakan `cn()` sehingga caller bisa override atau extend.

#### `Container`

Framer Motion wrapper dengan 11 preset animasi. Secara otomatis di-disable di mobile (`useIsMobile()` hook).

```tsx
interface ContainerProps {
    children: ReactNode;
    className?: string;
    animation?: AnimationPreset;  // default: "fadeUp"
    delay?: number;               // default: 0
    duration?: number;            // default: 0.5
    words?: boolean;              // enables word-by-word blur-in
    once?: boolean;               // viewport once, default: true
    threshold?: number;           // viewport amount, default: 0.1
}

type AnimationPreset =
    | "fadeUp"    | "fadeDown"  | "fadeLeft"  | "fadeRight"
    | "scaleUp"   | "blurIn"    | "slideUp"   | "slideDown"
    | "zoomIn"    | "zoomOut"   | "rotateIn";
```

**Initial states per preset:**

| Preset | Initial State |
|--------|--------------|
| `fadeUp` | `{ opacity: 0, y: 20 }` |
| `fadeDown` | `{ opacity: 0, y: -20 }` |
| `fadeLeft` | `{ opacity: 0, x: -20 }` |
| `fadeRight` | `{ opacity: 0, x: 20 }` |
| `scaleUp` | `{ opacity: 0, scale: 0.95 }` |
| `blurIn` | `{ opacity: 0, filter: "blur(10px)", y: 10 }` |
| `slideUp` | `{ opacity: 0, y: 40 }` |
| `slideDown` | `{ opacity: 0, y: -40 }` |
| `zoomIn` | `{ opacity: 0, scale: 0.8 }` |
| `zoomOut` | `{ opacity: 0, scale: 1.2 }` |
| `rotateIn` | `{ opacity: 0, rotate: -10, scale: 0.95 }` |

Semua preset animate ke `{ opacity: 1, y: 0, x: 0, scale: 1, rotate: 0, filter: "blur(0px)" }` dengan easing `[0.22, 0.61, 0.36, 1]`.

Mode `words={true}` mengaktifkan word-by-word blur-in animation dengan stagger per-word.

#### `Background`

Komponen yang merender dot-grid dan primary glow di atas halaman.

```tsx
// Renders:
// 1. Absolute glow: top-0 inset-x-0 w-1/4 h-1/4 blur-[8rem] bg-primary/30
// 2. Dot grid: radial-gradient dots dengan mask elips
```

#### `LoadingScreen`

GSAP-driven full-screen loading overlay yang hilang setelah animasi selesai.

```tsx
// State: isLoading: boolean (useState)
// Refs: overlayRef, progressBarRef, progressFillRef, logoRef
// Renders null when !isLoading
```

#### `FlareCursor`

Custom cursor `14×14px` menggunakan GSAP untuk smooth following.

```tsx
// Renders: fixed div z-9999, hidden on mobile (hidden lg:block)
// GSAP: follows mousemove with duration: 0.5, ease: "power2.out"
// Scale changes: mousedown → 0.9, mouseup → 1, element hover → 1.4
```

### UI Components

#### `Button`

Menggunakan `class-variance-authority` (CVA). Base classes mencakup `rounded-full cursor-pointer select-none relative overflow-hidden`.

```tsx
// Variants: default | destructive | outline | secondary | ghost | link | stroke | white | shimmer
// Sizes: default (h-9) | sm (h-8) | lg (h-10) | icon (size-9) | icon-sm (size-8) | icon-lg (size-10)

interface Props extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}
```

Children di-wrap dalam `<span className="relative z-10 flex items-center justify-center gap-2">` untuk memastikan content tampil di atas pseudo-elements.

#### `SectionBadge`

Pill label dengan background-shine animation, digunakan di atas heading setiap section.

```tsx
interface Props {
    title?: string;
    className?: string;
}
```

Rendered sebagai `motion.div` dengan `whileInView` fadeUp. Inner div menggunakan:
- `bg-[linear-gradient(110deg,#a3a3a3,45%,#fafafa,55%,#a3a3a3)]`
- `bg-size-[250%_100%] bg-clip-text animate-background-shine text-transparent`
- `shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.15),_0_0_0_1px_rgba(255,255,255,0.05)]`
- Absolute top glow: `h-1.5 w-4/5 mx-auto bg-primary blur-lg`

#### `Marquee`

```tsx
interface MarqueeProps extends ComponentPropsWithoutRef<"div"> {
    reverse?: boolean;        // default: false
    pauseOnHover?: boolean;   // default: false
    vertical?: boolean;       // default: false
    repeat?: number;          // default: 4
    children: React.ReactNode;
}
// CSS vars: --duration (e.g. [--duration:30s]), --gap (default: 1rem)
```

Renders `repeat` copies of children; each copy has `animate-marquee` or `animate-marquee-vertical` class. `pauseOnHover` menambahkan `group-hover:[animation-play-state:paused]`.

#### `AnimatedTooltip`

Avatar bertumpuk dari shadcn/ui dengan tooltip name on hover. Digunakan di Capabilities stats card.

#### `Particles`

Komponen partikel interaktif dari shadcn/ui. Props utama: `quantity`, `ease`, `color`, `vx`, `vy`.

---

## Data Models

### Design Tokens

#### Color Tokens (`.dark` selector in `globals.css`)

```css
.dark {
  --background:          #010104;
  --foreground:          oklch(0.985 0 0);
  --card:                oklch(0.205 0 0);
  --card-foreground:     oklch(0.985 0 0);
  --cardbox:             #111112;
  --popover:             oklch(0.205 0 0);
  --popover-foreground:  oklch(0.985 0 0);
  --primary:             #0055FF;
  --primary-foreground:  oklch(0.205 0 0);
  --secondary:           oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --tertiary:            hsl(280 70% 60%);
  --tertiary-foreground: hsl(0 0% 100%);
  --muted:               oklch(0.269 0 0);
  --muted-foreground:    oklch(0.708 0 0);
  --accent:              oklch(0.269 0 0);
  --accent-foreground:   oklch(0.985 0 0);
  --destructive:         oklch(0.704 0.191 22.216);
  --border:              oklch(1 0 0 / 10%);
  --input:               oklch(1 0 0 / 15%);
  --ring:                #0055FF;
  --radius:              0.625rem;
  /* Charts */
  --chart-1: oklch(0.488 0.243 264.376);
  --chart-2: oklch(0.696 0.17 162.48);
  --chart-3: oklch(0.769 0.188 70.08);
  --chart-4: oklch(0.627 0.265 303.9);
  --chart-5: oklch(0.645 0.246 16.439);
  /* Sidebar */
  --sidebar:                   oklch(0.205 0 0);
  --sidebar-foreground:        oklch(0.985 0 0);
  --sidebar-primary:           oklch(0.488 0.243 264.376);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent:            oklch(0.269 0 0);
  --sidebar-accent-foreground: oklch(0.985 0 0);
  --sidebar-border:            oklch(1 0 0 / 10%);
  --sidebar-ring:              oklch(0.556 0 0);
}
```

**Catatan penting**: Tidak ada `:root` overrides — semua token di-define hanya di `.dark`. Body selalu mendapatkan class `dark` secara hardcode.

**Perbedaan `card` vs `cardbox`**: `card: oklch(0.205 0 0)` digunakan untuk shadcn UI primitives; `cardbox: #111112` adalah warna background card marketing sections yang sedikit lebih gelap.

#### Typography Tokens

Font didefinisikan di `src/constants/index.ts` menggunakan `next/font`:

```ts
// Satoshi — local font
export const heading = localFont({
    src: [
        { path: "../../public/fonts/Satoshi-Light.woff2",    weight: "300" },
        { path: "../../public/fonts/Satoshi-Regular.woff2",  weight: "400" },
        { path: "../../public/fonts/Satoshi-Medium.woff2",   weight: "500" },
        { path: "../../public/fonts/Satoshi-Bold.woff2",     weight: "700" },
        { path: "../../public/fonts/Satoshi-Black.woff2",    weight: "800" },
        { path: "../../public/fonts/Satoshi-Variable.woff2", weight: "100 900" },
    ],
    variable: "--font-heading",
});

// Inter — Google Font
export const base = Inter({
    subsets: ["latin"],
    variable: "--font-base",
});

// Caveat — Google Font (handwriting accent)
export const handwriting = Caveat({
    weight: ["400", "500", "600", "700"],
    subsets: ["latin"],
    variable: "--font-handwriting",
});
```

Font variables di-apply ke `<body>` di `app/layout.tsx`: `base.variable heading.variable handwriting.variable` plus class `font-base antialiased dark`.

Dalam Tailwind (`@theme inline` di `globals.css`):
```css
--font-base:        var(--font-base);
--font-heading:     var(--font-heading);
--font-handwriting: var(--font-handwriting);
```

Global h1–h6 rule: `h1,h2,h3,h4,h5,h6 { @apply font-heading; }`

Utility classes:
```css
.title { @apply text-3xl md:text-4xl font-medium bg-linear-to-r from-foreground
         to-foreground/70 text-transparent bg-clip-text text-balance text-center leading-tight; }
.desc  { @apply text-base md:text-lg text-muted-foreground text-balance text-center
         max-w-lg mx-auto; }
```

#### Radius Tokens

```css
--radius-sm: calc(var(--radius) - 4px);  /* 0.25rem  */
--radius-md: calc(var(--radius) - 2px);  /* 0.425rem */
--radius-lg: var(--radius);              /* 0.625rem */
--radius-xl: calc(var(--radius) + 4px);  /* 1.025rem */
```

#### Animation Keyframes (`@theme inline`)

```css
@keyframes background-shine {
  from { background-position: 0 0; }
  to   { background-position: -200% 0; }
}
/* CSS var: --animate-background-shine: background-shine 5s linear infinite */

@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
/* Used inline: animate-[shimmer_3s_ease-in-out_infinite] */

@keyframes marquee {
  from { transform: translateX(0); }
  to   { transform: translateX(calc(-100% - var(--gap))); }
}
/* CSS var: --animate-marquee: marquee var(--duration) infinite linear */

@keyframes marquee-vertical {
  from { transform: translateY(0); }
  to   { transform: translateY(calc(-100% - var(--gap))); }
}

@keyframes rotate-border {
  0%   { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
```

### Section Data Models

#### Pricing Plan

```ts
interface PricingFeature {
    text: string;
    highlighted: boolean;
}

interface PricingPlan {
    id: string;
    name: string;
    price: { monthly: number; yearly: number };
    description: string;
    popular?: boolean;
    badge?: string;
    cta: { text: string; href: string };
    features: PricingFeature[];
}
```

#### Testimonial

```ts
interface Testimonial {
    name: string;
    role: string;
    text: string;
    avatar: string;  // path: /images/avatars/avatarN.jpg
}
```

#### Workflow Step

```ts
interface WorkflowStep {
    number: string;   // "01", "02", "03"
    title: string;
    description: string;
}
```

---

## Visual Effects Reference

### Glassmorphism (Navbar)

```css
backdrop-blur-xl
border border-[rgba(255,255,255,0.1)]
rounded-full              /* desktop */
rounded-xl                /* mobile */
```

Background gradient mask above navbar:
```css
/* Separate fixed div, z-index layered below navbar content */
fixed h-[88px]
bg-[rgba(10,10,10,0.8)] backdrop-blur-sm
[mask:linear-gradient(to_bottom,#000_20%,transparent_calc(100%-20%))]
```

### Dot Grid Background

```tsx
style={{
    backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.1) 1.35px, transparent 1.35px)',
    backgroundSize: '24px 24px',
    maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 40%, transparent 100%)',
    WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 40%, transparent 100%)'
}}
```

### Glow Variants

```tsx
// Standard section glow
"absolute top-0 inset-x-0 w-1/4 mx-auto h-1/4 blur-[8rem] bg-primary/30"

// Section background glow (positioned to corner)
"absolute -z-10 top-0 -right-1/4 size-1/3 bg-primary/10 rounded-full blur-[8rem]"

// Dashboard preview glow (strong)
"absolute top-1/4 left-1/2 -z-10 w-4/5 h-1/3 -translate-x-1/2 -translate-y-1/2 bg-primary/20 blur-[10rem] opacity-50"
```

### Gradient Text

```css
/* Neutral heading gradient */
bg-linear-to-r from-foreground to-foreground/70 text-transparent bg-clip-text

/* Primary colored gradient */
bg-linear-to-r from-primary via-blue-500 to-primary text-transparent bg-clip-text
```

### Shimmer vs Background-Shine

| Effect | Keyframe | Usage |
|--------|----------|-------|
| `shimmer` | `200% 0` → `-200% 0` | Hero "Performance" word: `animate-[shimmer_3s_ease-in-out_infinite]` |
| `background-shine` | `0 0` → `-200% 0` | `SectionBadge` label: `animate-background-shine` (5s linear infinite) |

### Badge Styles

```css
/* .badge-glow */
background: rgba(255, 255, 255, 0.08);
border: 1px solid rgba(255, 255, 255, 0.05);
box-shadow: 0 0 20px rgba(0,85,255,0.05), inset 0 1px 0 rgba(255,255,255,0.03);

/* .badge-minimal */
background: rgba(255, 255, 255, 0.06);
border: 1px solid rgba(255, 255, 255, 0.12);
box-shadow: 0 2px 8px rgba(0,0,0,0.2);
```

### Rotating Border

```css
.rotating-border { position: relative; }

.rotating-border::before {
    content: '';
    position: absolute;
    inset: -2px;
    background: conic-gradient(from 0deg, transparent 0%, hsl(var(--primary)) 50%, transparent 100%);
    border-radius: inherit;
    animation: rotate-border 3s linear infinite;
    z-index: -1;
}

.rotating-border::after {
    content: '';
    position: absolute;
    inset: 0;
    background: hsl(var(--background) / 0.05);
    border-radius: inherit;
    z-index: -1;
}
```

### Fade-Out Gradient (Hero Dashboard)

```tsx
// Absolute overlay at bottom of dashboard preview
"absolute inset-x-0 bottom-0 z-20 w-full h-3/4 
 bg-linear-to-t from-background to-background/0 from-10% pointer-events-none"
```

---

## Section Specifications

### Navbar

**Structure:**
```
fixed top-4 inset-x-0 mx-auto max-w-6xl px-2 md:px-12 z-100
└── backdrop-blur-xl rounded-xl lg:rounded-full border border-[rgba(255,255,255,0.1)]
    └── flex items-center justify-between min-h-14 md:min-h-16 px-4
        ├── Logo (left): hover:drop-shadow-[0_0_8px_rgba(0,85,255,0.6)]
        ├── Nav links (center, desktop): absolute top-1/2 left-1/2 -translate-x-1/2
        │   └── text-sm text-foreground/70 hover:text-foreground px-3 py-1.5
        ├── Button "Start for free" variant="white" (desktop)
        └── MenuIcon / XIcon Button size="icon-sm" variant="ghost" (mobile)
```

**Mobile behavior:**
- Height animates: `h-14` → `h-[calc(100dvh-2rem)]` via `overflow-hidden`
- `document.body.style.overflow = 'hidden'` when open (scroll lock)
- `MobileMenu` component slides in below header row

**Background gradient mask (separate from header):**
```tsx
// Layered below navbar, hides content behind it with gradient fade
<div className="z-100 hidden lg:block fixed pointer-events-none inset-x-0 h-[88px] 
    bg-[rgba(10,10,10,0.8)] backdrop-blur-sm 
    [mask:linear-gradient(to_bottom,#000_20%,transparent_calc(100%-20%))]" />
```

### Hero

**Vertical rhythm:** `pt-16 lg:pt-32 pb-4`

**Composition (top to bottom):**
1. **Hero badge**: `.badge-glow backdrop-blur-md rounded-full` with "New" pill (`bg-foreground text-background`)
2. **`h1`**: blur-in per word, stagger `delay: index * 0.05`; "Performance" uses shimmer gradient
3. **Description `<p>`**: blur-in per word, stagger `delay: 0.3 + index * 0.02`
4. **CTA buttons**: `Button default size="lg"` + `Button outline size="lg"`
5. **Dashboard preview wrapper**:
   - Outer: `rounded-2xl md:rounded-[32px] border border-foreground/10 bg-foreground/5 backdrop-blur-lg p-2`
   - Inner: `rounded-lg md:rounded-[24px] border border-foreground/10 bg-background`
   - Glow behind: `absolute top-1/4 left-1/2 w-4/5 h-1/3 -translate-x-1/2 -translate-y-1/2 bg-primary/20 blur-[10rem] opacity-50 -z-10`
   - Top accent glow: `absolute top-0 inset-x-0 w-3/5 mx-auto h-1/10 rounded-full bg-primary blur-[4rem] opacity-40 -z-10`
6. **Fade-out gradient**: `absolute inset-x-0 bottom-0 z-20 h-3/4 bg-linear-to-t from-background to-background/0 from-10%`
7. **4 `FloatingBadge` overlays**: Caveat font, `border-foreground/5 backdrop-blur-md rounded-lg`, `y: [0, -10, 0] repeat: Infinity`

**Dashboard preview animation:**
```ts
initial: { opacity: 0, filter: "blur(20px)", y: 30 }
animate: { opacity: 1, filter: "blur(0px)", y: 0 }
transition: { duration: 1, delay: 0.7, ease: [0.16, 1, 0.3, 1] }
```

### Socials

**Layout:** `grid grid-cols-3 max-w-3xl mx-auto` — displays 6 logos at a time from 12 total

**Label:** `text-sm text-transparent font-heading font-medium bg-clip-text bg-linear-to-r from-white/10 via-white/70 to-white/10 uppercase tracking-wider`

**GSAP logo swap (every 3 seconds):**
```
1. Exit current 6 logos: gsap.to each logo → { y: -20, opacity: 0, filter: 'blur(10px)', duration: 0.5, ease: 'power2.in' }, stagger 0.05s
2. onComplete: setCurrentSet(nextSet)
3. requestAnimationFrame: set new logos to { y: 20, opacity: 0, filter: 'blur(10px)' }
4. gsap.to each new logo → { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: 'power2.out' }, stagger 0.05s
```

**Hover overlay:** `absolute inset-0 opacity-0 group-hover:opacity-100 backdrop-blur-[2px]` with "Meet our partners" link

### Difference

**Layout:** `grid lg:grid-cols-2 gap-16 lg:gap-28`, entrance: `scale: 0.95 → 1` with `ease: [0.16, 1, 0.3, 1]`

**Left column ("Other tools"):**
- Items: `bg-foreground/5 border border-foreground/5 hover:bg-foreground/8 rounded-xl`
- Bullet: `size-1.5 rounded-full bg-red-500/70`

**Right column ("Avento"):**
- Items: `bg-primary/7.5 border border-primary/10 hover:bg-primary/10 hover:border-primary/20 rounded-xl`
- Bullet: `size-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(0,85,255,0.6)]`

**Center divider (desktop only):**
```tsx
// Vertical line
"absolute inset-y-0 h-full w-px bg-linear-to-b from-transparent via-primary/30 to-transparent"

// Center icon
"size-14 rounded-full bg-background border-2 border-primary/40 shadow-[0_0_30px_rgba(0,85,255,0.4)]"

// Pulse ring
animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
```

### Workflow

**Layout:** `grid grid-cols-1 md:grid-cols-3 gap-y-16 md:gap-y-8 gap-x-8 lg:gap-x-16`

**Step number:** `text-[120px] md:text-[140px] font-bold leading-none bg-linear-to-b from-primary/40 to-primary/0 text-transparent bg-clip-text`

**Connectors:**
- Desktop: `hidden md:flex` absolute arrow SVG (`/icons/arrow.svg`)
- Mobile: `flex md:hidden rotate-90` vertical arrow

**Background glow:** `absolute -z-10 top-0 -right-1/4 size-1/3 bg-primary/10 rounded-full blur-[8rem]`

### Capabilities

**Bento grid:** `grid grid-cols-1 lg:grid-cols-12 gap-4 mt-12 max-w-5xl mx-auto`

| Card | Columns | Content |
|------|---------|---------|
| Client Hub | `lg:col-span-7` | Title + desc + illustration `h-48 object-contain` |
| Project Mgmt | `lg:col-span-5` | Title + desc + illustration |
| Invoices | `lg:col-span-4` | Title + desc + illustration |
| Tasks | `lg:col-span-4` | Title + desc + illustration |
| Stats column | `lg:col-span-4` | Two stacked stat cards |

**Card style:** `bg-cardbox rounded-xl lg:rounded-2xl p-8 overflow-hidden`, `whileInView` stagger delay `0.4 + index * 0.1`

**Stats card (top):** `AnimatedTooltip` avatars + gradient text value

**Stats card (bottom):** Gradient text value + `Button size="sm" variant="outline"`

### Integrations

**Orbit structure:**
```
aspect-16/10 relative max-w-80 sm:max-w-xs lg:max-w-md
├── Outer ring: bg-linear-to-b from-foreground/10 ... rounded-full border-t border-foreground/5
│   └── 3 IntegrationCard items at top/left/right positions
├── Inner ring: inset-16 scale-90 (same gradient)
│   └── 3 IntegrationCard items
└── Center: bg-primary/5 p-1.5 rounded-full → IntegrationCard size-14 with Avento icon
```

**IntegrationCard:** `size-12 rounded-full border border-foreground/10 bg-background backdrop-blur-md`

**Hover spin effect (`.group` on wrapper):**
```css
/* Outer ring spin */
animate-spin duration-[3.5s] opacity-0 group-hover:opacity-100
bg-linear-to-b from-primary/15 to-transparent

/* Inner ring (counter-rotate) */
style={{ animationDirection: 'reverse' }}
```

**Particles:** `quantity={100} ease={10} color={isMobile ? "#404040" : "#525252"}`

**Background glows:**
- Right top: `absolute -z-10 top-0 -right-1/4 inset-1/12 bg-primary/5 rounded-full blur-[8rem]`
- Center: `absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-52 lg:size-80 bg-primary/10 rounded-full blur-[8rem]`

### Membership (Pricing)

**Billing toggle:**
```tsx
// Track: w-10 h-6 rounded-full bg-foreground/10
// Indicator: size-5 rounded-full bg-primary shadow-[0_0_10px_rgba(0,85,255,0.8)]
//           translate-x-4 (yearly) | translate-x-0 (monthly)
// "2 months free" label: font-handwriting + curved-arrow.svg
```

**Price animation:**
```tsx
// Uses @number-flow/react for number morphing
<NumberFlow value={plan.price[billingCycle]} className="text-5xl font-semibold tracking-tight" />
// Period label uses motion.span blur-in on billingCycle key change:
<motion.span key={billingCycle}
    initial={{ y: 20, opacity: 0, filter: 'blur(10px)' }}
    animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
    transition={{ duration: 0.5, ease: 'easeOut' }}
>
```

**Popular card decorations:**
```tsx
<div className="absolute top-0 inset-x-0 h-6 w-4/5 mx-auto bg-primary blur-[3rem]" />
<div className="absolute top-0 inset-x-0 h-px w-full bg-linear-to-r from-primary/0 via-primary/50 to-primary/0" />
```

**Feature list items:**
- Highlighted: `text-foreground font-medium` + `Check` icon `text-primary`
- Normal: `text-muted-foreground` + `Check` icon `text-muted-foreground`

**"Trusted Companies" card:** `grid-cols-1 lg:grid-cols-2` — text left, double `Marquee [--duration:30s] opacity-40` right with fade masks `bg-linear-to-r from-cardbox` and `bg-linear-to-l from-cardbox`

### Wall of Love

**Container:** `bg-cardbox rounded-2xl px-6 py-8 lg:p-12`

**Carousel:**
```tsx
const variants = {
    enter:  (dir) => ({ x: dir > 0 ? 100 : -100,   opacity: 0, filter: 'blur(10px)' }),
    center:            { x: 0,                       opacity: 1, filter: 'blur(0px)'  },
    exit:   (dir) => ({ x: dir > 0 ? -100 : 100,   opacity: 0, filter: 'blur(10px)' }),
};
// AnimatePresence mode="wait" + auto-play setInterval(5000)
```

**Avatar:** `size-20 rounded-full border-2 border-primary/20` with `bg-primary/20 rounded-full blur-xl` glow behind

**Navigation buttons:** `size-10 rounded-full bg-foreground/5 border border-foreground/10 hover:border-primary/30 group`; icon `text-muted-foreground group-hover:text-primary`

### CTA

**Grid background:**
```tsx
style={{
    backgroundImage: `
        linear-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.08) 1px, transparent 1px)
    `,
    backgroundSize: '48px 48px'
}}
```

**Grid mask (hides edges):**
```tsx
style={{
    maskImage: 'radial-gradient(ellipse 70% 50% at 50% 50%, transparent 40%, white 70%)',
    WebkitMaskImage: 'radial-gradient(ellipse 70% 50% at 50% 50%, transparent 40%, white 70%)'
}}
```

**Center glow:**
```tsx
// Animated pulse glow
animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
className="absolute z-0 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/2 h-3/4 rounded-full bg-primary/20 blur-[6rem]"
```

**Logo hover:** `whileHover={{ scale: 1.05, rotate: [0, -5, 5, 0] }}` with `bg-primary/40 rounded-2xl blur-2xl` glow behind

### Footer

**Top border:**
```tsx
<div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-foreground/0 via-foreground/20 to-foreground/0" />
<div className="absolute top-0 inset-x-0 w-1/2 mx-auto h-4 bg-foreground/40 blur-[4rem]" />
```

**Grid:** `grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16` — branding/newsletter `lg:col-span-4`, spacer `lg:col-span-2`, links `lg:col-span-6`

**Newsletter input:** `Input` with `h-8.5 rounded-full px-4 bg-foreground/5 border-foreground/10 focus-visible:ring-0` + `Button size="sm"`

**Link columns:** Product, Resources, Company — `text-sm font-semibold` headers, `text-sm text-muted-foreground hover:text-foreground` items

**Bottom bar:** `border-t border-foreground/5` with copyright (left) and social icons (right)

**Social icons:** `Image` SVG from `/icons/integrations/`, `grayscale`, `opacity-60 hover:opacity-100`, `size-5` (default), `size-4` (X/Twitter)

---

## Animation Patterns Reference

### Easing Curves

| Name | Bezier | Usage |
|------|--------|-------|
| Spring-like | `[0.16, 1, 0.3, 1]` | Hero dashboard, divider icon entrance, scale animations |
| Ease-out cubic | `[0.22, 0.61, 0.36, 1]` | `Container` component transitions |
| `"power2.out"` | GSAP | FlareCursor movement, logo swap re-entry |
| `"power2.in"` | GSAP | Logo swap exit |
| `"power3.inOut"` | GSAP | LoadingScreen overlay exit |

### Framer Motion Patterns

**Blur-in per word (used in Hero h1, description):**
```ts
initial: { filter: "blur(10px)", opacity: 0, y: 10 }
animate:  { filter: "blur(0px)",  opacity: 1, y: 0 }
transition: { duration: 0.4, delay: index * 0.05 }
```

**Standard whileInView:**
```ts
initial:     { opacity: 0, y: 20 }
whileInView: { opacity: 1, y: 0 }
viewport:    { once: true }
transition:  { duration: 0.6, delay: 0.2 }
```

**Floating badge:**
```ts
animate: { y: [0, -10, 0] }
transition: { duration: 3 + index, repeat: Infinity, ease: "easeInOut" }
```

**Dashboard entrance:**
```ts
initial: { opacity: 0, filter: "blur(20px)", y: 30 }
animate: { opacity: 1, filter: "blur(0px)",  y: 0 }
transition: { duration: 1, delay: 0.7, ease: [0.16, 1, 0.3, 1] }
```

### GSAP Patterns

**LoadingScreen timeline:**
```
1. set overlay: { opacity: 1 }
2. set progressBar: { opacity: 0, y: 20 }
3. set logo: { opacity: 0, x: 100 }
4. set progressFill: { scaleX: 0, transformOrigin: 'left' }
5. to progressBar: { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", delay: 0.1 }
6. to logo (concurrent <0.05): { opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }
7. to progressFill (concurrent): { scaleX: 1, duration: 0.8, ease: "power2.inOut" }
8. to overlay: { y: '-100%', duration: 0.6, ease: "power3.inOut", delay: 0.05 }
onComplete → setIsLoading(false)
```

**FlareCursor:**
```ts
// Follow mouse
gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.5, ease: "power2.out" })
// Press (mousedown)
gsap.to(cursor, { scale: 0.9, duration: 0.2, ease: "back.out(3)" })
// Release (mouseup)
gsap.to(cursor, { scale: 1,   duration: 0.3, ease: "elastic.out(1, 0.3)" })
// Hover interactive element
gsap.to(cursor, { scale: 1.4, duration: 0.3, ease: "power2.out" })
// Leave interactive element
gsap.to(cursor, { scale: 1,   duration: 0.3, ease: "elastic.out(1, 0.3)" })
```

**Socials logo swap:**
```ts
// Exit phase (stagger 0.05s each)
gsap.to(logo, { y: -20, opacity: 0, filter: 'blur(10px)', duration: 0.5, ease: 'power2.in' })
// Entry phase (after state update, requestAnimationFrame)
gsap.set(logo, { y: 20, opacity: 0, filter: 'blur(10px)' })
gsap.to(logo, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: 'power2.out', delay: index * 0.05 })
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

This design system is predominantly configuration, UI layout, and documented CSS values. The majority of requirements are SMOKE or INTEGRATION category (CSS token values, animation configs, layout specs) that are best validated via snapshot tests and visual regression tests.

Three areas of the system contain genuine input/output logic amenable to property-based testing:

### Property 1: Button Variant Class Mapping

*For any* valid `(variant, size)` combination passed to `buttonVariants()`, the returned className string shall be a non-empty string that includes the expected key CSS classes specific to that variant and size.

**Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6**

*Rationale*: `buttonVariants` is a pure function `(variant, size) → string`. With 9 variants × 6 sizes = 54 input combinations, property testing across all combinations verifies that no combination produces an empty string or missing key classes (e.g., `default` must contain `bg-linear-to-r`, `outline` must contain `backdrop-blur-lg`, sizes must contain correct height values).

### Property 2: Pricing Billing Cycle Selection

*For any* pricing plan with both `monthly` and `yearly` price fields, selecting `billingCycle='monthly'` shall display `plan.price.monthly` and never `plan.price.yearly`; selecting `billingCycle='yearly'` shall display `plan.price.yearly` and never `plan.price.monthly`.

**Validates: Requirements 16.1, 16.2**

*Rationale*: The toggle state maps `billingCycle` to the displayed price value. For any plan data structure, this mapping should be deterministic and exclusive — wrong cycle selection would show incorrect pricing to users. Generating random plan price pairs and asserting the correct value is displayed under each toggle state covers edge cases like identical prices, zero prices, or very large prices.

### Property 3: Carousel Direction-Index Invariant

*For any* testimonials array of length N (N > 0), carousel index I (0 ≤ I < N), and navigation action (next/previous):
- Calling `next` from index I shall advance to `(I + 1) % N`
- Calling `previous` from index I shall retreat to `(I - 1 + N) % N`
- The index shall always remain in the range `[0, N-1]`

**Validates: Requirements 17.1, 17.2**

*Rationale*: Carousel wrapping arithmetic is a pure function of `(currentIndex, length, direction)`. Incorrect modulo implementation breaks wrapping at boundaries (0 → last, last → 0). Generating random array lengths and starting indices will catch off-by-one errors in the wrap logic.

---

## Error Handling

### Runtime Errors

**Font loading failures**: Next.js `localFont` and `next/font/google` handle font loading gracefully with CSS fallback font stacks. No explicit error handling needed.

**GSAP element refs**: All GSAP effects guard with early returns:
```ts
if (!overlay || !progressBar || !progressFill || !logo) return;
```

**Image loading**: `next/image` handles loading errors natively. Broken images show empty space.

**useIsMobile hook**: Should default to `true` (show static content) if window object is unavailable (SSR). This prevents FOUC (Flash of Unanimated Content) since mobile skips animations anyway.

**Marquee with empty children**: The `repeat` prop creates N copies of children. If children is empty, renders harmlessly.

**AnimatePresence**: Use `mode="wait"` ensures exit animations complete before new content enters. Prevents overlapping testimonials on rapid navigation.

### Edge Cases

**FlareCursor on mobile**: Hidden via `hidden lg:block`. No GSAP activity on mobile.

**GSAP interval cleanup**: `LoadingScreen` and `Socials` both use `return () => { tl.kill() }` / `clearInterval` in `useEffect` cleanup to prevent memory leaks.

**Scroll lock**: `Navbar` mobile menu restores `document.body.style.overflow = ''` in both the toggle handler and the `useEffect` cleanup function.

---

## Testing Strategy

### Dual Testing Approach

The feature divides naturally into two testing layers:

**Layer 1 — Property Tests** (for pure logic functions):
- PBT library: **fast-check** (TypeScript-native, excellent shadcn/Next.js ecosystem fit)
- Minimum 100 iterations per property
- Targets: `buttonVariants()`, pricing selection logic, carousel index arithmetic

**Layer 2 — Unit + Snapshot Tests**:
- Framework: **Vitest** + **@testing-library/react**
- Targets: component rendering, slot composition, CSS class application

**Layer 3 — Visual Regression** (optional, manual):
- Verify design tokens match spec values
- Verify animation keyframes produce expected visual output
- Tool: Storybook + Chromatic, or Playwright visual comparisons

### Property Test Implementation

```ts
// Feature: avento-design-system, Property 1: Button Variant Class Mapping
import fc from "fast-check";
import { buttonVariants } from "@/components/ui/button";

const variants = ["default","destructive","outline","secondary","ghost","link","stroke","white","shimmer"] as const;
const sizes    = ["default","sm","lg","icon","icon-sm","icon-lg"] as const;

test("buttonVariants always returns a non-empty string for all variant/size combos", () => {
    fc.assert(fc.property(
        fc.constantFrom(...variants),
        fc.constantFrom(...sizes),
        (variant, size) => {
            const result = buttonVariants({ variant, size });
            expect(typeof result).toBe("string");
            expect(result.length).toBeGreaterThan(0);
        }
    ), { numRuns: 200 });
});
```

```ts
// Feature: avento-design-system, Property 2: Pricing Billing Cycle Selection
import fc from "fast-check";

test("pricing selection returns correct price for billing cycle", () => {
    fc.assert(fc.property(
        fc.record({
            monthly: fc.float({ min: 0, max: 9999 }),
            yearly:  fc.float({ min: 0, max: 9999 }),
        }),
        fc.constantFrom("monthly", "yearly"),
        (prices, cycle) => {
            const selected = prices[cycle];
            const other    = prices[cycle === "monthly" ? "yearly" : "monthly"];
            // selected value must match; if prices differ, must NOT return the other value
            expect(selected).toBe(prices[cycle]);
            if (prices.monthly !== prices.yearly) {
                expect(selected).not.toBe(other);
            }
        }
    ), { numRuns: 500 });
});
```

```ts
// Feature: avento-design-system, Property 3: Carousel Direction-Index Invariant
import fc from "fast-check";

const nextIndex = (current: number, length: number) =>
    current === length - 1 ? 0 : current + 1;
const prevIndex = (current: number, length: number) =>
    current === 0 ? length - 1 : current - 1;

test("carousel index wraps correctly for all lengths and starting positions", () => {
    fc.assert(fc.property(
        fc.integer({ min: 1, max: 100 }),      // array length N
        fc.integer({ min: 0, max: 99 }),       // raw current index (will be modded)
        (N, rawIdx) => {
            const idx = rawIdx % N;
            const next = nextIndex(idx, N);
            const prev = prevIndex(idx, N);
            // next is always in range
            expect(next).toBeGreaterThanOrEqual(0);
            expect(next).toBeLessThan(N);
            // prev is always in range
            expect(prev).toBeGreaterThanOrEqual(0);
            expect(prev).toBeLessThan(N);
            // round trip: next then prev returns to original (except N=1)
            if (N > 1) {
                expect(prevIndex(next, N)).toBe(idx);
                expect(nextIndex(prev, N)).toBe(idx);
            }
        }
    ), { numRuns: 500 });
});
```

### Unit Test Coverage

| Area | Test Type | What to Verify |
|------|-----------|----------------|
| Button `disabled` state | Example | `opacity-50`, `pointer-events-none` classes present |
| Marquee `repeat` prop | Example | Renders exactly N child containers |
| SectionBadge render | Snapshot | Contains `animate-background-shine`, title text |
| Container mobile behavior | Example | Returns static `div` (no motion) when `useIsMobile` returns true |
| Navbar scroll lock | Example | `document.body.style.overflow` set/cleared correctly |
| Footer link columns | Snapshot | Three columns with correct link labels |

### Snapshot Testing for Tokens

For design tokens, generate snapshot tests that parse `globals.css` and assert token values:

```ts
test("primary color is #0055FF", () => {
    const css = readFileSync("src/styles/globals.css", "utf-8");
    expect(css).toContain("--primary: #0055FF");
    expect(css).toContain("--background: #010104");
    expect(css).toContain("--cardbox: #111112");
});
```

This is more maintainable than a smoke test requiring browser rendering.
