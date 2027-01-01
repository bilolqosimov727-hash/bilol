import * as THREE from 'three';
import type { CabinState } from './types';
import {
  createBrushedMetalMap,
  createHeadlinerFabricMap,
  createLeatherBumpMap,
  createPerforatedLeatherMaps,
  createSpeakerGrilleMap,
  createSteeringControlsTexture,
  drawMalibuCluster,
  drawMyLinkScreen,
  drawRearviewMirror,
} from './textures';

export interface MalibuInteriorHandle {
  group: THREE.Group;
  steeringWheel: THREE.Group;
  gearShifter: THREE.Group;
  updateDynamicDisplays: (params: {
    speedKmh: number;
    rpmK: number;
    steer: number;
    gearLabel: string;
    cabin: CabinState;
    blinkLit: boolean;
    leftSignal: boolean;
    rightSignal: boolean;
    nosActive: boolean;
    scrollOffset: number;
    timeLabel: string;
    navLabel?: string;
  }) => void;
  dispose: () => void;
}

/** Creates a rounded-rectangle THREE.Shape centered at (0,0) */
function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw, hh);
  const s = new THREE.Shape();
  s.moveTo(-hw + rad, -hh);
  s.lineTo(hw - rad, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw, hh - rad);
  s.quadraticCurveTo(hw, hh, hw - rad, hh);
  s.lineTo(-hw + rad, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  s.lineTo(-hw, -hh + rad);
  s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return s;
}

/** Builds a clean extruded trapezoidal bezel shape */
function createChevroletBowtie(
  materialGold: THREE.Material,
  materialChrome: THREE.Material,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  // Classic Chevrolet bowtie silhouette
  s.moveTo(-0.022 * scale, -0.005 * scale);
  s.lineTo(-0.006 * scale, -0.005 * scale);
  s.lineTo(-0.006 * scale, -0.0095 * scale);
  s.lineTo(0.006 * scale, -0.0095 * scale);
  s.lineTo(0.006 * scale, -0.005 * scale);
  s.lineTo(0.019 * scale, -0.005 * scale);
  s.lineTo(0.024 * scale, 0.005 * scale);
  s.lineTo(0.006 * scale, 0.005 * scale);
  s.lineTo(0.006 * scale, 0.0095 * scale);
  s.lineTo(-0.006 * scale, 0.0095 * scale);
  s.lineTo(-0.006 * scale, 0.005 * scale);
  s.lineTo(-0.026 * scale, 0.005 * scale);
  s.closePath();

  const outer = new THREE.Mesh(
    new THREE.ExtrudeGeometry(s, {
      depth: 0.003 * scale,
      bevelEnabled: true,
      bevelSize: 0.0014 * scale,
      bevelThickness: 0.0012 * scale,
      bevelSegments: 2,
    }),
    materialChrome
  );
  g.add(outer);

  const inner = new THREE.Mesh(
    new THREE.ExtrudeGeometry(s, {
      depth: 0.0038 * scale,
      bevelEnabled: false,
    }),
    materialGold
  );
  inner.scale.set(0.84, 0.78, 1);
  inner.position.z = 0.0015 * scale;
  g.add(inner);

  return g;
}

