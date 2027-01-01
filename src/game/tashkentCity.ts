import * as THREE from 'three';
import {
  BLOCK_CENTERS,
  ROAD_COORDS,
  ROAD_WIDTH,
  TASHKENT_LANDMARKS,
  type LandmarkKind,
} from './tashkentData';
import { buildTashkentLandmark } from './tashkentLandmarks';
import { createCanvasTexture } from './textures';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface CircleCollider {
  cx: number;
  cz: number;
  r: number;
}

export interface TashkentCity {
  group: THREE.Group;
  boxColliders: BoxCollider[];
  circleColliders: CircleCollider[];
  dispose: () => void;
}

function createAptTexture(wallColor: string, accent: string, isGlass = false): THREE.CanvasTexture {
  return createCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = wallColor;
    ctx.fillRect(0, 0, w, h);

    if (isGlass) {
      // Sleek Tashkent City / modern business center curtain wall
      for (let x = 0; x < w; x += 32) {
        ctx.fillStyle = 'rgba(186,230,253,0.22)';
        ctx.fillRect(x, 0, 2, h);
      }
      for (let y = 0; y < h - 48; y += 32) {
        for (let x = 4; x < w - 4; x += 32) {
          const s = Math.sin(x * 2.1 + y * 1.9) * 43758.5;
          const f = s - Math.floor(s);
          ctx.fillStyle = f > 0.62 ? '#7dd3fc' : f > 0.36 ? '#fde68a' : '#0f1c2e';
          ctx.fillRect(x, y + 6, 24, 18);
        }
        ctx.fillStyle = accent;
        ctx.fillRect(0, y, w, 4);
      }
    } else {
      // Authentic Tashkent 9-story panel "dom" with vertical pilasters & loggia balconies!
      for (let x = 0; x < w; x += 64) {
        ctx.fillStyle = accent;
        ctx.fillRect(x, 0, 6, h - 56);
      }
      for (let y = 0; y < h - 56; y += 44) {
        // Floor slab horizontal ledge
        ctx.fillStyle = accent;
        ctx.fillRect(0, y, w, 5);
        for (let x = 10; x < w - 10; x += 64) {
          const s = Math.sin(x * 3.1 + y * 1.7) * 43758.5;
          const f = s - Math.floor(s);
          // Recessed dark balcony opening
          ctx.fillStyle = '#18202c';
          ctx.fillRect(x, y + 8, 48, 30);
          // Glowing apartment window inside balcony
          ctx.fillStyle = f > 0.42 ? '#ffd994' : f > 0.24 ? '#a3c9eb' : '#121824';
          ctx.fillRect(x + 6, y + 10, 36, 18);
          // Balcony railing parapet bar
          ctx.fillStyle = accent;
          ctx.fillRect(x - 1, y + 26, 50, 12);
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.fillRect(x, y + 24, 48, 2);
        }
      }
    }

    // Bright illuminated ground-floor commercial storefronts (1-qavat do'konlar!)
    ctx.fillStyle = '#1e2430';
    ctx.fillRect(0, h - 54, w, 54);
    const shopColors = ['#fde68a', '#bae6fd', '#fed7aa', '#bbf7d0'];
    for (let x = 8, idx = 0; x < w - 8; x += 64, idx++) {
      ctx.fillStyle = shopColors[idx % shopColors.length];
      ctx.globalAlpha = 0.72;
      ctx.fillRect(x, h - 42, 50, 34);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + 24, h - 42, 3, 34);
      // Shop sign ribbon
      ctx.fillStyle = idx % 2 === 0 ? '#0284c7' : '#d97706';
      ctx.fillRect(x, h - 50, 50, 6);
    }
  });
}

function createRoadStripTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const tex = createCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1f2430';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const v = 26 + Math.floor(Math.random() * 20);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.fillStyle = '#d4a72c';
    ctx.fillRect(w / 2 - 5, 0, 3, h);
    ctx.fillRect(w / 2 + 2, 0, 3, h);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    for (let y = 0; y < h; y += 64) {
      ctx.fillRect(w * 0.25 - 2, y + 8, 4, 34);
      ctx.fillRect(w * 0.75 - 2, y + 8, 4, 34);
    }
    ctx.fillStyle = 'rgba(226, 232, 240, 0.52)';
    ctx.fillRect(6, 0, 3, h);
    ctx.fillRect(w - 9, 0, 3, h);
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

