// القمر والشمس الآن: موضعاهما وطور القمر من سلاسل Meeus (Astronomical Algorithms، الفصلان 25 و47)،
// ثم رسم وجهه الحقيقي بضوء الشمس من زاويتها الفعلية.

const RAD = Math.PI / 180;
const wrap = deg => ((deg % 360) + 360) % 360;

export const SIGNS = [
  'الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء',
  'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'
];

// D, M, M', F, معامل الطول (جزء من مليون من الدرجة)
const LON = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390], [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236],
  [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048], [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110]
];

const LAT = [
  [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237],
  [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198],
  [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822]
];

export function moonAt(date) {
  const T = (date.getTime() / 86400000 + 2440587.5 + 69.2 / 86400 - 2451545) / 36525;
  const L = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  const D = (297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * RAD;
  const M = (357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * RAD;
  const N = (134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * RAD;
  const F = (93.272095 + 483202.0175233 * T - 0.0036539 * T * T) * RAD;
  const E = 1 - 0.002516 * T;
  const node = (125.04452 - 1934.136261 * T) * RAD;
  const sum = table =>
    table.reduce((s, [d, m, n, f, k]) => s + k * E ** Math.abs(m) * Math.sin(d * D + m * M + n * N + f * F), 0);

  const lon =
    L +
    (sum(LON) +
      3958 * Math.sin((119.75 + 131.849 * T) * RAD) +
      1962 * Math.sin(L * RAD - F) +
      318 * Math.sin((53.09 + 479264.29 * T) * RAD)) / 1e6 -
    0.00478 * Math.sin(node);
  const lat = sum(LAT) / 1e6;
  const sun =
    280.46646 + 36000.76983 * T + 0.0003032 * T * T +
    (1.914602 - 0.004817 * T) * Math.sin(M) + 0.019993 * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M) -
    0.00569 - 0.00478 * Math.sin(node);

  const elongation = wrap(lon - sun);
  const apart = Math.acos(Math.cos(lat * RAD) * Math.cos(elongation * RAD));
  const phaseAngle = Math.atan2(389 * Math.sin(apart), 1 - 389 * Math.cos(apart));
  return { longitude: wrap(lon), sunLongitude: wrap(sun), elongation, lit: (1 + Math.cos(phaseAngle)) / 2 };
}

export function phaseName(elongation) {
  const steps = [
    [7, 'محاق'], [83, 'هلال متزايد'], [97, 'التربيع الأول'], [173, 'أحدب متزايد'],
    [187, 'بدر'], [263, 'أحدب متناقص'], [277, 'التربيع الأخير'], [353, 'هلال متناقص'], [361, 'محاق']
  ];
  return steps.find(([end]) => elongation < end)[1];
}

// atlas: 1080×720، يسارها ضياء السطح (720×720)، ويمينها ميل التضاريس أفقياً ثم رأسياً (360×360 لكل منهما)
export function drawMoon(canvas, atlas, elongation) {
  const size = 720;
  const half = size / 2;
  const source = document.createElement('canvas');
  source.width = 1080;
  source.height = size;
  const reader = source.getContext('2d', { willReadFrequently: true });
  reader.drawImage(atlas, 0, 0);
  const map = reader.getImageData(0, 0, 1080, size).data;

  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  const image = context.createImageData(size, size);
  const out = image.data;
  const sunX = Math.sin(elongation * RAD);
  const sunZ = -Math.cos(elongation * RAD);
  const radius = half - 1.5;

  for (let py = 0; py < size; py++) {
    const y = (half - 0.5 - py) / radius;
    for (let px = 0; px < size; px++) {
      const x = (px - half + 0.5) / radius;
      const r2 = x * x + y * y;
      if (r2 > 1.01) continue;
      const z = Math.sqrt(Math.max(0, 1 - r2));
      const albedo = map[(py * 1080 + px) * 4] / 255;
      const cell = (py >> 1) * 1080 + size + (px >> 1);
      const tiltX = ((map[cell * 4] - 127.5) / 127.5) * 0.6;
      const tiltY = ((map[(cell + half * 1080) * 4] - 127.5) / 127.5) * 0.6;
      const length = Math.hypot(x + tiltX, y + tiltY, z);
      const facing = ((x + tiltX) * sunX + z * sunZ) / length;
      const smooth = x * sunX + z * sunZ;
      // قانون Lommel–Seeliger: لا يعتم القرص عند حافته، كما يبدو القمر بالعين
      const light = facing > 0 && smooth > -0.08 ? Math.min(1.15, (2.1 * facing) / (facing + z * 0.85 + 0.12)) : 0;
      const tone = (0.3 + 0.82 * albedo) * light + (0.035 + 0.03 * albedo);
      const i = (py * size + px) * 4;
      out[i] = 255 * Math.min(1, tone * 1.0);
      out[i + 1] = 255 * Math.min(1, tone * 0.955 + 0.004);
      out[i + 2] = 255 * Math.min(1, tone * 0.86 + 0.012);
      out[i + 3] = 255 * Math.max(0, Math.min(1, (1.004 - Math.sqrt(r2)) * radius * 0.7));
    }
  }
  context.putImageData(image, 0, 0);
}
