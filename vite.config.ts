import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
        }),
        react({
            babel: {
                plugins: ['babel-plugin-react-compiler'],
            },
        }),
        tailwindcss(),
        wayfinder({
            formVariants: true,
        }),
    ],
    // server: {
    //     host: true,
    //     watch: {
    //         ignored: [
    //             '**/resources/js/actions/**',
    //             '**/resources/js/routes/**',
    //         ],
    //     },
    // },
    esbuild: {
        jsx: 'automatic',
    },
    // server: {
    //     https: true,
    //     host: 'si-bg.test',
    //     hmr: {
    //         host: 'si-bg.test',
    //     },
    // },
    // resolve: {
    //     alias: {
    //         '@': path.resolve(__dirname, 'resources/js'),
    //     },
    // },
});