const BILLBOARD_ADS: [string, string, string, string][] = [
  ['MALIBU 2', 'TURBO 2.0 · UZAUTO', '#0f172a', '#38bdf8'],
  ['ALGORITM', 'UCHTEPA · 24/7', '#062620', '#34d399'],
  ['O‘ZBEKISTON', 'HOTEL TOSHKENT', '#281d0a', '#fbbf24'],
  ['KORZINKA', 'YANGI SUPERMARKET', '#2b0d14', '#fb7185'],
  ['TASHKENT CITY', 'NEST ONE · MALL', '#0e1d36', '#60a5fa'],
  ['CHORSU BOZORI', 'SHARQONA BOZOR', '#08252d', '#22d3ee'],
  ['HUMO ARENA', 'MUZ SAROYI · SHOU', '#0f1c3a', '#818cf8'],
  ['MAGIC CITY', 'SEHRLI SHAHARCHA', '#261036', '#e879f9'],
  ['MEGA PLANET', 'YUNUSOBOD · SAVDO', '#1f1136', '#c084fc'],
  ['OSH MARKAZI', 'MILLIY TAOMLAR', '#291808', '#f59e0b'],
  ['SERGELI MOTORS', 'AVTOBOZOR · YANGI', '#29150b', '#fb923c'],
  ['AEROPORT', 'XALQARO REYSLAR', '#0c2036', '#38bdf8'],
  ['QO‘YLIQ BOZORI', 'KATTA BOZOR', '#242008', '#facc15'],
  ['DASTAVKA 24/7', 'TEZKOR YETKAZISH', '#0b2619', '#4ade80'],
  ['SAMARQAND', 'DARVOZA MALL', '#2b0e1e', '#f472b6'],
  ['TOSHKENT', 'YANGI SHAHAR', '#101d30', '#93c5fd'],
];

function createBillboardMaterial(title: string, sub: string, bg: string, accent: string): THREE.MeshBasicMaterial {
  const tex = createCanvasTexture(512, 224, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // Subtle diagonal accent stripe
    ctx.fillStyle = `${accent}26`;
    ctx.beginPath();
    ctx.moveTo(w * 0.65, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w * 0.78, h);
    ctx.lineTo(w * 0.48, h);
    ctx.closePath();
    ctx.fill();
    // Glowing crisp frame
    ctx.strokeStyle = accent;
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    // Bold headline
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 66px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, w / 2, h * 0.42, w - 44);
    // Subtitle bar
    ctx.fillStyle = accent;
    ctx.font = '700 30px sans-serif';
    ctx.fillText(sub, w / 2, h * 0.76, w - 50);
  });
  return new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
}

function makeStreetSign(text: string): THREE.Mesh {
  const tex = createCanvasTexture(512, 96, (ctx, w, h) => {
    ctx.fillStyle = '#10345f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 2, w - 28);
  });
  return new THREE.Mesh(
    new THREE.PlaneGeometry(11.5, 2.2),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
  );
}

/**
 * Builds a massive 9×9 drivable Tashkent open city (~1.1 km × 1.1 km, 64 blocks) with:
 * - All 12 districts & 24 iconic landmarks (incl. Hotel Uzbekistan & Uchtepa Algoritm)
 * - Overhead LED banners & roadside advertising billboards across every major avenue
 * - Instanced chinor trees, streetlamps, crosswalks & apartment blocks for smooth 60 FPS
 */
