import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Flame,
  Footprints,
  Gauge,
  Map as MapIcon,
  Moon,
  Radio,
  RotateCcw,
  ShieldAlert,
  Snowflake,
  Sun,
  Sunset,
  TriangleAlert,
  Wind,
  Zap,
} from 'lucide-react';
import { TashkentFullMapModal, TashkentMiniMap } from './components/TashkentMap';
import { createNeonShashkaEngine, type GameController } from './game/engine';
import {
  TASHKENT_LANDMARKS,
  formatSom,
  type GameMode,
  type LandmarkKind,
} from './game/tashkentData';
import {
  MALIBU_PAINTS,
  type CameraMode,
  type HudSnapshot,
  type InputKey,
  type TimeMode,
} from './game/types';

const INITIAL_HUD: HudSnapshot = {
  speed: 0,
  hp: 100,
  nos: 100,
  nosActive: false,
  score: 0,
  best: 0,
  combo: 0,
  message: '',
  running: false,
  crashed: false,
  cameraMode: 'cabinWide',
  paintId: 'black',
  gearLabel: 'P',
  gameMode: 'taxi',
  money: 0,
  completedOrders: 0,
  currentLandmark: TASHKENT_LANDMARKS[1],
  order: null,
  playerMapX: TASHKENT_LANDMARKS[1].x,
  playerMapY: TASHKENT_LANDMARKS[1].y,
  playerYaw: 0,
  botDots: [],
  timeMode: 'auto',
  timeLabel: '17:15',
  onFoot: false,
  trafficLight: null,
  ypxStop: null,
  cabin: {
    radioOn: false,
    heatOn: false,
    hazardOn: false,
    acOn: true,
    defOn: false,
    seatOn: false,
    headlightsOn: true,
    driverTemp: 21,
    passengerTemp: 21,
    fanLevel: 2,
  },
};

const TIME_ORDER: TimeMode[] = ['auto', 'day', 'sunset', 'night'];
const TIME_LABELS: Record<TimeMode, string> = {
  auto: 'Avto',
  day: 'Kun',
  sunset: 'Oqshom',
  night: 'Tun',
};

