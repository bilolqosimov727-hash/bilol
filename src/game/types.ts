import type { ActiveOrder, GameMode, TashkentLandmark } from './tashkentData';

export type CameraMode = 'exterior' | 'interior' | 'cabinWide' | 'orbitExterior';
export type TimeMode = 'auto' | 'day' | 'sunset' | 'night';

export interface CabinState {
  radioOn: boolean;
  heatOn: boolean;
  hazardOn: boolean;
  acOn: boolean;
  defOn: boolean;
  seatOn: boolean;
  headlightsOn: boolean;
  driverTemp: number;
  passengerTemp: number;
  fanLevel: number;
}

export interface PaintFinish {
  id: string;
  label: string;
  hex: number;
  swatch: string;
  metalness: number;
  roughness: number;
  envMapIntensity: number;
}

export const MALIBU_PAINTS: PaintFinish[] = [
  {
    id: 'black',
    label: 'Qora',
    hex: 0x161920,
    swatch: '#161920',
    metalness: 0.34,
    roughness: 0.36,
    envMapIntensity: 0.38,
  },
  {
    id: 'pearl',
    label: 'Oq Pearl',
    hex: 0xc2c8d2,
    swatch: '#d5dae2',
    metalness: 0.16,
    roughness: 0.44,
    envMapIntensity: 0.28,
  },
  {
    id: 'asphalt',
    label: 'Mokriy asfalt',
    hex: 0x3b424f,
    swatch: '#424b59',
    metalness: 0.36,
    roughness: 0.38,
    envMapIntensity: 0.34,
  },
  {
    id: 'red',
    label: 'Qizil',
    hex: 0x731420,
    swatch: '#8b1727',
    metalness: 0.32,
    roughness: 0.38,
    envMapIntensity: 0.34,
  },
  {
    id: 'blue',
    label: 'Ko‘k',
    hex: 0x163158,
    swatch: '#1d3c6e',
    metalness: 0.34,
    roughness: 0.38,
    envMapIntensity: 0.34,
  },
  {
    id: 'neon',
    label: 'Binafsha',
    hex: 0x8f1f72,
    swatch: '#a22182',
    metalness: 0.34,
    roughness: 0.38,
    envMapIntensity: 0.34,
  },
];

export interface HudSnapshot {
  speed: number;
  hp: number;
  nos: number;
  nosActive: boolean;
  score: number;
  best: number;
  combo: number;
  message: string;
  running: boolean;
  crashed: boolean;
  cameraMode: CameraMode;
  paintId: string;
  cabin: CabinState;
  gearLabel: string;
  gameMode: GameMode;
  money: number;
  completedOrders: number;
  currentLandmark: TashkentLandmark;
  order: ActiveOrder | null;
  playerMapX: number;
  playerMapY: number;
  playerYaw: number;
  botDots: [number, number][];
  timeMode: TimeMode;
  timeLabel: string;
  onFoot: boolean;
  trafficLight: 'green' | 'yellow' | 'red' | null;
  ypxStop: { active: boolean; reason: string; fine: number } | null;
}

export type InputKey = 'L' | 'R' | 'G' | 'B' | 'N';