export function buildTashkentCity(maxAnisotropy: number): TashkentCity {
  const group = new THREE.Group();
  const boxColliders: BoxCollider[] = [];
  const circleColliders: CircleCollider[] = [];
  const disposables: { dispose: () => void }[] = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Huge city base ground plane
  const baseGeo = track(new THREE.PlaneGeometry(1320, 1320));
  const baseMat = track(new THREE.MeshStandardMaterial({ color: 0x151b26, roughness: 0.95, metalness: 0.04 }));
  const baseGround = new THREE.Mesh(baseGeo, baseMat);
  baseGround.rotation.x = -Math.PI / 2;
  baseGround.position.y = -0.06;
  group.add(baseGround);

  // Avenue asphalt strips (9 N-S + 9 E-W)
  const roadTex = track(createRoadStripTexture(maxAnisotropy));
  roadTex.repeat.set(1, 56);
  const roadTexEW = track(roadTex.clone());
  roadTexEW.needsUpdate = true;
  roadTexEW.repeat.set(1, 56);

  const roadMatNS = track(
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: roadTex, roughness: 0.72, metalness: 0.08, envMapIntensity: 0.16 })
  );
  const roadMatEW = track(
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: roadTexEW, roughness: 0.72, metalness: 0.08, envMapIntensity: 0.16 })
  );

  const roadLength = 1020;
  const roadGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH, roadLength));
  for (const rx of ROAD_COORDS) {
    const r = new THREE.Mesh(roadGeo, roadMatNS);
    r.rotation.x = -Math.PI / 2;
    r.position.set(rx, 0.01, 0);
    group.add(r);
  }
  for (const rz of ROAD_COORDS) {
    const r = new THREE.Mesh(roadGeo, roadMatEW);
    r.rotation.x = -Math.PI / 2;
    r.rotation.z = Math.PI / 2;
    r.position.set(0, 0.015, rz);
    group.add(r);
  }

  // Intersection pads & instanced zebra crosswalks
  const padGeo = track(new THREE.PlaneGeometry(ROAD_WIDTH + 0.6, ROAD_WIDTH + 0.6));
  const padMat = track(new THREE.MeshStandardMaterial({ color: 0x1f2430, roughness: 0.78 }));
  const stripeGeo = track(new THREE.PlaneGeometry(0.9, 3.0));
  const stripeMat = track(new THREE.MeshBasicMaterial({ color: 0xdbe2ec }));
  const padMatrices: THREE.Matrix4[] = [];
  const stripeMatrices: THREE.Matrix4[] = [];
  const tmpM = new THREE.Matrix4();
  const tmpQ = new THREE.Quaternion();
  const tmpS = new THREE.Vector3(1, 1, 1);

  for (const rx of ROAD_COORDS) {
    for (const rz of ROAD_COORDS) {
      if (rx === 0 && rz === 0) continue;
      tmpQ.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
      tmpM.compose(new THREE.Vector3(rx, 0.025, rz), tmpQ, tmpS);
      padMatrices.push(tmpM.clone());

      // Zebra stripes on intersections inside main grid
      if (Math.abs(rx) <= 360 && Math.abs(rz) <= 360) {
        for (const dir of [-1, 1]) {
          for (let k = -2; k <= 2; k++) {
            tmpQ.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
            tmpM.compose(new THREE.Vector3(rx + k * 2.8, 0.032, rz + dir * 10.6), tmpQ, tmpS);
            stripeMatrices.push(tmpM.clone());
            tmpQ.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, Math.PI / 2));
            tmpM.compose(new THREE.Vector3(rx + dir * 10.6, 0.032, rz + k * 2.8), tmpQ, tmpS);
            stripeMatrices.push(tmpM.clone());
          }
        }
      }
    }
  }
  const padInst = new THREE.InstancedMesh(padGeo, padMat, padMatrices.length);
  padMatrices.forEach((m, i) => padInst.setMatrixAt(i, m));
  padInst.instanceMatrix.needsUpdate = true;
  group.add(padInst);

  const zebraInst = new THREE.InstancedMesh(stripeGeo, stripeMat, stripeMatrices.length);
  stripeMatrices.forEach((m, i) => zebraInst.setMatrixAt(i, m));
  zebraInst.instanceMatrix.needsUpdate = true;
  group.add(zebraInst);

  // Amir Temur Xiyoboni expanded circular ring road asphalt!
  const plazaAsphalt = new THREE.Mesh(track(new THREE.CircleGeometry(37, 36)), padMat);
  plazaAsphalt.rotation.x = -Math.PI / 2;
  plazaAsphalt.position.set(0, 0.026, 0);
  group.add(plazaAsphalt);

  const ringStripe = new THREE.Mesh(
    track(new THREE.RingGeometry(25.2, 25.6, 36)),
    track(new THREE.MeshBasicMaterial({ color: 0xeadb9d, side: THREE.DoubleSide }))
  );
  ringStripe.rotation.x = -Math.PI / 2;
  ringStripe.position.set(0, 0.032, 0);
  group.add(ringStripe);

  // Shared materials
  const sidewalkMat = track(new THREE.MeshStandardMaterial({ color: 0x565e6d, roughness: 0.9 }));
  const lawnMat = track(new THREE.MeshStandardMaterial({ color: 0x1d4732, roughness: 0.95 }));
  const creamTex = track(createAptTexture('#b8afa0', '#d0c7b7'));
  const warmTex = track(createAptTexture('#9f8c7a', '#baa692'));
  const glassTex = track(createAptTexture('#14253d', '#385272', true));
  const aptMats = [
    track(new THREE.MeshStandardMaterial({ color: 0xffffff, map: creamTex, emissive: 0xffd28c, emissiveMap: creamTex, emissiveIntensity: 0.24, roughness: 0.78 })),
    track(new THREE.MeshStandardMaterial({ color: 0xffffff, map: warmTex, emissive: 0xffcb7d, emissiveMap: warmTex, emissiveIntensity: 0.22, roughness: 0.8 })),
    track(new THREE.MeshStandardMaterial({ color: 0xffffff, map: glassTex, emissive: 0x7dd3fc, emissiveMap: glassTex, emissiveIntensity: 0.22, roughness: 0.42, metalness: 0.35 })),
  ];
  const poleM = track(new THREE.MeshStandardMaterial({ color: 0x3f4756, metalness: 0.65, roughness: 0.42 }));

  // Build reusable glowing Tashkent billboard materials
  const billboardMats = BILLBOARD_ADS.map(([t, s, bg, ac]) => {
    const m = createBillboardMaterial(t, s, bg, ac);
    track(m);
    if (m.map) track(m.map);
    return m;
  });
  const bbGeo = track(new THREE.PlaneGeometry(11.5, 5.0));
  const portalGeo = track(new THREE.PlaneGeometry(18.5, 4.2));
  const portalBarGeo = track(new THREE.BoxGeometry(22.6, 0.55, 0.55));
  const portalLegGeo = track(new THREE.BoxGeometry(0.5, 9.2, 0.5));

  // Instanced buffers
  const treeMatrices: THREE.Matrix4[] = [];
  const leafMatrices: THREE.Matrix4[] = [];
  const poleMatrices: THREE.Matrix4[] = [];
  const bulbMatrices: THREE.Matrix4[] = [];
  const bbPoleMatrices: THREE.Matrix4[] = [];
  const slabMatrices: THREE.Matrix4[] = [];
  const lawnMatrices: THREE.Matrix4[] = [];
  const aptMatricesByMat: THREE.Matrix4[][] = [[], [], []];

  const addTree = (x: number, z: number, scale = 1) => {
    tmpQ.identity();
    tmpM.compose(new THREE.Vector3(x, 2.0 * scale, z), tmpQ, new THREE.Vector3(scale, scale, scale));
    treeMatrices.push(tmpM.clone());
    tmpM.compose(new THREE.Vector3(x, 4.9 * scale, z), tmpQ, new THREE.Vector3(scale * 1.15, scale * 0.95, scale * 1.15));
    leafMatrices.push(tmpM.clone());
  };

  const addLamp = (x: number, z: number) => {
    tmpQ.identity();
    tmpM.compose(new THREE.Vector3(x, 3.6, z), tmpQ, tmpS);
    poleMatrices.push(tmpM.clone());
    tmpM.compose(new THREE.Vector3(x, 7.2, z), tmpQ, tmpS);
    bulbMatrices.push(tmpM.clone());
  };

  const addBillboard = (x: number, z: number, rotY: number, adIdx: number) => {
    tmpQ.identity();
    tmpM.compose(new THREE.Vector3(x, 4.2, z), tmpQ, tmpS);
    bbPoleMatrices.push(tmpM.clone());

    const bMesh = new THREE.Mesh(bbGeo, billboardMats[adIdx % billboardMats.length]);
    bMesh.position.set(x, 8.6, z);
    bMesh.rotation.y = rotY;
    group.add(bMesh);
  };

  const landmarkByBlock = new Map<string, LandmarkKind>();
  for (const l of TASHKENT_LANDMARKS) {
    if (l.id === 'amirtemur') continue;
    landmarkByBlock.set(`${l.wx},${l.wz}`, l.id);
  }

  // Central Amir Temur Xiyoboni Roundabout
  const amirTemurMesh = buildTashkentLandmark('amirtemur');
  group.add(amirTemurMesh);
  circleColliders.push({ cx: 0, cz: 0, r: 19.5 });
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6 + 0.3;
    addTree(Math.cos(a) * 14.5, Math.sin(a) * 14.5, 0.95);
  }

  // Build all 64 Tashkent city blocks!
  let adCounter = 0;
  for (const bx of BLOCK_CENTERS) {
    for (const bz of BLOCK_CENTERS) {
      const isCentral = Math.abs(bx) === 60 && Math.abs(bz) === 60;
      const sx = isCentral ? bx + Math.sign(bx) * 6 : bx;
      const sz = isCentral ? bz + Math.sign(bz) * 6 : bz;
      const half = isCentral ? 42 : 47;

      tmpQ.identity();
      tmpM.compose(new THREE.Vector3(sx, 0.14, sz), tmpQ, new THREE.Vector3(half * 2, 0.28, half * 2));
      slabMatrices.push(tmpM.clone());

      tmpM.compose(new THREE.Vector3(sx, 0.15, sz), tmpQ, new THREE.Vector3(half * 2 - 8, 0.3, half * 2 - 8));
      lawnMatrices.push(tmpM.clone());

      const colHalf = half - 2.6;
      boxColliders.push({
        minX: sx - colHalf,
        maxX: sx + colHalf,
        minZ: sz - colHalf,
        maxZ: sz + colHalf,
      });

      const lmKind = landmarkByBlock.get(`${bx},${bz}`);
      if (lmKind) {
        const lmMesh = buildTashkentLandmark(lmKind);
        const sc = lmKind === 'hoteluz' ? 0.92 : isCentral ? 0.88 : 1.0;
        lmMesh.scale.set(sc, sc, sc);
        lmMesh.position.set(sx, 0.26, sz);
        group.add(lmMesh);

        const to = half - 6;
        addTree(sx - to, sz - to, 1.05);
        addTree(sx + to, sz + to, 1.05);
      } else {
        // Instanced dense Tashkent apartment towers & glass offices
        const seed = Math.abs(bx * 7 + bz * 13);
        const layout = [
          [-18, -16, 26, 18 + (seed % 18), 15, seed % 3],
          [18, -16, 24, 20 + ((seed + 5) % 22), 15, (seed + 1) % 3],
          [-16, 18, 28, 16 + ((seed + 9) % 16), 15, (seed + 2) % 3],
          [18, 18, 22, 22 + ((seed + 3) % 24), 16, seed % 3],
        ];
        for (const [ox, oz, w, h, d, mi] of layout) {
          tmpM.compose(new THREE.Vector3(sx + ox, h / 2, sz + oz), tmpQ, new THREE.Vector3(w, h, d));
          aptMatricesByMat[mi].push(tmpM.clone());
        }
        addTree(sx, sz, 1.2);
      }

      // Streetlamps along main corners (2 per block for crisp performance)
      addLamp(sx - (half - 1.6), sz - 24);
      addLamp(sx + (half - 1.6), sz + 24);

      // Rich Tashkent advertising billboards lining street corners!
      if ((Math.abs(bx + bz) / 60) % 2 === 0 || isCentral) {
        const cornerOff = half - 2.2;
        addBillboard(sx - cornerOff, sz + cornerOff, Math.PI * 0.25, adCounter++);
      } else {
        const cornerOff = half - 2.2;
        addBillboard(sx + cornerOff, sz - cornerOff, -Math.PI * 0.75, adCounter++);
      }
    }
  }

  // Push instanced sidewalks, lawns & 160+ neighborhood buildings (just 5 draw calls!)
  const unitBox = track(new THREE.BoxGeometry(1, 1, 1));
  const slabInst = new THREE.InstancedMesh(unitBox, sidewalkMat, slabMatrices.length);
  slabMatrices.forEach((m, i) => slabInst.setMatrixAt(i, m));
  slabInst.instanceMatrix.needsUpdate = true;
  group.add(slabInst);

  const lawnInst = new THREE.InstancedMesh(unitBox, lawnMat, lawnMatrices.length);
  lawnMatrices.forEach((m, i) => lawnInst.setMatrixAt(i, m));
  lawnInst.instanceMatrix.needsUpdate = true;
  group.add(lawnInst);

  aptMatricesByMat.forEach((mats, idx) => {
    if (!mats.length) return;
    const inst = new THREE.InstancedMesh(unitBox, aptMats[idx], mats.length);
    mats.forEach((m, i) => inst.setMatrixAt(i, m));
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  });

  // Grand overhead LED advertising portals spanning major Tashkent avenues!
  const portals: [number, number, number, number][] = [
    [0, -68, 0, 0], // Amir Temur · Malibu 2
    [0, 145, 0, 14], // South Amir Temur
    [0, -255, 0, 8], // Yunusobod · Mega Planet
    [-120, 15, 0, 4], // Tashkent City · Nest One
    [-360, 15, 0, 1], // Uchtepa · Algoritm!
    [-360, 145, 0, 9], // Qatortol / Farhod
    [-240, 140, 0, 6], // Chilonzor / Bunyodkor
    [120, -45, 0, 2], // Hotel O'zbekiston side
    [-145, 0, Math.PI / 2, 5], // Islom Karimov -> Chorsu
    [155, 0, Math.PI / 2, 13], // Buyuk Ipak Yo'li
    [-265, 120, Math.PI / 2, 7], // Lutfiy / Magic City
    [260, 240, Math.PI / 2, 12], // Qo'yliq
  ];
  for (const [px, pz, rotY, adIdx] of portals) {
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    pg.rotation.y = rotY;
    for (const sx of [-11, 11]) {
      const leg = new THREE.Mesh(portalLegGeo, poleM);
      leg.position.set(sx, 4.6, 0);
      pg.add(leg);
    }
    const bar = new THREE.Mesh(portalBarGeo, poleM);
    bar.position.set(0, 9.2, 0);
    pg.add(bar);
    const panel = new THREE.Mesh(portalGeo, billboardMats[adIdx % billboardMats.length]);
    panel.position.set(0, 10.6, 0);
    pg.add(panel);
    group.add(pg);
  }

  // Instanced Chinor trees (2 draw calls total!)
  const trunkG = track(new THREE.CylinderGeometry(0.24, 0.38, 4.0, 6));
  const trunkM = track(new THREE.MeshStandardMaterial({ color: 0x4c3728, roughness: 0.92 }));
  const trunkInst = new THREE.InstancedMesh(trunkG, trunkM, treeMatrices.length);
  treeMatrices.forEach((m, i) => trunkInst.setMatrixAt(i, m));
  trunkInst.instanceMatrix.needsUpdate = true;
  group.add(trunkInst);

  const leafG = track(new THREE.IcosahedronGeometry(2.6, 0));
  const leafM = track(new THREE.MeshStandardMaterial({ color: 0x266b43, roughness: 0.92, flatShading: true }));
  const leafInst = new THREE.InstancedMesh(leafG, leafM, leafMatrices.length);
  leafMatrices.forEach((m, i) => leafInst.setMatrixAt(i, m));
  leafInst.instanceMatrix.needsUpdate = true;
  group.add(leafInst);

  // Instanced warm Tashkent streetlamps & billboard poles
  const poleG = track(new THREE.CylinderGeometry(0.12, 0.16, 7.2, 5));
  const poleInst = new THREE.InstancedMesh(poleG, poleM, poleMatrices.length);
  poleMatrices.forEach((m, i) => poleInst.setMatrixAt(i, m));
  poleInst.instanceMatrix.needsUpdate = true;
  group.add(poleInst);

  const bbPoleG = track(new THREE.CylinderGeometry(0.22, 0.28, 8.4, 6));
  const bbPoleInst = new THREE.InstancedMesh(bbPoleG, poleM, bbPoleMatrices.length);
  bbPoleMatrices.forEach((m, i) => bbPoleInst.setMatrixAt(i, m));
  bbPoleInst.instanceMatrix.needsUpdate = true;
  group.add(bbPoleInst);

  const bulbG = track(new THREE.SphereGeometry(0.45, 6, 5));
  const bulbM = track(new THREE.MeshBasicMaterial({ color: 0xffdf9e }));
  const bulbInst = new THREE.InstancedMesh(bulbG, bulbM, bulbMatrices.length);
  bulbMatrices.forEach((m, i) => bulbInst.setMatrixAt(i, m));
  bulbInst.instanceMatrix.needsUpdate = true;
  group.add(bulbInst);

  // Authentic blue/white Tashkent avenue signs
  const signSpots: [string, number, number, number][] = [
    ['AMIR TEMUR KO‘CHASI', 14, 7.5, 42],
    ['ISLOM KARIMOV KO‘CHASI', -48, 7.5, 13],
    ['BUYUK IPAK YO‘LI', 132, 7.5, 13],
    ['FARHOD · ALGORITM', -346, 7.5, 42],
    ['LUTFIY KO‘CHASI', -310, 7.5, 132],
    ['BUNYODKOR KO‘CHASI', -226, 7.5, 180],
    ['AFROSIYOB KO‘CHASI', -18, 7.5, 108],
    ['NAVOIY KO‘CHASI', -118, 7.5, -108],
    ['AHMAD DONISH · YUNUSOBOD', 18, 7.5, -346],
  ];
  for (const [label, x, y, z] of signSpots) {
    const sign = makeStreetSign(label);
    sign.position.set(x, y, z);
    group.add(sign);
    const sPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 7.5, 5)), poleM);
    sPole.position.set(x, 3.75, z);
    group.add(sPole);
  }

  return {
    group,
    boxColliders,
    circleColliders,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