const CAMERA_OPTIONS: { id: CameraMode; label: string }[] = [
  { id: 'cabinWide', label: 'Keng salon' },
  { id: 'interior', label: 'Salon' },
  { id: 'exterior', label: 'Tashqi' },
  { id: 'orbitExterior', label: '360°' },
];

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<GameController | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [dockOpen, setDockOpen] = useState(true);
  const [mapOpen, setMapOpen] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const ctrl = createNeonShashkaEngine(el, (snap) => {
      setHud(snap);
    });
    controllerRef.current = ctrl;
    return () => {
      ctrl.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Keyboard shortcut 'M' to toggle Tashkent map
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyM' && !e.repeat) {
        setMapOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setMapOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const bindTouchKey = (k: InputKey) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      controllerRef.current?.setKey(k, true);
    },
    onPointerUp: () => controllerRef.current?.setKey(k, false),
    onPointerCancel: () => controllerRef.current?.setKey(k, false),
    onLostPointerCapture: () => controllerRef.current?.setKey(k, false),
  });

  const isInside = hud.cameraMode === 'interior' || hud.cameraMode === 'cabinWide';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#090718]">
      {/* Dedicated WebGL Mount Container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Top HUD Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-3 pt-3 sm:px-5 sm:pt-4">
        {/* Speed, Durability & Mini-Map */}
        <div className="flex flex-col gap-2">
          <div className="min-w-[128px] rounded-xl border border-white/10 bg-[#080d18]/82 px-3 py-2">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display tabular-nums text-2xl font-bold leading-none text-cyan-300 sm:text-3xl">
                {hud.speed}
              </span>
              <span className="text-[11px] font-medium text-slate-300">km/soat</span>
            </div>
            <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-slate-800/90 sm:w-32">
              <div
                className="h-full transition-[width] duration-150"
                style={{
                  width: `${hud.hp}%`,
                  background:
                    hud.hp > 50
                      ? 'linear-gradient(90deg, #22d3ee, #34d399)'
                      : hud.hp > 25
                        ? 'linear-gradient(90deg, #f59e0b, #facc15)'
                        : 'linear-gradient(90deg, #ef4444, #ec4899)',
                }}
              />
            </div>
            <div className="mt-1 text-[10px] font-medium text-slate-300 tabular-nums">
              Mustahkamlik: {hud.hp}%
            </div>
          </div>

          {/* Interactive Tashkent GPS Mini-Map Radar */}
          <div className="pointer-events-auto">
            <TashkentMiniMap
              playerX={hud.playerMapX}
              playerY={hud.playerMapY}
              playerYaw={hud.playerYaw}
              botDots={hud.botDots}
              current={hud.currentLandmark}
              order={hud.order}
              mode={hud.gameMode}
              onOpenFullMap={() => setMapOpen(true)}
            />
          </div>
        </div>

        {/* Center Camera Switcher + Active Taxi/Delivery Order Bar */}
        <div className="flex flex-col items-center gap-1.5">
          <nav className="pointer-events-auto flex items-center gap-1 rounded-xl border border-white/15 bg-[#080d18]/88 p-1">
            {CAMERA_OPTIONS.map((opt) => {
              const active = hud.cameraMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => controllerRef.current?.setCameraMode(opt.id)}
                  className={`whitespace-nowrap shrink-0 cursor-pointer rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors sm:px-3 sm:text-xs ${
                    active
                      ? 'bg-sky-500 text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMapOpen(true)}
              className="ml-0.5 inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-cyan-500/20 px-2 py-1.5 text-[11px] font-semibold text-cyan-300 transition-colors hover:bg-cyan-500/35 sm:px-2.5 sm:text-xs"
            >
              <MapIcon className="h-3.5 w-3.5" />
              Karta
            </button>
            <button
              type="button"
              onClick={() => {
                const next = TIME_ORDER[(TIME_ORDER.indexOf(hud.timeMode) + 1) % TIME_ORDER.length];
                controllerRef.current?.setTimeMode(next);
              }}
              className="inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-amber-500/18 px-2 py-1.5 text-[11px] font-semibold text-amber-200 transition-colors hover:bg-amber-500/30 sm:px-2.5 sm:text-xs tabular-nums"
              title="Kun / Oqshom / Tun"
            >
              {hud.timeMode === 'day' ? (
                <Sun className="h-3.5 w-3.5" />
              ) : hud.timeMode === 'night' ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sunset className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{TIME_LABELS[hud.timeMode]}</span>
              <span>{hud.timeLabel}</span>
            </button>
            {hud.running && (
              <button
                type="button"
                onClick={() => controllerRef.current?.toggleOnFoot()}
                className={`inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors sm:px-2.5 sm:text-xs ${
                  hud.onFoot
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
                title="Moshinadan tushish / o‘tirish (F)"
              >
                <Footprints className="h-3.5 w-3.5" />
                <span>{hud.onFoot ? 'O‘tirish' : 'Tushish'}</span>
              </button>
            )}
          </nav>

          {/* Compact Live Order / Lakatsa Pill */}
          {hud.order && (
            <button
              type="button"
              onClick={() => setMapOpen(true)}
              className="pointer-events-auto flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#080d18]/86 px-3 py-1 text-[11px] tabular-nums hover:border-cyan-400/50"
            >
              <span
                className={`font-bold ${
                  hud.order.mode === 'delivery' ? 'text-amber-300' : 'text-cyan-300'
                }`}
              >
                {hud.order.mode === 'delivery' ? 'DASTAVKA' : 'TAKSI'}
              </span>
              <span className="text-slate-400">·</span>
              <span className="font-semibold text-white">→ {hud.order.to.shortName}</span>
              <span className="text-slate-300">{Math.round(hud.order.remainingDistM)} m</span>
              <span className="text-slate-400">·</span>
              <span className="font-semibold text-amber-300">
                {Math.ceil(hud.order.timeLeftS)}s
              </span>
              <span className="hidden font-semibold text-emerald-400 sm:inline">
                +{formatSom(hud.order.payout)}
              </span>
            </button>
          )}
        </div>

        {/* Score, Best & Tashkent Cash Balance */}
        <div className="rounded-xl border border-white/10 bg-[#080d18]/82 px-3 py-2 text-right tabular-nums">
          <div className="text-xs font-semibold text-white sm:text-sm">Ochko {hud.score}</div>
          <div className="mt-0.5 text-[11px] font-medium text-amber-300">Rekord {hud.best}</div>
          <div className="mt-0.5 text-[11px] font-bold text-emerald-400">
            {formatSom(hud.money)}
          </div>
        </div>
      </header>

      {/* Live Svetofor Signal Indicator when approaching a traffic light */}
      {hud.running && !hud.onFoot && hud.trafficLight && (
        <div className="pointer-events-none fixed right-4 top-28 z-20 flex flex-col items-center gap-1.5 rounded-xl border border-white/15 bg-[#080d18]/90 px-2 py-2 shadow-xl">
          <span
            className={`h-3.5 w-3.5 rounded-full ${
              hud.trafficLight === 'red' ? 'bg-red-500 shadow-[0_0_10px_#ef4444]' : 'bg-red-950'
            }`}
          />
          <span
            className={`h-3.5 w-3.5 rounded-full ${
              hud.trafficLight === 'yellow' ? 'bg-amber-400 shadow-[0_0_10px_#facc15]' : 'bg-amber-950'
            }`}
          />
          <span
            className={`h-3.5 w-3.5 rounded-full ${
              hud.trafficLight === 'green' ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]' : 'bg-emerald-950'
            }`}
          />
        </div>
      )}

      {/* YPX Flashing Pull-Over Alert */}
      {hud.ypxStop?.active && (
        <div className="pointer-events-none fixed inset-x-0 top-[14%] z-30 flex justify-center px-4">
          <div className="flex items-center gap-2.5 rounded-xl border-2 border-red-400/90 bg-gradient-to-r from-blue-900/95 via-[#080d18]/95 to-red-900/95 px-4 py-2 shadow-2xl">
            <ShieldAlert className="h-5 w-5 shrink-0 text-red-400" />
            <div className="text-left">
              <div className="text-xs font-extrabold tracking-wide text-white sm:text-sm">
                YPX TO‘XTATDI · {hud.ypxStop.reason}
              </div>
              <div className="text-[11px] font-medium text-sky-200">
                To‘xtang (jarima: {formatSom(hud.ypxStop.fine)}) yoki uzoqlashib qoching
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Center Action Message (Shashka combo / arrival payout / bump alert) */}
      {hud.message && (
        <div className="pointer-events-none fixed inset-x-0 top-[25%] z-20 text-center">
          <span className="font-display inline-block rounded-lg bg-[#080d18]/85 px-4 py-1 text-xl font-bold italic tracking-wide text-amber-300 sm:text-3xl">
            {hud.message}
          </span>
        </div>
      )}

      {/* Minimal Start / Game Over Overlay */}
      {!hud.running && (
        <div className="pointer-events-none fixed inset-x-0 bottom-28 z-30 flex flex-col items-center px-4 sm:bottom-24">
          <div className="pointer-events-auto flex flex-col items-center gap-3 rounded-2xl border border-white/15 bg-[#080d18]/88 px-6 py-4 text-center shadow-2xl">
            <div>
              <h1 className="font-display text-2xl font-bold italic tracking-tight text-white sm:text-3xl">
                Toshkent <span className="text-amber-400">Shahar</span> · Malibu 2
              </h1>
              {hud.crashed ? (
                <p className="mt-1 text-xs font-semibold text-amber-300 tabular-nums">
                  Ochko: {hud.score} · Rekord: {hud.best} · Balans: {formatSom(hud.money)}
                </p>
              ) : (
                <p className="mt-1 text-xs text-slate-300">
                  Cobalt · Gentra · Damas · Spark · Tracker · YPX · Svetofor · Odamlar · Tun/Kun
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => controllerRef.current?.startGame()}
                className="cursor-pointer whitespace-nowrap shrink-0 rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 px-7 py-2.5 text-sm font-bold text-white shadow-lg transition-transform active:scale-95 hover:from-sky-400 hover:to-indigo-500"
              >
                {hud.crashed ? 'Qayta boshlash' : 'Boshlash'}
              </button>
              <button
                type="button"
                onClick={() => setMapOpen(true)}
                className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-cyan-400/50 bg-cyan-500/15 px-4 py-2.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25"
              >
                <MapIcon className="h-3.5 w-3.5" />
                Lakatsa · Karta
              </button>
              <button
                type="button"
                onClick={() =>
                  controllerRef.current?.setCameraMode(
                    isInside ? 'orbitExterior' : 'cabinWide'
                  )
                }
                className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-slate-100 transition-colors hover:bg-white/15"
              >
                <Eye className="h-3.5 w-3.5" />
                {isInside ? 'Tashqi' : 'Salon'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Driving Touch Controls */}
      {hud.running && (
        <>
          <div className="fixed bottom-4 left-4 z-20 flex items-center gap-2.5 sm:bottom-5">
            <button
              type="button"
              aria-label="Chapga"
              {...bindTouchKey('L')}
              className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-2 border-cyan-400/80 bg-[#080d18]/80 text-xl font-bold text-white active:scale-95 active:bg-cyan-500/30 sm:h-18 sm:w-18"
            >
              ◀
            </button>
            <button
              type="button"
              aria-label="O‘ngga"
              {...bindTouchKey('R')}
              className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-2 border-cyan-400/80 bg-[#080d18]/80 text-xl font-bold text-white active:scale-95 active:bg-cyan-500/30 sm:h-18 sm:w-18"
            >
              ▶
            </button>
          </div>

          <div className="fixed bottom-4 right-4 z-20 flex flex-col items-end gap-2 sm:bottom-5">
            <div className="flex flex-col items-center gap-1">
              <div className="h-1.5 w-16 overflow-hidden rounded-full border border-cyan-400/40 bg-slate-900/90">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-amber-300"
                  style={{ width: `${hud.nos}%` }}
                />
              </div>
              <button
                type="button"
                {...bindTouchKey('N')}
                className={`inline-flex h-10 w-16 cursor-pointer items-center justify-center gap-1 rounded-xl border-2 text-xs font-bold transition-transform active:scale-95 ${
                  hud.nosActive
                    ? 'scale-105 border-white bg-gradient-to-r from-cyan-400 to-pink-500 text-white'
                    : 'border-cyan-400/80 bg-[#080d18]/85 text-cyan-300'
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                {hud.onFoot ? 'Yugurish' : 'NOS'}
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                {...bindTouchKey('B')}
                className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-2 border-slate-400/80 bg-[#080d18]/80 text-xs font-bold text-white active:scale-95 active:bg-white/20 sm:h-18 sm:w-18"
              >
                {hud.onFoot ? 'Orqaga' : 'Tormoz'}
              </button>
              <button
                type="button"
                {...bindTouchKey('G')}
                className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-2 border-pink-500/90 bg-[#080d18]/80 text-sm font-bold text-white active:scale-95 active:bg-pink-500/30 sm:h-18 sm:w-18"
              >
                {hud.onFoot ? 'Yurish' : 'Gaz'}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-2 z-30 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="pointer-events-auto mb-1 inline-flex cursor-pointer items-center gap-1 rounded-t-lg border border-b-0 border-white/15 bg-[#080d18]/88 px-3 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:text-white"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="h-3 w-3" />
              Yashirish
            </>
          ) : (
            <>
              <ChevronUp className="h-3 w-3" />
              {isInside ? 'Salon paneli' : 'Rang va boshqaruv'}
            </>
          )}
        </button>

        {dockOpen && (
          <div className="pointer-events-auto flex max-w-[min(94vw,680px)] flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#080d18]/90 px-2.5 py-2 shadow-xl">
            {isInside ? (
              <>
                <CabinToggleButton
                  active={hud.cabin.radioOn}
                  accent="sky"
                  onClick={() => controllerRef.current?.toggleCabinFlag('radioOn')}
                  icon={<Radio className="h-3.5 w-3.5" />}
                  label={`Radio ${hud.cabin.radioOn ? 'ON' : 'OFF'}`}
                />
                <CabinToggleButton
                  active={hud.cabin.acOn}
                  accent="cyan"
                  onClick={() => controllerRef.current?.toggleCabinFlag('acOn')}
                  icon={<Snowflake className="h-3.5 w-3.5" />}
                  label={`A/C ${hud.cabin.acOn ? 'ON' : 'OFF'}`}
                />
                <CabinToggleButton
                  active={hud.cabin.heatOn}
                  accent="amber"
                  onClick={() => controllerRef.current?.toggleCabinFlag('heatOn')}
                  icon={<Flame className="h-3.5 w-3.5" />}
                  label={`Pechka ${hud.cabin.heatOn ? 'ON' : 'OFF'}`}
                />
                <CabinToggleButton
                  active={hud.cabin.defOn}
                  accent="sky"
                  onClick={() => controllerRef.current?.toggleCabinFlag('defOn')}
                  icon={<Wind className="h-3.5 w-3.5" />}
                  label={`Oyna ${hud.cabin.defOn ? 'ON' : 'OFF'}`}
                />
                <CabinToggleButton
                  active={hud.cabin.seatOn}
                  accent="amber"
                  onClick={() => controllerRef.current?.toggleCabinFlag('seatOn')}
                  icon={<Gauge className="h-3.5 w-3.5" />}
                  label={`O‘rindiq ${hud.cabin.seatOn ? 'ON' : 'OFF'}`}
                />
                <CabinToggleButton
                  active={hud.cabin.hazardOn}
                  accent="red"
                  onClick={() => controllerRef.current?.toggleCabinFlag('hazardOn')}
                  icon={<TriangleAlert className="h-3.5 w-3.5" />}
                  label="Avariyka"
                />
              </>
            ) : (
              <>
                <span className="mr-1 text-[11px] font-semibold text-slate-400">
                  Kuzov rangi:
                </span>
                {MALIBU_PAINTS.map((p) => {
                  const active = hud.paintId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => controllerRef.current?.setPaint(p.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-sky-400 bg-sky-500/20 text-white'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-white/40"
                        style={{ backgroundColor: p.swatch }}
                      />
                      {p.label}
                    </button>
                  );
                })}
                {hud.cameraMode === 'orbitExterior' && (
                  <button
                    type="button"
                    onClick={() => controllerRef.current?.resetOrbit()}
                    className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-white/15"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Markaz
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Interactive Full Tashkent City Map Modal */}
      <TashkentFullMapModal
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        playerX={hud.playerMapX}
        playerY={hud.playerMapY}
        playerYaw={hud.playerYaw}
        botDots={hud.botDots}
        current={hud.currentLandmark}
        order={hud.order}
        mode={hud.gameMode}
        money={hud.money}
        completedOrders={hud.completedOrders}
        onSelectMode={(m: GameMode) => controllerRef.current?.setGameMode(m)}
        onPinLandmark={(id: LandmarkKind) => controllerRef.current?.pinLandmark(id)}
      />
    </div>
  );
}

function CabinToggleButton({
  active,
  accent,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  accent: 'sky' | 'cyan' | 'amber' | 'red';
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  const activeStyle =
    accent === 'amber'
      ? 'border-amber-400 bg-amber-500/25 text-amber-100'
      : accent === 'red'
        ? 'border-red-400 bg-red-500/25 text-red-100'
        : accent === 'cyan'
          ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
          : 'border-sky-400 bg-sky-500/25 text-sky-100';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
        active
          ? activeStyle
          : 'border-white/12 bg-white/5 text-slate-300 hover:bg-white/12 hover:text-white'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
