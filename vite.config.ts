import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served as a GitHub Pages project site: https://aaru1801.github.io/donna/
export default defineConfig({ base: '/donna/', plugins: [react()] });
