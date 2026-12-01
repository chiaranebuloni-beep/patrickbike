// Scontorna le bici con il modello BiRefNet (licenza MIT). Lavora in locale.
// uso: node scontorna.mjs lista.json   (lista = [[ingresso, uscita-alfa.png], ...])
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { AutoModel, RawImage, Tensor, env } from '@huggingface/transformers';
const QUI = path.dirname(fileURLToPath(import.meta.url));
env.cacheDir = path.resolve(QUI, '../../originali-hd/modello');
const { default: sharp } = await import('sharp');
const lista = JSON.parse(fs.readFileSync(process.argv[2]));
const device = process.env.DISPOSITIVO || 'cpu';
const model = await AutoModel.from_pretrained('onnx-community/BiRefNet-ONNX', { dtype: 'fp16', device });
const L = 1024, media = [.485, .456, .406], dev = [.229, .224, .225];
for (const [ingresso, uscita] of lista) {
  if (fs.existsSync(uscita)) continue;
  const t = Date.now();
  const m = await sharp(ingresso).metadata();
  const { data } = await sharp(ingresso).resize(L, L, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const x = new Float32Array(3 * L * L);
  for (let i = 0; i < L * L; i++) for (let c = 0; c < 3; c++) x[c * L * L + i] = (data[i * 3 + c] / 255 - media[c]) / dev[c];
  const ingressoNome = model.sessions?.model?.inputNames?.[0] || 'input_image';
  const out = await model({ [ingressoNome]: new Tensor('float32', x, [1, 3, L, L]) });
  const y = Object.values(out).at(-1);
  const v = y.data, alfa = Buffer.alloc(L * L);
  for (let i = 0; i < L * L; i++) alfa[i] = Math.round(255 / (1 + Math.exp(-v[i])));
  await sharp(alfa, { raw: { width: L, height: L, channels: 1 } }).resize(m.width, m.height, { fit: 'fill', kernel: 'lanczos3' }).toColourspace('b-w').png().toFile(uscita);
  console.log(path.basename(uscita), ((Date.now() - t) / 1000).toFixed(1) + ' s');
}
