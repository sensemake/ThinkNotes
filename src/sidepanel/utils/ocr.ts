import Tesseract from 'tesseract.js';

let worker: Tesseract.Worker | null = null;
let currentLang = '';

export async function recognizeText(
  imageBlob: Blob,
  lang = 'eng+chi_sim'
): Promise<string> {
  if (!worker || currentLang !== lang) {
    if (worker) {
      await worker.terminate();
    }
    worker = await Tesseract.createWorker(lang, undefined, {
      workerBlobURL: false,
      workerPath: chrome.runtime.getURL('tesseract/worker.min.js'),
      corePath: chrome.runtime.getURL('tesseract/tesseract-core-simd.wasm.js'),
    });
    currentLang = lang;
  }

  const { data } = await worker.recognize(imageBlob);
  return data.text.trim();
}

export async function terminateWorker() {
  if (worker) {
    await worker.terminate();
    worker = null;
    currentLang = '';
  }
}
