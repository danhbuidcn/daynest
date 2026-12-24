// Runs Tesseract (proxy for on-device OCR) and keeps word boxes so rows can be rebuilt like ML Kit blocks.
const { createWorker } = require('tesseract.js');
const fs = require('fs');
const dir = process.argv[2];
(async () => {
  const w = await createWorker(['vie', 'eng'], 1, { cachePath: '/tmp/s10spike/cache' });
  const meta = JSON.parse(fs.readFileSync(dir + '/meta.json'));
  const out = {};
  for (const m of meta) {
    const t0 = Date.now();
    const { data } = await w.recognize(`${dir}/${m.file}.jpg`, {}, { blocks: true });
    const words = [];
    for (const b of data.blocks || []) for (const p of b.paragraphs) for (const l of p.lines) for (const x of l.words) words.push({ t: x.text, x: x.bbox.x0, y: (x.bbox.y0 + x.bbox.y1) / 2, h: x.bbox.y1 - x.bbox.y0 });
    out[m.file] = { ms: Date.now() - t0, text: data.text, words };
  }
  fs.writeFileSync('/tmp/s10spike/ocr.json', JSON.stringify(out));
  await w.terminate();
  for (const [k, v] of Object.entries(out)) console.log(k, v.ms + 'ms', v.words.length + 'w');
})();
