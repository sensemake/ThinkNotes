import { cpSync, mkdirSync } from 'fs';

const dest = 'public/tesseract';
mkdirSync(dest, { recursive: true });

const files = [
  ['node_modules/tesseract.js/dist/worker.min.js', `${dest}/worker.min.js`],
  ['node_modules/tesseract.js-core/tesseract-core-simd.wasm.js', `${dest}/tesseract-core-simd.wasm.js`],
  ['node_modules/tesseract.js-core/tesseract-core-simd.wasm', `${dest}/tesseract-core-simd.wasm`],
];

for (const [src, dst] of files) {
  cpSync(src, dst);
  console.log(`Copied ${src} → ${dst}`);
}
console.log('Tesseract files ready.');
