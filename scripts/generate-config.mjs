import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envPath = path.join(root, '.env');
const env = {};

if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach((line) => {
    const text = line.trim();
    if (!text || text.startsWith('#')) return;
    const i = text.indexOf('=');
    if (i < 0) return;
    env[text.slice(0, i).trim()] = text.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  });
}

const key = process.env.AMAP_JS_KEY || env.AMAP_JS_KEY || '';
const securityCode = process.env.AMAP_JS_SECURITY_CODE || env.AMAP_JS_SECURITY_CODE || '';
const plugins = (process.env.AMAP_JS_PLUGINS || env.AMAP_JS_PLUGINS || 'AMap.Scale,AMap.ToolBar,AMap.Geolocation,AMap.Walking,AMap.Driving,AMap.Riding')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);
const defaultLng = Number(process.env.AMAP_DEFAULT_LNG || env.AMAP_DEFAULT_LNG || 120.15507);
const defaultLat = Number(process.env.AMAP_DEFAULT_LAT || env.AMAP_DEFAULT_LAT || 30.274085);
const defaultZoom = Number(process.env.AMAP_DEFAULT_ZOOM || env.AMAP_DEFAULT_ZOOM || 17);

if (!key || key.startsWith('YOUR_')) {
  console.error('缺少 AMAP_JS_KEY。请复制 .env.example 为 .env 后填写，或设置环境变量。');
  process.exit(1);
}

let places = [];
try {
  places = JSON.parse(process.env.AMAP_PLACES_JSON || env.AMAP_PLACES_JSON || '[]');
  if (!Array.isArray(places)) places = [];
} catch (error) {
  console.error('AMAP_PLACES_JSON 不是合法 JSON，已使用空数组。');
  places = [];
}

function esc(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '')
    .replace(/\n/g, '\\n');
}

const config = [
  'window.__AMAP_CONFIG__ = {',
  `  key: '${esc(key)}',`,
  `  securityCode: '${esc(securityCode)}',`,
  `  plugins: [${plugins.map((item) => `'${esc(item)}'`).join(', ')}],`,
  `  defaultCenter: { lng: ${defaultLng}, lat: ${defaultLat} },`,
  `  defaultZoom: ${defaultZoom},`,
  `  places: ${JSON.stringify(places)}`,
  '};',
  ''
].join('\n');

fs.writeFileSync(path.join(root, 'config.js'), config, 'utf8');
console.log('config.js 已生成');
