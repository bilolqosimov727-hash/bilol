export type GameMode = 'shashka' | 'taxi' | 'delivery';

export type LandmarkKind =
  | 'hoteluz'
  | 'amirtemur'
  | 'mustaqillik'
  | 'chorsu'
  | 'tvtower'
  | 'humo'
  | 'nestone'
  | 'magiccity'
  | 'minor'
  | 'samarqand'
  | 'vokzal'
  | 'sergeli'
  | 'buyukipak'
  | 'algoritm'
  | 'megaplanet'
  | 'aeroport'
  | 'qoyliq'
  | 'integro'
  | 'beruniy'
  | 'qatortol'
  | 'parkent'
  | 'bodomzor'
  | 'yangihayot'
  | 'bektemir';

/** Massive 9×9 real drivable Tashkent avenue centerlines (~1.1 km × 1.1 km city!) */
export const ROAD_COORDS = [-480, -360, -240, -120, 0, 120, 240, 360, 480] as const;
export const BLOCK_CENTERS = [-420, -300, -180, -60, 60, 180, 300, 420] as const;
export const ROAD_WIDTH = 18;
export const SIDEWALK_WIDTH = 3.2;
export const CITY_LIMIT = 492;
export const WORLD_HALF_SPAN = 510;

/** Maps 3D world coordinates (-510..+510) cleanly into SVG map space (120..880) */
export function worldToMapX(wx: number): number {
  return 500 + (wx / WORLD_HALF_SPAN) * 380;
}
export function worldToMapY(wz: number): number {
  return 500 + (wz / WORLD_HALF_SPAN) * 380;
}

export interface TashkentLandmark {
  id: LandmarkKind;
  name: string;
  shortName: string;
  district: string;
  street: string;
  /** 3D world building center (meters) */
  wx: number;
  wz: number;
  /** 3D world drivable street arrival point (meters) */
  doorX: number;
  doorZ: number;
  /** Normalized map coordinates (derived from world coords for exact GPS sync) */
  x: number;
  y: number;
  color: string;
  baseDistanceM: number;
  basePay: number;
}

export interface TashkentDistrict {
  id: string;
  name: string;
  x: number;
  y: number;
}

export interface TashkentStreetLabel {
  name: string;
  x: number;
  y: number;
  vertical?: boolean;
}

export const TASHKENT_DISTRICTS: TashkentDistrict[] = [
  { id: 'olmazor', name: 'Olmazor', x: worldToMapX(-240), y: worldToMapY(-380) },
  { id: 'yunusobod', name: 'Yunusobod', x: worldToMapX(120), y: worldToMapY(-390) },
  { id: 'mirzo', name: 'Mirzo Ulug‘bek', x: worldToMapX(350), y: worldToMapY(-210) },
  { id: 'shayxontohur', name: 'Shayxontohur', x: worldToMapX(-240), y: worldToMapY(-120) },
  { id: 'uchtepa', name: 'Uchtepa', x: worldToMapX(-390), y: worldToMapY(60) },
  { id: 'chilonzor', name: 'Chilonzor', x: worldToMapX(-280), y: worldToMapY(250) },
  { id: 'yakkasaroy', name: 'Yakkasaroy', x: worldToMapX(-60), y: worldToMapY(180) },
  { id: 'mirobod', name: 'Mirobod', x: worldToMapX(180), y: worldToMapY(120) },
  { id: 'yashnobod', name: 'Yashnobod', x: worldToMapX(380), y: worldToMapY(80) },
  { id: 'sergeli', name: 'Sergeli', x: worldToMapX(-60), y: worldToMapY(400) },
  { id: 'yangihayot', name: 'Yangihayot', x: worldToMapX(-280), y: worldToMapY(420) },
  { id: 'bektemir', name: 'Bektemir', x: worldToMapX(350), y: worldToMapY(380) },
];