export function buildMalibuInterior(maxAnisotropy: number): MalibuInteriorHandle {
  const group = new THREE.Group();
  const texturesToDispose: THREE.Texture[] = [];

  // Procedural surface textures
  const leatherBump = createLeatherBumpMap(8, 8);
  const dashBump = createLeatherBumpMap(12, 6);
  const perfSeat = createPerforatedLeatherMaps();
  const headlinerTex = createHeadlinerFabricMap();
  const speakerTex = createSpeakerGrilleMap();
  const brushedTex = createBrushedMetalMap();
  const leftCtrlTex = createSteeringControlsTexture('left');
  const rightCtrlTex = createSteeringControlsTexture('right');
  [
    leatherBump,
    dashBump,
    perfSeat.map,
    perfSeat.bumpMap,
    headlinerTex,
    speakerTex,
    brushedTex,
    leftCtrlTex,
    rightCtrlTex,
  ].forEach((t) => {
    t.anisotropy = maxAnisotropy;
    texturesToDispose.push(t);
  });

  // Fast calibrated PBR materials matching the attached Malibu photo at rock-solid 60 FPS
  const dashSoftMat = new THREE.MeshStandardMaterial({
    color: 0x262c34,
    roughness: 0.78,
    metalness: 0.04,
    envMapIntensity: 0.48,
  });
  const dashDarkMat = new THREE.MeshStandardMaterial({
    color: 0x171b22,
    roughness: 0.68,
    metalness: 0.06,
    envMapIntensity: 0.36,
  });
  const leatherSmoothMat = new THREE.MeshStandardMaterial({
    color: 0x222831,
    roughness: 0.54,
    metalness: 0.05,
    envMapIntensity: 0.5,
  });
  const seatPerfMat = new THREE.MeshStandardMaterial({
    map: perfSeat.map,
    roughness: 0.58,
    metalness: 0.04,
    envMapIntensity: 0.42,
  });
  const pianoBlackMat = new THREE.MeshStandardMaterial({
    color: 0x0a0e14,
    roughness: 0.22,
    metalness: 0.22,
    envMapIntensity: 0.55,
  });
  const satinChromeMat = new THREE.MeshStandardMaterial({
    color: 0xc2cbd6,
    map: brushedTex,
    metalness: 0.72,
    roughness: 0.30,
    envMapIntensity: 0.68,
  });
  const brightChromeMat = new THREE.MeshStandardMaterial({
    color: 0xd0d8e4,
    metalness: 0.80,
    roughness: 0.22,
    envMapIntensity: 0.78,
  });
  const goldEmblemMat = new THREE.MeshStandardMaterial({
    color: 0xc99a32,
    metalness: 0.72,
    roughness: 0.3,
    envMapIntensity: 0.65,
  });
  const headlinerMat = new THREE.MeshStandardMaterial({
    map: headlinerTex,
    color: 0xd2d0c8,
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });
  const carpetMat = new THREE.MeshStandardMaterial({
    color: 0x0b0d12,
    roughness: 0.98,
    metalness: 0.0,
    envMapIntensity: 0.1,
  });
  const stitchMat = new THREE.MeshStandardMaterial({
    color: 0x8e99a8,
    roughness: 0.65,
    metalness: 0.08,
  });
  const glassTintMat = new THREE.MeshBasicMaterial({
    color: 0x7ba8cf,
    transparent: true,
    opacity: 0.06,
    depthWrite: false,
  });
  const sideGlassMat = new THREE.MeshBasicMaterial({
    color: 0x162433,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  });

  // Dynamic Canvas Textures (generateMipmaps=false + LinearFilter = 8x faster GPU upload!)
  const clusterCanvas = document.createElement('canvas');
  clusterCanvas.width = 512;
  clusterCanvas.height = 192;
  const clusterCtx = clusterCanvas.getContext('2d')!;
  clusterCtx.setTransform(512 / 840, 0, 0, 192 / 310, 0, 0);
  const clusterTex = new THREE.CanvasTexture(clusterCanvas);
  clusterTex.colorSpace = THREE.SRGBColorSpace;
  clusterTex.generateMipmaps = false;
  clusterTex.minFilter = THREE.LinearFilter;
  clusterTex.magFilter = THREE.LinearFilter;
  texturesToDispose.push(clusterTex);

  const myLinkCanvas = document.createElement('canvas');
  myLinkCanvas.width = 384;
  myLinkCanvas.height = 248;
  const myLinkCtx = myLinkCanvas.getContext('2d')!;
  myLinkCtx.setTransform(384 / 640, 0, 0, 248 / 410, 0, 0);
  const myLinkTex = new THREE.CanvasTexture(myLinkCanvas);
  myLinkTex.colorSpace = THREE.SRGBColorSpace;
  myLinkTex.generateMipmaps = false;
  myLinkTex.minFilter = THREE.LinearFilter;
  myLinkTex.magFilter = THREE.LinearFilter;
  texturesToDispose.push(myLinkTex);

  const mirrorCanvas = document.createElement('canvas');
  mirrorCanvas.width = 192;
  mirrorCanvas.height = 64;
  const mirrorCtx = mirrorCanvas.getContext('2d')!;
  const mirrorTex = new THREE.CanvasTexture(mirrorCanvas);
  mirrorTex.colorSpace = THREE.SRGBColorSpace;
  mirrorTex.generateMipmaps = false;
  mirrorTex.minFilter = THREE.LinearFilter;
  mirrorTex.magFilter = THREE.LinearFilter;
  texturesToDispose.push(mirrorTex);

  // NOTE: No PointLight inside cabin! Adding a PointLight forces EVERY city mesh in the
  // entire 64-block world to recompile shaders & run an extra per-pixel light pass!

  // Helper
  const boxG = new THREE.BoxGeometry(1, 1, 1);
  const addBox = (
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    rx = 0,
    ry = 0,
    rz = 0
  ) => {
    const m = new THREE.Mesh(boxG, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    group.add(m);
    return m;
  };

  // =========================================================================
  // 1. FLOOR, FIREWALL & FOOTWELL
  // =========================================================================
  addBox(carpetMat, 0, 0.25, 0.15, 1.82, 0.08, 2.2);
  addBox(carpetMat, 0, 0.62, -0.98, 1.82, 0.78, 0.14);
  addBox(dashDarkMat, 0, 0.98, -1.04, 1.84, 0.34, 0.12);

  // Footwell pedals (driver side X = -0.42)
  for (const [px, py, pz, pw, ph] of [
    [-0.56, 0.42, -0.78, 0.055, 0.12],
    [-0.43, 0.43, -0.78, 0.095, 0.085],
    [-0.29, 0.41, -0.78, 0.045, 0.15],
  ]) {
    addBox(satinChromeMat, px, py, pz, pw, ph, 0.016, -0.42, 0, 0);
    addBox(dashDarkMat, px, py + 0.01, pz + 0.008, pw * 0.65, ph * 0.72, 0.008, -0.42, 0, 0);
  }

  // =========================================================================
  // 2. DUAL-COCKPIT SCULPTED DASHBOARD (EXACT 9TH-GEN MALIBU CURVE)
  // =========================================================================
  // Main curving upper dashboard profile extruded left-to-right via Y-rotation
  const dashBodyShape = new THREE.Shape();
  dashBodyShape.moveTo(-0.42, 0.74);
  dashBodyShape.lineTo(0.20, 0.74);
  dashBodyShape.quadraticCurveTo(0.28, 0.96, 0.14, 1.07);
  dashBodyShape.quadraticCurveTo(-0.08, 1.12, -0.42, 1.12);
  dashBodyShape.closePath();

  const dashMain = new THREE.Mesh(
    new THREE.ExtrudeGeometry(dashBodyShape, {
      depth: 1.72,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.03,
      bevelSegments: 4,
      curveSegments: 16,
    }),
    dashSoftMat
  );
  dashMain.geometry.translate(0, 0, -0.86);
  dashMain.geometry.rotateY(-Math.PI / 2);
  dashMain.position.set(0, 0, -0.80);
  group.add(dashMain);

  // Subtle curved lower dashboard knee bolster deck
  addBox(dashDarkMat, -0.48, 0.70, -0.58, 0.66, 0.24, 0.42, -0.18, 0.06, 0);
  addBox(dashDarkMat, 0.50, 0.69, -0.60, 0.68, 0.24, 0.40, -0.16, -0.08, 0);

  // Passenger sculpted concave recessed horizontal blade (iconic Malibu right dash sweep)
  addBox(dashSoftMat, 0.47, 1.035, -0.58, 0.74, 0.09, 0.30, -0.06, -0.09, 0);
  addBox(leatherSmoothMat, 0.48, 0.90, -0.54, 0.72, 0.11, 0.22, 0.14, -0.09, 0);
  // Sweeping satin-chrome horizontal spear blade across passenger dash
  const spearCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.20, 0.875, -0.46),
    new THREE.Vector3(0.45, 0.88, -0.49),
    new THREE.Vector3(0.70, 0.905, -0.52),
    new THREE.Vector3(0.84, 0.955, -0.55),
  ]);
  group.add(
    new THREE.Mesh(new THREE.TubeGeometry(spearCurve, 28, 0.0085, 8, false), satinChromeMat)
  );
  // Upper passenger soft-stitch line along brow
  const passStitchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.20, 0.985, -0.49),
    new THREE.Vector3(0.48, 0.985, -0.51),
    new THREE.Vector3(0.80, 0.995, -0.56),
  ]);
  group.add(
    new THREE.Mesh(new THREE.TubeGeometry(passStitchCurve, 22, 0.0022, 6, false), stitchMat)
  );

  // Slight sweeping wing eyebrow curves along top of dash hugging windshield base
  const cowlCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.86, 1.08, -0.78),
    new THREE.Vector3(-0.42, 1.13, -0.76),
    new THREE.Vector3(0.0, 1.11, -0.82),
    new THREE.Vector3(0.44, 1.09, -0.78),
    new THREE.Vector3(0.86, 1.07, -0.74),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(cowlCurve, 36, 0.024, 10, false), dashSoftMat));

  // Center solar/light sensor dome on dash top ahead of MyLink screen
  const solarDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.024, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    pianoBlackMat
  );
  solarDome.position.set(0, 1.115, -0.79);
  solarDome.scale.set(1.2, 0.6, 1.0);
  group.add(solarDome);

  // Far-right & far-left swept teardrop horizontal air vents
  for (const side of [-1, 1]) {
    const vx = side * 0.72;
    const vy = 0.96;
    const vz = -0.53;
    const ry = -side * 0.24;
    addBox(satinChromeMat, vx, vy, vz, 0.175, 0.064, 0.04, 0, ry, side * 0.14);
    addBox(pianoBlackMat, vx, vy, vz + 0.008, 0.155, 0.048, 0.036, 0, ry, side * 0.14);
    for (let i = -1; i <= 1; i++) {
      addBox(
        satinChromeMat,
        vx,
        vy + i * 0.014,
        vz + 0.024,
        0.135,
        0.004,
        0.008,
        0,
        ry,
        side * 0.14
      );
    }
    // Vent control knob
    addBox(brightChromeMat, vx + side * 0.025, vy, vz + 0.028, 0.012, 0.012, 0.01, 0, ry, 0);
  }

  // =========================================================================
  // 3. INSTRUMENT CLUSTER BINNACLE (ARCHED MALIBU HOOD + DUAL ANALOG + DIC)
  // =========================================================================
  // Sculpted arched hood over cluster
  const hoodShape = new THREE.Shape();
  hoodShape.absarc(0, 0, 0.265, Math.PI * 0.12, Math.PI * 0.88, false);
  hoodShape.lineTo(-0.22, -0.02);
  hoodShape.absarc(0, -0.02, 0.23, Math.PI * 0.86, Math.PI * 0.14, true);
  hoodShape.closePath();

  const binnacleHood = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hoodShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.015,
      bevelSegments: 4,
      curveSegments: 24,
    }),
    dashSoftMat
  );
  binnacleHood.position.set(-0.42, 0.955, -0.66);
  binnacleHood.scale.set(1.16, 0.96, 1);
  group.add(binnacleHood);

  // Dark recessed backing box inside binnacle (well behind clusterPlane!)
  addBox(pianoBlackMat, -0.42, 1.052, -0.536, 0.50, 0.20, 0.024);

  // High-resolution dynamic Malibu dual-pod + center DIC screen (cleanly in front of dashMain & backing!)
  const clusterPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.175),
    new THREE.MeshBasicMaterial({ map: clusterTex })
  );
  clusterPlane.position.set(-0.42, 1.055, -0.512);
  clusterPlane.rotation.x = -0.05;
  group.add(clusterPlane);

  // Subtle brushed-silver horizontal brow trim under cluster
  addBox(satinChromeMat, -0.42, 0.964, -0.502, 0.44, 0.008, 0.015);

  // =========================================================================
  // 4. SIGNATURE CENTER STACK: 8" MYLINK SCREEN + ANGLED CHROME V-VENTS
  // =========================================================================
  const stackGroup = new THREE.Group();
  stackGroup.position.set(0, 0.935, -0.51);
  stackGroup.rotation.x = -0.14;
  group.add(stackGroup);

  // Upper floating dash deck behind screen
  const deckGeo = new THREE.BoxGeometry(0.46, 0.36, 0.15);
  const deckMesh = new THREE.Mesh(deckGeo, dashDarkMat);
  deckMesh.position.set(0, 0.02, -0.07);
  stackGroup.add(deckMesh);

  // Iconic thick V-shaped / trapezoidal satin-chrome surround wrapping MyLink + vertical vents + climate stack
  const vFrameOuter = new THREE.Shape();
  vFrameOuter.moveTo(-0.242, 0.148);
  vFrameOuter.lineTo(-0.150, 0.148);
  vFrameOuter.lineTo(-0.142, 0.128);
  vFrameOuter.lineTo(0.142, 0.128);
  vFrameOuter.lineTo(0.150, 0.148);
  vFrameOuter.lineTo(0.242, 0.148);
  vFrameOuter.lineTo(0.194, -0.175);
  vFrameOuter.quadraticCurveTo(0.184, -0.215, 0.125, -0.220);
  vFrameOuter.lineTo(-0.125, -0.220);
  vFrameOuter.quadraticCurveTo(-0.184, -0.215, -0.194, -0.175);
  vFrameOuter.closePath();

  const vFrameHole = new THREE.Path();
  vFrameHole.moveTo(-0.160, 0.128);
  vFrameHole.lineTo(0.160, 0.128);
  vFrameHole.lineTo(0.154, -0.055);
  vFrameHole.lineTo(0.148, -0.165);
  vFrameHole.quadraticCurveTo(0.142, -0.194, 0.100, -0.198);
  vFrameHole.lineTo(-0.100, -0.198);
  vFrameHole.quadraticCurveTo(-0.142, -0.194, -0.148, -0.165);
  vFrameHole.lineTo(-0.154, -0.055);
  vFrameHole.closePath();
  vFrameOuter.holes.push(vFrameHole);

  const vFrame = new THREE.Mesh(
    new THREE.ExtrudeGeometry(vFrameOuter, {
      depth: 0.022,
      bevelEnabled: true,
      bevelSize: 0.006,
      bevelThickness: 0.006,
      bevelSegments: 3,
    }),
    satinChromeMat
  );
  vFrame.position.set(0, 0.0, 0.0);
  stackGroup.add(vFrame);

  // Dark piano-black center stack face inside chrome surround
  const stackFace = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedRectShape(0.328, 0.342, 0.032), {
      depth: 0.018,
      bevelEnabled: false,
    }),
    pianoBlackMat
  );
  stackFace.position.set(0, -0.032, -0.004);
  stackGroup.add(stackFace);

  // 8" MyLink Touchscreen bezel (slightly proud rounded black glass frame)
  const screenBezel = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedRectShape(0.282, 0.172, 0.016), {
      depth: 0.012,
      bevelEnabled: true,
      bevelSize: 0.003,
      bevelThickness: 0.004,
      bevelSegments: 3,
    }),
    pianoBlackMat
  );
  screenBezel.position.set(0, 0.072, 0.012);
  stackGroup.add(screenBezel);

  // MyLink Live Display Plane
  const myLinkPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.258, 0.152),
    new THREE.MeshBasicMaterial({ map: myLinkTex })
  );
  myLinkPlane.position.set(0, 0.072, 0.0285);
  stackGroup.add(myLinkPlane);

  // Left & Right Angled Vertical Air Vents flanking the MyLink screen (EXACT signature Malibu trait!)
  for (const side of [-1, 1]) {
    const ventGroup = new THREE.Group();
    ventGroup.position.set(side * 0.188, 0.045, 0.020);
    ventGroup.rotation.z = -side * 0.16;
    ventGroup.rotation.y = side * 0.18;
    stackGroup.add(ventGroup);

    // Chrome inner outline
    const vo = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.182, 0.016), satinChromeMat);
    ventGroup.add(vo);
    // Deep black vent cavity
    const vc = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.162, 0.018), dashDarkMat);
    vc.position.z = 0.003;
    ventGroup.add(vc);
    // Horizontal satin louvers inside vertical vent
    for (let j = -3; j <= 3; j++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.004, 0.012), satinChromeMat);
      blade.position.set(0, j * 0.020, 0.011);
      ventGroup.add(blade);
    }
    // Thumb adjuster tab
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.013, 0.014), brightChromeMat);
    tab.position.set(0, 0, 0.014);
    ventGroup.add(tab);
  }

  // Thin physical button strip + rotary volume knob right beneath the MyLink screen
  const btnBar = new THREE.Mesh(new THREE.BoxGeometry(0.278, 0.032, 0.016), dashDarkMat);
  btnBar.position.set(0, -0.036, 0.014);
  stackGroup.add(btnBar);

  // Small silver button divider dots + center volume knob
  const volKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.014, 0.018, 22), satinChromeMat);
  volKnob.rotation.x = Math.PI / 2;
  volKnob.position.set(0, -0.036, 0.024);
  stackGroup.add(volKnob);
  const volCap = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.020, 20), pianoBlackMat);
  volCap.rotation.x = Math.PI / 2;
  volCap.position.set(0, -0.036, 0.024);
  stackGroup.add(volCap);

  // Red Hazard triangle button next to the media strip
  const hazardMat = new THREE.MeshBasicMaterial({ color: 0x7c1d1d });
  const hazardBtn = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.018, 0.010), hazardMat);
  hazardBtn.position.set(-0.072, -0.036, 0.024);
  stackGroup.add(hazardBtn);

  // Climate Control Buttons Row (AC, Defrost, Seat Heat LEDs)
  const acLedMat = new THREE.MeshBasicMaterial({ color: 0x29445c });
  const heatLedMat = new THREE.MeshBasicMaterial({ color: 0x4d3426 });
  const defLedMat = new THREE.MeshBasicMaterial({ color: 0x29445c });
  const seatLedMat = new THREE.MeshBasicMaterial({ color: 0x4d3426 });

  const cliLedMats = [seatLedMat, acLedMat, defLedMat, heatLedMat, seatLedMat];
  for (let i = 0; i < 5; i++) {
    const bx = -0.10 + i * 0.05;
    const bMesh = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.018, 0.010), dashDarkMat);
    bMesh.position.set(bx, -0.088, 0.020);
    stackGroup.add(bMesh);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.004, 0.005), cliLedMats[i]);
    led.position.set(bx, -0.081, 0.026);
    stackGroup.add(led);
  }

  // Three Signature Malibu Climate Rotary Dials (Driver Temp, Fan Speed, Passenger Temp)
  const dialRings: THREE.MeshBasicMaterial[] = [];
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * 0.095;
    const rOuter = i === 1 ? 0.022 : 0.028;
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(rOuter, rOuter + 0.002, 0.022, 28),
      satinChromeMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(dx, -0.142, 0.022);
    stackGroup.add(ring);

    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(rOuter * 0.78, rOuter * 0.78, 0.024, 24),
      pianoBlackMat
    );
    inner.rotation.x = Math.PI / 2;
    inner.position.set(dx, -0.142, 0.023);
    stackGroup.add(inner);

    const haloMat = new THREE.MeshBasicMaterial({
      color: i === 1 ? 0x90a8c0 : 0x38bdf8,
    });
    dialRings.push(haloMat);
    const halo = new THREE.Mesh(new THREE.RingGeometry(rOuter * 0.50, rOuter * 0.62, 24), haloMat);
    halo.position.set(dx, -0.142, 0.036);
    stackGroup.add(halo);
  }

  // =========================================================================
  // 5. CENTER CONSOLE TUNNEL, SHIFTER, CUPHOLDERS & BROAD ARMREST
  // =========================================================================
  // Main tunnel spine
  addBox(leatherSmoothMat, 0, 0.52, 0.05, 0.36, 0.42, 1.15);
  // Sloping bridge up to climate stack
  addBox(dashDarkMat, 0, 0.695, -0.34, 0.34, 0.14, 0.32, 0.38, 0, 0);

  // Brushed satin-silver U-trim frame on top of shifter console
  addBox(satinChromeMat, 0, 0.735, -0.02, 0.31, 0.012, 0.48);
  // Glossy piano-black gear shift & cupholder deck
  addBox(pianoBlackMat, 0, 0.742, -0.02, 0.282, 0.012, 0.452);

  // Small covered cubby door forward of shifter
  addBox(dashDarkMat, 0, 0.748, -0.20, 0.24, 0.010, 0.10);
  addBox(satinChromeMat, 0, 0.754, -0.155, 0.09, 0.004, 0.006);

  // Automatic Gear Shifter (shifted slightly left of center like the Malibu photo!)
  const gearShifter = new THREE.Group();
  gearShifter.position.set(-0.052, 0.748, -0.04);
  group.add(gearShifter);

  // Shifter leather boot base
  const bootBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.115, 0.012, 0.155),
    satinChromeMat
  );
  gearShifter.add(bootBase);
  const boot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.054, 0.092, 12),
    leatherSmoothMat
  );
  boot.position.y = 0.048;
  gearShifter.add(boot);
  // Stalk
  const stalk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.014, 0.06, 16),
    brightChromeMat
  );
  stalk.position.y = 0.102;
  gearShifter.add(stalk);
  // Sculpted Malibu T-handle knob (leather top + chrome side trim)
  const knobBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.052, 0.036, 0.088),
    leatherSmoothMat
  );
  knobBody.position.set(0, 0.136, 0.006);
  gearShifter.add(knobBody);
  const knobCap = new THREE.Mesh(
    new THREE.BoxGeometry(0.044, 0.010, 0.072),
    satinChromeMat
  );
  knobCap.position.set(0, 0.154, 0.004);
  gearShifter.add(knobCap);
  const knobTrigger = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.018, 0.016),
    brightChromeMat
  );
  knobTrigger.position.set(0, 0.134, -0.040);
  gearShifter.add(knobTrigger);

  // Tiny illuminated P R N D M strip left of shifter
  const gateGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.016, 0.095),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  gateGlow.rotation.x = -Math.PI / 2;
  gateGlow.position.set(-0.122, 0.750, -0.04);
  group.add(gateGlow);

  // Dual Recessed Cupholders (Right side of shifter console, exact Malibu layout!)
  for (const cz of [-0.055, 0.068]) {
    const cx = 0.068;
    const chRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.046, 0.0045, 10, 28),
      satinChromeMat
    );
    chRing.rotation.x = Math.PI / 2;
    chRing.position.set(cx, 0.749, cz);
    group.add(chRing);
    const chWell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.040, 0.036, 24),
      carpetMat
    );
    chWell.position.set(cx, 0.731, cz);
    group.add(chWell);
  }

  // Electronic parking brake switch behind shifter
  addBox(dashDarkMat, -0.058, 0.750, 0.11, 0.042, 0.014, 0.055);
  addBox(satinChromeMat, -0.058, 0.758, 0.11, 0.030, 0.004, 0.008);

  // Broad, Rounded Padded Center Armrest Lid (bottom center of reference photo!)
  const armrestShape = roundedRectShape(0.265, 0.13, 0.048);
  const armrestMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(armrestShape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelSize: 0.014,
      bevelThickness: 0.022,
      bevelSegments: 4,
    }),
    leatherSmoothMat
  );
  armrestMesh.position.set(0, 0.765, 0.19);
  group.add(armrestMesh);
  // Subtle twin contrast stitching seams along armrest crown
  for (const sx of [-0.095, 0.095]) {
    addBox(stitchMat, sx, 0.844, 0.41, 0.0025, 0.002, 0.38);
  }

  // =========================================================================
  // 6. SCULPTED 3-SPOKE CHEVROLET MALIBU STEERING WHEEL (1-TO-1 MATCH)
  // =========================================================================
  const columnHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.135, 0.105, 0.22),
    dashDarkMat
  );
  columnHousing.position.set(-0.42, 0.905, -0.40);
  columnHousing.rotation.x = -0.22;
  group.add(columnHousing);

  // Left turn-signal stalk & right wiper stalk behind wheel
  for (const side of [-1, 1]) {
    const stalkBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.010, 0.012, 0.155, 12),
      dashDarkMat
    );
    stalkBar.rotation.z = Math.PI / 2;
    stalkBar.position.set(-0.42 + side * 0.115, 0.985, -0.355);
    stalkBar.rotation.y = side * 0.18;
    group.add(stalkBar);
    const stalkTip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.011, 0.032, 12),
      satinChromeMat
    );
    stalkTip.rotation.z = Math.PI / 2;
    stalkTip.position.set(-0.42 + side * 0.19, 0.985, -0.37);
    group.add(stalkTip);
  }

  const wheelTilt = new THREE.Group();
  wheelTilt.position.set(-0.42, 0.965, -0.27);
  wheelTilt.rotation.x = -0.26;
  group.add(wheelTilt);

  const steeringWheel = new THREE.Group();
  wheelTilt.add(steeringWheel);

  // Contoured thick leather rim (radius 0.186m = authentic 372mm Malibu steering wheel!)
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.186, 0.0205, 20, 64),
    leatherSmoothMat
  );
  steeringWheel.add(rim);

  // Subtle sculpted thumb grip bolsters at 10 and 2 o'clock
  for (const side of [-1, 1]) {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.044, 0.036), dashSoftMat);
    grip.position.set(side * 0.152, 0.095, 0.004);
    grip.rotation.z = side * 0.52;
    steeringWheel.add(grip);
  }

  // Center rounded trapezoidal airbag hub
  const hubShape = new THREE.Shape();
  hubShape.moveTo(-0.068, 0.046);
  hubShape.quadraticCurveTo(0, 0.064, 0.068, 0.046);
  hubShape.quadraticCurveTo(0.078, 0.0, 0.056, -0.048);
  hubShape.quadraticCurveTo(0, -0.068, -0.056, -0.048);
  hubShape.quadraticCurveTo(-0.078, 0.0, -0.068, 0.046);
  const airbagHub = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hubShape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelSize: 0.010,
      bevelThickness: 0.010,
      bevelSegments: 4,
    }),
    leatherSmoothMat
  );
  airbagHub.position.z = -0.016;
  steeringWheel.add(airbagHub);

  // Thin brushed-chrome U-outline around lower edge of airbag pad
  const hubChromeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.058, 0.026, 0.026),
    new THREE.Vector3(-0.050, -0.036, 0.026),
    new THREE.Vector3(0, -0.052, 0.027),
    new THREE.Vector3(0.050, -0.036, 0.026),
    new THREE.Vector3(0.058, 0.026, 0.026),
  ]);
  steeringWheel.add(
    new THREE.Mesh(new THREE.TubeGeometry(hubChromeCurve, 28, 0.0034, 8, false), brightChromeMat)
  );

  // Crisp Chevrolet Bowtie emblem centered on airbag pad
  const wheelBowtie = createChevroletBowtie(goldEmblemMat, brightChromeMat, 1.35);
  wheelBowtie.position.set(0, -0.002, 0.0285);
  steeringWheel.add(wheelBowtie);

  // Left & Right Horizontal Spokes with Button Pods (Cruise / Audio)
  for (const side of [-1, 1]) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.052, 0.026), dashDarkMat);
    spoke.position.set(side * 0.118, 0.008, -0.002);
    spoke.rotation.z = side * 0.05;
    steeringWheel.add(spoke);

    // Satin-chrome trim bar framing lower edge of horizontal spoke
    const spokeChrome = new THREE.Mesh(
      new THREE.BoxGeometry(0.112, 0.007, 0.028),
      satinChromeMat
    );
    spokeChrome.position.set(side * 0.118, -0.017, 0.002);
    spokeChrome.rotation.z = side * 0.05;
    steeringWheel.add(spokeChrome);

    // Printed multifunction steering button pod face
    const podFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.072, 0.036),
      new THREE.MeshBasicMaterial({ map: side < 0 ? leftCtrlTex : rightCtrlTex })
    );
    podFace.position.set(side * 0.114, 0.009, 0.012);
    podFace.rotation.z = side * 0.05;
    steeringWheel.add(podFace);
  }

  // Iconic Lower Twin-Prong Hollow Satin-Chrome V-Loop Spoke (6 o'clock)
  const vSpokeLeft = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.044, -0.052, 0.005),
    new THREE.Vector3(-0.034, -0.115, 0.002),
    new THREE.Vector3(-0.022, -0.178, -0.002),
  ]);
  const vSpokeRight = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.044, -0.052, 0.005),
    new THREE.Vector3(0.034, -0.115, 0.002),
    new THREE.Vector3(0.022, -0.178, -0.002),
  ]);
  const vSpokeBottom = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.028, -0.168, 0.002),
    new THREE.Vector3(0, -0.180, 0.002),
    new THREE.Vector3(0.028, -0.168, 0.002),
  ]);
  steeringWheel.add(
    new THREE.Mesh(new THREE.TubeGeometry(vSpokeLeft, 16, 0.011, 8, false), satinChromeMat),
    new THREE.Mesh(new THREE.TubeGeometry(vSpokeRight, 16, 0.011, 8, false), satinChromeMat),
    new THREE.Mesh(new THREE.TubeGeometry(vSpokeBottom, 12, 0.011, 8, false), satinChromeMat)
  );
  // Inner dark filler inset along V-spoke prongs
  for (const side of [-1, 1]) {
    const innerProng = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.125, 0.020),
      dashDarkMat
    );
    innerProng.position.set(side * 0.038, -0.115, -0.004);
    innerProng.rotation.z = side * 0.16;
    steeringWheel.add(innerProng);
  }

  // =========================================================================
  // 7. FRONT SCULPTED LEATHER SEATS (LEFT & RIGHT — FRAMING BOTTOM OF PHOTO!)
  // =========================================================================
  for (const side of [-1, 1]) {
    const sx = side * 0.43;
    const seatGroup = new THREE.Group();
    seatGroup.position.set(sx, -0.01, 0.16);
    group.add(seatGroup);

    // Lower perforated cushion pan
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.48), seatPerfMat);
    cushion.position.set(0, 0.56, 0.02);
    cushion.rotation.x = -0.08;
    seatGroup.add(cushion);

    // Thick sculpted leather side thigh bolsters (prominent in bottom corners of photo!)
    for (const bs of [-1, 1]) {
      const bolster = new THREE.Mesh(
        new THREE.CylinderGeometry(0.056, 0.062, 0.48, 16),
        leatherSmoothMat
      );
      bolster.rotation.x = Math.PI / 2 - 0.08;
      bolster.position.set(bs * 0.20, 0.60, 0.03);
      bolster.scale.set(1.0, 1.0, 1.15);
      seatGroup.add(bolster);
    }

    // Front thigh lip roll
    const thighLip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.40, 16),
      leatherSmoothMat
    );
    thighLip.rotation.z = Math.PI / 2;
    thighLip.position.set(0, 0.585, -0.21);
    seatGroup.add(thighLip);

    // Backrest center (perforated leather ribs, reclined naturally backward)
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.58, 0.12), seatPerfMat);
    backrest.position.set(0, 0.89, 0.30);
    backrest.rotation.x = 0.22;
    seatGroup.add(backrest);

    // Backrest side bolsters
    for (const bs of [-1, 1]) {
      const bBolster = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.064, 0.58, 14),
        leatherSmoothMat
      );
      bBolster.position.set(bs * 0.19, 0.90, 0.27);
      bBolster.rotation.x = 0.22;
      seatGroup.add(bBolster);
    }

    // Sculpted Malibu Headrest
    const headrest = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roundedRectShape(0.22, 0.18, 0.055), {
        depth: 0.095,
        bevelEnabled: true,
        bevelSize: 0.015,
        bevelThickness: 0.015,
        bevelSegments: 3,
      }),
      leatherSmoothMat
    );
    headrest.position.set(0, 1.24, 0.35);
    headrest.rotation.x = 0.18;
    seatGroup.add(headrest);
  }

  // =========================================================================
  // 8. LEFT & RIGHT DOOR PANELS (EXACT CURVED MALIBU DOOR ARCHITECTURE)
  // =========================================================================
  const speakerMat = new THREE.MeshStandardMaterial({
    map: speakerTex,
    roughness: 0.72,
    metalness: 0.12,
  });

  for (const side of [-1, 1]) {
    const dx = side * 0.86;
    // Lower/mid door shell
    addBox(dashSoftMat, dx, 0.68, 0.05, 0.10, 0.72, 1.48);
    // Upper dark door sill sweeping cleanly out of dashboard edge
    addBox(dashDarkMat, side * 0.84, 1.00, 0.05, 0.11, 0.085, 1.46);
    // Subtle satin-silver door sill spear accent
    addBox(satinChromeMat, side * 0.79, 0.945, -0.12, 0.012, 0.012, 0.78, -0.06, 0, 0);

    // Recessed door handle scoop + brushed-chrome pull lever
    addBox(dashDarkMat, side * 0.802, 0.90, -0.24, 0.032, 0.072, 0.155);
    addBox(brightChromeMat, side * 0.784, 0.90, -0.23, 0.014, 0.022, 0.105, 0, side * 0.08, 0);

    // Leather padded door armrest sloping cleanly backward with contrast stitch
    addBox(leatherSmoothMat, side * 0.775, 0.775, -0.02, 0.095, 0.058, 0.74, 0.06, 0, 0);
    addBox(stitchMat, side * 0.742, 0.802, -0.02, 0.0025, 0.002, 0.70, 0.06, 0, 0);

    // Power window & mirror switch bank on door armrest
    addBox(pianoBlackMat, side * 0.768, 0.812, -0.24, 0.058, 0.022, 0.18, 0.14, 0, 0);
    const numSwitches = side < 0 ? 4 : 1;
    for (let k = 0; k < numSwitches; k++) {
      addBox(
        satinChromeMat,
        side * 0.768,
        0.824,
        -0.29 + k * 0.032,
        0.028,
        0.007,
        0.018,
        0.14,
        0,
        0
      );
    }

    // Lower Bose-style door speaker grille
    const spk = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.15), speakerMat);
    spk.position.set(side * 0.805, 0.54, -0.28);
    spk.rotation.y = -side * Math.PI / 2;
    group.add(spk);

    // Light grey door map-pocket accent rim (subtle contrast as seen on right door in photo)
    addBox(dashDarkMat, side * 0.79, 0.44, -0.05, 0.045, 0.16, 0.76);

    // Side window glass edge
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.56), sideGlassMat);
    sg.position.set(side * 0.82, 1.32, -0.08);
    sg.rotation.y = -side * Math.PI / 2;
    group.add(sg);

    // Exterior side wing mirror visible through front side window!
    addBox(dashDarkMat, side * 0.99, 1.09, -0.58, 0.16, 0.10, 0.08, 0, -side * 0.18, 0);
    const mirGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.135, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x364a60, metalness: 0.95, roughness: 0.08 })
    );
    mirGlass.position.set(side * 0.99, 1.09, -0.535);
    mirGlass.rotation.y = -side * 0.18;
    group.add(mirGlass);
  }

  // =========================================================================
  // 9. LIGHT-GREY FABRIC A-PILLARS, HEADLINER, B-PILLARS & WINDSHIELD
  // =========================================================================
  for (const side of [-1, 1]) {
    // Sleek curving A-pillar in light warm-grey woven fabric (EXACT match to photo!)
    const aPillarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.84, 1.02, -0.78),
      new THREE.Vector3(side * 0.81, 1.24, -0.59),
      new THREE.Vector3(side * 0.75, 1.46, -0.40),
      new THREE.Vector3(side * 0.70, 1.65, -0.22),
    ]);
    const aPillar = new THREE.Mesh(
      new THREE.TubeGeometry(aPillarCurve, 22, 0.048, 12, false),
      headlinerMat
    );
    aPillar.scale.set(0.86, 1.0, 1.15);
    group.add(aPillar);

    // Thin black rubber windshield seal strip hugging the inner edge of the A-pillar
    const sealCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.80, 1.02, -0.80),
      new THREE.Vector3(side * 0.77, 1.24, -0.61),
      new THREE.Vector3(side * 0.71, 1.46, -0.42),
      new THREE.Vector3(side * 0.66, 1.65, -0.24),
    ]);
    group.add(
      new THREE.Mesh(new THREE.TubeGeometry(sealCurve, 20, 0.014, 8, false), dashDarkMat)
    );

    // B-pillar behind front seats
    addBox(headlinerMat, side * 0.84, 1.32, 0.44, 0.09, 0.76, 0.14);
  }

  // Light warm-grey fabric headliner roof & front header brow
  addBox(headlinerMat, 0, 1.67, 0.24, 1.56, 0.06, 1.12);
  addBox(headlinerMat, 0, 1.64, -0.22, 1.48, 0.06, 0.20, 0.18, 0, 0);
  // Subtle dark rear cabin backwall behind seats
  addBox(carpetMat, 0, 1.02, 1.05, 1.72, 1.38, 0.12);

  // Subtle tinted windshield glass edge (tilted top backward toward roof header)
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.84), glassTintMat);
  windshield.position.set(0, 1.35, -0.52);
  windshield.rotation.x = 0.72;
  group.add(windshield);

  // Black ceramic dot-matrix windshield top frit band behind mirror
  addBox(pianoBlackMat, 0, 1.60, -0.29, 1.42, 0.06, 0.015, 0.72, 0, 0);

  // Overhead dome-light & OnStar lane-camera sensor pod (prominent top-center of photo!)
  addBox(dashDarkMat, 0, 1.59, -0.22, 0.26, 0.055, 0.16, 0.18, 0, 0);
  addBox(pianoBlackMat, 0, 1.57, -0.32, 0.11, 0.068, 0.14, 0.35, 0, 0);

  // Subtle dome map-light buttons
  for (const lx of [-0.065, 0.065]) {
    const mapLight = new THREE.Mesh(
      new THREE.PlaneGeometry(0.036, 0.022),
      new THREE.MeshBasicMaterial({ color: 0xe6e0cf })
    );
    mapLight.position.set(lx, 1.558, -0.19);
    mapLight.rotation.x = Math.PI / 2 + 0.18;
    group.add(mapLight);
  }

  // Framed Trapezoidal Rearview Mirror centered high on windshield (EXACT shape from photo!)
  addBox(dashDarkMat, 0, 1.52, -0.30, 0.026, 0.095, 0.028, 0.22, 0, 0);
  const mirrorShape = roundedRectShape(0.245, 0.072, 0.018);
  const mirrorHousing = new THREE.Mesh(
    new THREE.ExtrudeGeometry(mirrorShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelSize: 0.006,
      bevelThickness: 0.005,
      bevelSegments: 3,
    }),
    pianoBlackMat
  );
  mirrorHousing.position.set(0, 1.455, -0.315);
  group.add(mirrorHousing);

  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.228, 0.058),
    new THREE.MeshBasicMaterial({ map: mirrorTex })
  );
  mirrorGlass.position.set(0, 1.455, -0.285);
  group.add(mirrorGlass);

  // =========================================================================
  // DYNAMIC UPDATE METHOD (THROTTLED GPU UPLOADS FOR 60 FPS!)
  // =========================================================================
  let lastClusterDraw = -1000;
  let lastScreenDraw = -1000;
  let lastMirrorDraw = -1000;
  let lastCabinSig = '';
  const updateDynamicDisplays: MalibuInteriorHandle['updateDynamicDisplays'] = ({
    speedKmh,
    rpmK,
    steer,
    gearLabel,
    cabin,
    blinkLit,
    leftSignal,
    rightSignal,
    nosActive,
    scrollOffset,
    timeLabel,
    navLabel,
  }) => {
    // Rotate steering wheel smoothly every frame (zero GPU upload cost)
    steeringWheel.rotation.z = -steer * 1.65;
    gearShifter.rotation.x = gearLabel === 'D' ? 0.12 : 0;

    const now = performance.now();

    // Update cluster at ~10 Hz (every 100ms) for smooth needles with zero GPU stalls
    if (now - lastClusterDraw > 100) {
      lastClusterDraw = now;
      drawMalibuCluster(
        clusterCtx,
        840,
        310,
        speedKmh,
        rpmK,
        gearLabel,
        leftSignal && blinkLit,
        rightSignal && blinkLit,
        nosActive,
        cabin.headlightsOn
      );
      clusterTex.needsUpdate = true;
    }

    // Update MyLink screen only when state changes or every 600ms
    const cabinSig = `${cabin.radioOn}${cabin.acOn}${cabin.heatOn}${cabin.defOn}${cabin.seatOn}${cabin.driverTemp}${cabin.passengerTemp}${navLabel ?? ''}${Math.round(speedKmh / 10)}`;
    if (cabinSig !== lastCabinSig || now - lastScreenDraw > 600) {
      lastCabinSig = cabinSig;
      lastScreenDraw = now;
      drawMyLinkScreen(myLinkCtx, 640, 410, cabin, speedKmh, timeLabel, navLabel);
      myLinkTex.needsUpdate = true;
    }

    // Update Rearview Mirror at ~5 Hz (every 200ms)
    if (now - lastMirrorDraw > 200) {
      lastMirrorDraw = now;
      drawRearviewMirror(
        mirrorCtx,
        mirrorCanvas.width,
        mirrorCanvas.height,
        scrollOffset,
        steer,
        cabin.hazardOn,
        blinkLit
      );
      mirrorTex.needsUpdate = true;
    }

    // Toggle physical cabin indicator LEDs (zero CPU/GPU upload cost)
    hazardMat.color.setHex(cabin.hazardOn && blinkLit ? 0xff2b2b : 0x7c1d1d);
    acLedMat.color.setHex(cabin.acOn ? 0x38bdf8 : 0x243447);
    heatLedMat.color.setHex(cabin.heatOn ? 0xfb923c : 0x453126);
    defLedMat.color.setHex(cabin.defOn ? 0x38e2ff : 0x243447);
    seatLedMat.color.setHex(cabin.seatOn ? 0xf97316 : 0x453126);

    dialRings[0].color.setHex(cabin.heatOn ? 0xfb923c : cabin.acOn ? 0x38bdf8 : 0x7090b0);
    dialRings[1].color.setHex(cabin.acOn || cabin.heatOn ? 0xe0f2fe : 0x607488);
    dialRings[2].color.setHex(cabin.heatOn ? 0xfb923c : cabin.acOn ? 0x38bdf8 : 0x7090b0);
  };

  const dispose = () => {
    texturesToDispose.forEach((t) => t.dispose());
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  };

  return {
    group,
    steeringWheel,
    gearShifter,
    updateDynamicDisplays,
    dispose,
  };
}
