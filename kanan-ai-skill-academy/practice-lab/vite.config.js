import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import react from '@vitejs/plugin-react';
const page=p=>fileURLToPath(new URL('./web/'+p,import.meta.url));
const sheets=['core','conditional-formatting','sort','filter','find-replace'].flatMap(p=>['@univerjs/preset-sheets-'+p,'@univerjs/preset-sheets-'+p+'/locales/en-US']);
export default defineConfig({root:'web',plugins:[react()],envDir:'..',
 build:{outDir:'../dist',emptyOutDir:true,target:'es2022',chunkSizeWarningLimit:9000,rollupOptions:{input:{lab:page('index.html'),sheet:page('sheet/index.html'),mail:page('mail/index.html')}}},
 // Pre-bundle so a dependency reload never interrupts an open practice sheet.
 optimizeDeps:{entries:['index.html','sheet/index.html','mail/index.html'],include:['@univerjs/presets',...sheets]},
 server:{host:'127.0.0.1',port:5173,strictPort:true}});