export const TASHKENT_STREETS: TashkentStreetLabel[] = [
  { name: 'Amir Temur shoh ko‘chasi', x: worldToMapX(0), y: worldToMapY(-200), vertical: true },
  { name: 'Islom Karimov ko‘chasi', x: worldToMapX(-120), y: worldToMapY(0) },
  { name: 'Buyuk Ipak Yo‘li', x: worldToMapX(260), y: worldToMapY(0) },
  { name: 'Farhod · Algoritm yo‘li', x: worldToMapX(-360), y: worldToMapY(60), vertical: true },
  { name: 'Bunyodkor shoh ko‘chasi', x: worldToMapX(-240), y: worldToMapY(210), vertical: true },
  { name: 'Afrosiyob ko‘chasi', x: worldToMapX(-30), y: worldToMapY(120) },
  { name: 'Navoiy shoh ko‘chasi', x: worldToMapX(-150), y: worldToMapY(-120) },
  { name: 'Lutfiy ko‘chasi', x: worldToMapX(-330), y: worldToMapY(120) },
  { name: 'Ahmad Donish ko‘chasi', x: worldToMapX(110), y: worldToMapY(-360) },
  { name: 'Farg‘ona Yo‘li', x: worldToMapX(240), y: worldToMapY(260), vertical: true },
  { name: 'Parkent ko‘chasi', x: worldToMapX(360), y: worldToMapY(-130), vertical: true },
  { name: 'Yangi Sergeli yo‘li', x: worldToMapX(0), y: worldToMapY(340), vertical: true },
];

function lm(data: Omit<TashkentLandmark, 'x' | 'y'>): TashkentLandmark {
  return {
    ...data,
    x: worldToMapX(data.doorX),
    y: worldToMapY(data.doorZ),
  };
}

