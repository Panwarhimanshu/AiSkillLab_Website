import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the build can be opened from any folder, as the static prototype could.
export default defineConfig({
  base: './',
  plugins: [react()],
});
