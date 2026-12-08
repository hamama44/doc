import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  // GitHub Pages serves project sites from /<repository-name>/.
  // Derive the base from the repository so the same build works on
  // hamama44/doc, drahmedtheclinic/d, FTP root, and local previews.
  const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];
  const basePath =
    process.env.GITHUB_PAGES === 'true' && repoName ? `/${repoName}/` : './';

  return {
    base: basePath,
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