export const TASHKENT_LANDMARKS: TashkentLandmark[] = [
  // Central Hero Landmarks
  lm({
    id: 'hoteluz',
    name: 'Hotel Uzbekistan',
    shortName: 'O‘zbekiston',
    district: 'Mirobod tumani',
    street: 'Maxtumquli / Amir Temur',
    wx: 60,
    wz: -60,
    doorX: 0,
    doorZ: -54,
    color: '#fbbf24',
    baseDistanceM: 320,
    basePay: 28000,
  }),
  lm({
    id: 'amirtemur',
    name: 'Amir Temur Xiyoboni',
    shortName: 'Amir Temur',
    district: 'Mirobod tumani',
    street: 'Amir Temur shoh ko‘chasi',
    wx: 0,
    wz: 0,
    doorX: 0,
    doorZ: 34,
    color: '#facc15',
    baseDistanceM: 280,
    basePay: 22000,
  }),
  lm({
    id: 'mustaqillik',
    name: 'Mustaqillik Maydoni',
    shortName: 'Mustaqillik',
    district: 'Yakkasaroy tumani',
    street: 'Islom Karimov ko‘chasi',
    wx: -60,
    wz: -60,
    doorX: -60,
    doorZ: 0,
    color: '#fde047',
    baseDistanceM: 360,
    basePay: 25000,
  }),
  // Uchtepa · Algoritm (explicitly requested!)
  lm({
    id: 'algoritm',
    name: 'Algoritm (Uchtepa)',
    shortName: 'Algoritm',
    district: 'Uchtepa tumani',
    street: 'Farhod / Lutfiy ko‘chasi',
    wx: -420,
    wz: 60,
    doorX: -360,
    doorZ: 60,
    color: '#34d399',
    baseDistanceM: 680,
    basePay: 42000,
  }),
  lm({
    id: 'chorsu',
    name: 'Chorsu Bozori',
    shortName: 'Chorsu',
    district: 'Shayxontohur tumani',
    street: 'Zarqaynar ko‘chasi',
    wx: -180,
    wz: -180,
    doorX: -180,
    doorZ: -120,
    color: '#22d3ee',
    baseDistanceM: 520,
    basePay: 30000,
  }),
  lm({
    id: 'nestone',
    name: 'Nest One (Tashkent City)',
    shortName: 'Nest One',
    district: 'Shayxontohur tumani',
    street: 'Islom Karimov ko‘chasi',
    wx: -180,
    wz: 60,
    doorX: -120,
    doorZ: 60,
    color: '#38bdf8',
    baseDistanceM: 460,
    basePay: 36000,
  }),
  lm({
    id: 'tvtower',
    name: 'Toshkent Teleminorasi',
    shortName: 'Telebachka',
    district: 'Yunusobod tumani',
    street: 'Amir Temur shoh ko‘chasi',
    wx: 60,
    wz: -180,
    doorX: 0,
    doorZ: -180,
    color: '#f43f5e',
    baseDistanceM: 580,
    basePay: 38000,
  }),
  lm({
    id: 'megaplanet',
    name: 'Mega Planet (Yunusobod)',
    shortName: 'Mega Planet',
    district: 'Yunusobod tumani',
    street: 'Ahmad Donish ko‘chasi',
    wx: 60,
    wz: -420,
    doorX: 0,
    doorZ: -360,
    color: '#c084fc',
    baseDistanceM: 760,
    basePay: 45000,
  }),
  lm({
    id: 'bodomzor',
    name: 'Bodomzor / UzExpo',
    shortName: 'Bodomzor',
    district: 'Yunusobod tumani',
    street: 'Amir Temur shoh ko‘chasi',
    wx: 60,
    wz: -300,
    doorX: 0,
    doorZ: -300,
    color: '#38bdf8',
    baseDistanceM: 610,
    basePay: 34000,
  }),
  lm({
    id: 'humo',
    name: 'Humo Arena',
    shortName: 'Humo Arena',
    district: 'Chilonzor tumani',
    street: 'Afrosiyob ko‘chasi',
    wx: -60,
    wz: 180,
    doorX: -60,
    doorZ: 120,
    color: '#60a5fa',
    baseDistanceM: 430,
    basePay: 29000,
  }),
  lm({
    id: 'magiccity',
    name: 'Magic City',
    shortName: 'Magic City',
    district: 'Chilonzor tumani',
    street: 'Bobur ko‘chasi',
    wx: -180,
    wz: 180,
    doorX: -180,
    doorZ: 120,
    color: '#e879f9',
    baseDistanceM: 540,
    basePay: 32000,
  }),
  lm({
    id: 'integro',
    name: 'Chilonzor / Integro',
    shortName: 'Integro',
    district: 'Chilonzor tumani',
    street: 'Bunyodkor shoh ko‘chasi',
    wx: -300,
    wz: 180,
    doorX: -240,
    doorZ: 180,
    color: '#f59e0b',
    baseDistanceM: 640,
    basePay: 38000,
  }),
  lm({
    id: 'qatortol',
    name: 'Qatortol / Farhod Bozori',
    shortName: 'Qatortol',
    district: 'Uchtepa tumani',
    street: 'Lutfiy / Qatortol ko‘chasi',
    wx: -420,
    wz: 180,
    doorX: -360,
    doorZ: 180,
    color: '#2dd4bf',
    baseDistanceM: 710,
    basePay: 41000,
  }),
  lm({
    id: 'minor',
    name: 'Minor Masjidi',
    shortName: 'Minor',
    district: 'Olmazor tumani',
    street: 'Navoiy shoh ko‘chasi',
    wx: -60,
    wz: -180,
    doorX: -60,
    doorZ: -120,
    color: '#e2e8f0',
    baseDistanceM: 490,
    basePay: 26000,
  }),
  lm({
    id: 'beruniy',
    name: 'Beruniy / Talabalar shaharchasi',
    shortName: 'Beruniy',
    district: 'Olmazor tumani',
    street: 'Beruniy ko‘chasi',
    wx: -300,
    wz: -300,
    doorX: -240,
    doorZ: -300,
    color: '#818cf8',
    baseDistanceM: 690,
    basePay: 40000,
  }),
  lm({
    id: 'samarqand',
    name: 'Samarqand Darvoza',
    shortName: 'S. Darvoza',
    district: 'Shayxontohur tumani',
    street: 'Qoratosh ko‘chasi',
    wx: -180,
    wz: -60,
    doorX: -120,
    doorZ: -60,
    color: '#fb7185',
    baseDistanceM: 410,
    basePay: 24000,
  }),
  lm({
    id: 'buyukipak',
    name: 'Buyuk Ipak Yo‘li (TTZ)',
    shortName: 'TTZ',
    district: 'Mirzo Ulug‘bek tumani',
    street: 'Buyuk Ipak Yo‘li',
    wx: 300,
    wz: -180,
    doorX: 240,
    doorZ: -180,
    color: '#a78bfa',
    baseDistanceM: 660,
    basePay: 39000,
  }),
  lm({
    id: 'parkent',
    name: 'Parkent Bozori',
    shortName: 'Parkent',
    district: 'Yashnobod tumani',
    street: 'Parkent ko‘chasi',
    wx: 420,
    wz: -60,
    doorX: 360,
    doorZ: -60,
    color: '#fb923c',
    baseDistanceM: 730,
    basePay: 44000,
  }),
  lm({
    id: 'vokzal',
    name: 'Toshkent Vokzali',
    shortName: 'Vokzal',
    district: 'Mirobod tumani',
    street: 'Turkiston ko‘chasi',
    wx: 180,
    wz: 180,
    doorX: 180,
    doorZ: 120,
    color: '#34d399',
    baseDistanceM: 600,
    basePay: 35000,
  }),
  lm({
    id: 'aeroport',
    name: 'Toshkent Aeroporti',
    shortName: 'Aeroport',
    district: 'Yakkasaroy tumani',
    street: 'Qumariq / Aeroport yo‘li',
    wx: 60,
    wz: 300,
    doorX: 0,
    doorZ: 240,
    color: '#38bdf8',
    baseDistanceM: 740,
    basePay: 48000,
  }),
  lm({
    id: 'qoyliq',
    name: 'Qo‘yliq Bozori',
    shortName: 'Qo‘yliq',
    district: 'Bektemir tumani',
    street: 'Farg‘ona Yo‘li',
    wx: 300,
    wz: 300,
    doorX: 240,
    doorZ: 240,
    color: '#facc15',
    baseDistanceM: 820,
    basePay: 52000,
  }),
  lm({
    id: 'sergeli',
    name: 'Sergeli Avtobozori',
    shortName: 'Sergeli',
    district: 'Sergeli tumani',
    street: 'Yangi Sergeli yo‘li',
    wx: -60,
    wz: 420,
    doorX: 0,
    doorZ: 360,
    color: '#fb923c',
    baseDistanceM: 790,
    basePay: 50000,
  }),
  lm({
    id: 'yangihayot',
    name: 'Yangihayot Index',
    shortName: 'Yangihayot',
    district: 'Yangihayot tumani',
    street: 'Qipchoq ko‘chasi',
    wx: -300,
    wz: 420,
    doorX: -240,
    doorZ: 360,
    color: '#4ade80',
    baseDistanceM: 880,
    basePay: 54000,
  }),
  lm({
    id: 'bektemir',
    name: 'Bektemir / Compass Mall',
    shortName: 'Compass',
    district: 'Bektemir tumani',
    street: 'Katta Halqa Yo‘li',
    wx: 420,
    wz: 420,
    doorX: 360,
    doorZ: 360,
    color: '#f472b6',
    baseDistanceM: 940,
    basePay: 58000,
  }),
];

export const DELIVERY_ITEMS = [
  'Issiq Toshkent oshi',
  'Tandir samsa (10 dona)',
  'Shoshilinch posilka',
  'Gullar guldastasi',
  'Elektronika qutisi',
  'Patir va nonlar',
];

export const TAXI_PASSENGERS = [
  'Azizbek · Biznes',
  'Madina · Standart',
  'Sardor · Komfort+',
  'Dilnoza · Tezkor',
  'Jasur · Premier',
  'Nilufar · Kechki reys',
];

export interface ActiveOrder {
  mode: 'taxi' | 'delivery';
  from: TashkentLandmark;
  to: TashkentLandmark;
  label: string;
  payout: number;
  totalDistM: number;
  remainingDistM: number;
  timeLeftS: number;
  totalTimeS: number;
}

export function getLandmarkById(id: LandmarkKind): TashkentLandmark {
  return TASHKENT_LANDMARKS.find((l) => l.id === id) ?? TASHKENT_LANDMARKS[0];
}

export function findNearestLandmark(wx: number, wz: number): TashkentLandmark {
  let best = TASHKENT_LANDMARKS[0];
  let bestD = Infinity;
  for (const l of TASHKENT_LANDMARKS) {
    const d = Math.hypot(wx - l.doorX, wz - l.doorZ);
    if (d < bestD) {
      bestD = d;
      best = l;
    }
  }
  return best;
}

export function calcDistanceWorldM(ax: number, az: number, bx: number, bz: number): number {
  return Math.max(90, Math.round(Math.hypot(ax - bx, az - bz)));
}

export function createOrder(
  mode: 'taxi' | 'delivery',
  from: TashkentLandmark,
  forcedTarget?: TashkentLandmark
): ActiveOrder {
  const candidates = TASHKENT_LANDMARKS.filter((l) => l.id !== from.id);
  const to =
    forcedTarget && forcedTarget.id !== from.id
      ? forcedTarget
      : candidates[Math.floor(Math.random() * candidates.length)];
  const distM = calcDistanceWorldM(from.doorX, from.doorZ, to.doorX, to.doorZ);
  const rate = mode === 'delivery' ? 75 : 65;
  const payout = Math.round((distM * rate + (mode === 'delivery' ? 14000 : 10000)) / 1000) * 1000;
  const totalTimeS = Math.round(distM / 13 + 30);
  const pool = mode === 'delivery' ? DELIVERY_ITEMS : TAXI_PASSENGERS;
  const label = pool[Math.floor(Math.random() * pool.length)];

  return {
    mode,
    from,
    to,
    label,
    payout,
    totalDistM: distM,
    remainingDistM: distM,
    timeLeftS: totalTimeS,
    totalTimeS,
  };
}

export function formatSom(amount: number): string {
  return `${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`;
}
