import { useRef, useState } from 'react';
import {
  MapPin,
  Navigation,
  Package,
  CarFront,
  X,
  Check,
  Search,
  ZoomIn,
  ZoomOut,
  LocateFixed,
} from 'lucide-react';
import {
  BLOCK_CENTERS,
  ROAD_COORDS,
  TASHKENT_DISTRICTS,
  TASHKENT_LANDMARKS,
  TASHKENT_STREETS,
  formatSom,
  worldToMapX,
  worldToMapY,
  type ActiveOrder,
  type GameMode,
  type LandmarkKind,
  type TashkentLandmark,
} from '../game/tashkentData';

interface TashkentSvgProps {
  playerX: number;
  playerY: number;
  playerYaw: number;
  botDots: [number, number][];
  target: TashkentLandmark | null;
  current: TashkentLandmark;
  interactive?: boolean;
  onSelectLandmark?: (id: LandmarkKind) => void;
  compact?: boolean;
  viewBoxOverride?: string;
}

/** Exact 1-to-1 SVG street map mirroring the massive 9×9 3D Tashkent city grid (1.1 km × 1.1 km) */
function TashkentSvgMap({
  playerX,
  playerY,
  playerYaw,
  botDots,
  target,
  current,
  interactive = false,
  onSelectLandmark,
  compact = false,
  viewBoxOverride,
}: TashkentSvgProps) {
  const minX = worldToMapX(-495);
  const maxX = worldToMapX(495);
  const minY = worldToMapY(-495);
  const maxY = worldToMapY(495);
  const cx = worldToMapX(0);
  const cy = worldToMapY(0);
  const headingDeg = (-playerYaw * 180) / Math.PI;

  const viewBox =
    viewBoxOverride ??
    (compact ? `${playerX - 190} ${playerY - 165} 380 330` : '80 80 840 840');

  return (
    <svg
      viewBox={viewBox}
      className="h-full w-full select-none"
      role="img"
      aria-label="Katta Toshkent ko‘chalari xaritasi"
    >
      <rect x="-200" y="-200" width="1400" height="1400" fill="#0c1322" />

      {/* 64 City blocks */}
      <g fill="#162238" stroke="#1f3150" strokeWidth="1">
        {BLOCK_CENTERS.map((bx) =>
          BLOCK_CENTERS.map((bz) => {
            const x1 = worldToMapX(bx - 43);
            const x2 = worldToMapX(bx + 43);
            const y1 = worldToMapY(bz - 43);
            const y2 = worldToMapY(bz + 43);
            return (
              <rect
                key={`${bx}_${bz}`}
                x={x1}
                y={y1}
                width={x2 - x1}
                height={y2 - y1}
                rx="4"
              />
            );
          })
        )}
      </g>

      {/* Massive 9×9 Tashkent avenue network */}
      <g stroke="#33486e" strokeWidth={compact ? 14 : 11} strokeLinecap="square">
        {ROAD_COORDS.map((rc) => (
          <line key={`v_${rc}`} x1={worldToMapX(rc)} y1={minY} x2={worldToMapX(rc)} y2={maxY} />
        ))}
        {ROAD_COORDS.map((rc) => (
          <line key={`h_${rc}`} x1={minX} y1={worldToMapY(rc)} x2={maxX} y2={worldToMapY(rc)} />
        ))}
      </g>

      {/* Subtle centerlines */}
      <g stroke="#647da8" strokeWidth="1.1" strokeDasharray="6 7" opacity="0.5">
        {ROAD_COORDS.map((rc) => (
          <line key={`vc_${rc}`} x1={worldToMapX(rc)} y1={minY} x2={worldToMapX(rc)} y2={maxY} />
        ))}
        {ROAD_COORDS.map((rc) => (
          <line key={`hc_${rc}`} x1={minX} y1={worldToMapY(rc)} x2={maxX} y2={worldToMapY(rc)} />
        ))}
      </g>

      {/* Amir Temur Xiyoboni Roundabout */}
      <circle cx={cx} cy={cy} r={22} fill="#33486e" />
      <circle cx={cx} cy={cy} r={13} fill="#1f4d35" stroke="#fbbf24" strokeWidth="2" />

      {/* Street names (full map only) */}
      {!compact &&
        TASHKENT_STREETS.map((st) => (
          <text
            key={st.name}
            x={st.x}
            y={st.y}
            textAnchor="middle"
            fill="#88a4cc"
            fontSize="9.5"
            fontWeight="600"
            transform={st.vertical ? `rotate(-90 ${st.x} ${st.y})` : undefined}
            className="pointer-events-none"
          >
            {st.name}
          </text>
        ))}

      {/* District labels (12 tumanlar) */}
      {!compact &&
        TASHKENT_DISTRICTS.map((d) => (
          <text
            key={d.id}
            x={d.x}
            y={d.y}
            textAnchor="middle"
            fill="#5d78a3"
            fontSize="12.5"
            fontWeight="700"
            opacity="0.78"
            className="pointer-events-none uppercase tracking-wider"
          >
            {d.name}
          </text>
        ))}

      {/* Live nearby traffic bot dots */}
      <g fill="#facc15" opacity={compact ? 0.94 : 0.8}>
        {botDots.map(([bx, by], i) => (
          <circle key={i} cx={bx} cy={by} r={compact ? 4.2 : 3.4} />
        ))}
      </g>

      {/* Live GPS route line to pinned landmark */}
      {target && (
        <line
          x1={playerX}
          y1={playerY}
          x2={target.x}
          y2={target.y}
          stroke={target.color}
          strokeWidth={compact ? 4.8 : 4.2}
          strokeDasharray={compact ? '10 6' : '9 6'}
          strokeLinecap="round"
        />
      )}

      {/* 24 Landmark Pins */}
      {TASHKENT_LANDMARKS.map((lm) => {
        const isTarget = target?.id === lm.id;
        const isCurrent = current.id === lm.id;
        const r = compact ? (isTarget ? 11 : 6) : isTarget ? 10 : 6.8;
        return (
          <g
            key={lm.id}
            transform={`translate(${lm.x}, ${lm.y})`}
            className={interactive ? 'cursor-pointer' : undefined}
            onClick={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              onSelectLandmark?.(lm.id);
            }}
          >
            {isTarget && (
              <circle r={r + 7} fill={lm.color} fillOpacity="0.22" stroke={lm.color} strokeWidth="2" />
            )}
            <circle
              r={r}
              fill={isTarget ? lm.color : isCurrent ? '#ffffff' : '#131c33'}
              stroke={lm.color}
              strokeWidth={compact ? 2.5 : 2.3}
            />
            {!compact && (
              <text
                y={isTarget ? -14 : -10}
                textAnchor="middle"
                fill={isTarget ? '#ffffff' : '#dce6f2'}
                fontSize={isTarget ? '13.5' : '11'}
                fontWeight={isTarget ? '700' : '600'}
                style={{ textShadow: '0 1px 4px #000' }}
              >
                {lm.shortName}
              </text>
            )}
          </g>
        );
      })}

      {/* Player Malibu Directional GPS Arrow */}
      <g transform={`translate(${playerX}, ${playerY}) rotate(${headingDeg})`}>
        <circle r={compact ? 15 : 12} fill="#38bdf8" fillOpacity="0.25" />
        <polygon
          points={compact ? '0,-12 8.5,8.5 0,3.5 -8.5,8.5' : '0,-10 7.5,7.5 0,3 -7.5,7.5'}
          fill="#38bdf8"
          stroke="#ffffff"
          strokeWidth={compact ? 1.8 : 1.5}
        />
      </g>
    </svg>
  );
}

/** Generous player-centered mini-map radar showing streets & live moving bot dots */
export function TashkentMiniMap({
  playerX,
  playerY,
  playerYaw,
  botDots,
  current,
  order,
  mode,
  onOpenFullMap,
}: {
  playerX: number;
  playerY: number;
  playerYaw: number;
  botDots: [number, number][];
  current: TashkentLandmark;
  order: ActiveOrder | null;
  mode: GameMode;
  onOpenFullMap: () => void;
}) {
  const dest = order?.to ?? null;
  return (
    <button
      type="button"
      onClick={onOpenFullMap}
      title="Katta Toshkent xaritasi (M)"
      className="group relative h-[126px] w-[142px] cursor-pointer overflow-hidden rounded-xl border border-cyan-400/40 bg-[#0c1322]/92 text-left shadow-lg transition-transform active:scale-95 sm:h-[154px] sm:w-[176px]"
    >
      <TashkentSvgMap
        playerX={playerX}
        playerY={playerY}
        playerYaw={playerYaw}
        botDots={botDots}
        current={current}
        target={dest}
        compact
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#060a14] via-[#060a14]/90 to-transparent px-2 pb-1.5 pt-3">
        <div className="flex items-center justify-between gap-1 text-[9px] font-bold text-cyan-300 sm:text-[10px]">
          <span className="truncate">{dest ? `→ ${dest.shortName}` : current.shortName}</span>
          <span className="shrink-0 text-amber-300">
            {mode === 'taxi' ? 'TAXI' : mode === 'delivery' ? 'DAST' : 'MAP'}
          </span>
        </div>
        <div className="truncate text-[8.5px] font-medium text-slate-300 sm:text-[9px]">
          {dest ? `${Math.round(order!.remainingDistM)} m · ${dest.district}` : current.district}
        </div>
      </div>
    </button>
  );
}

/** Nearly full-screen interactive Katta Tashkent Map with zoom, drag-pan & search */
export function TashkentFullMapModal({
  open,
  onClose,
  playerX,
  playerY,
  playerYaw,
  botDots,
  current,
  order,
  mode,
  money,
  completedOrders,
  onSelectMode,
  onPinLandmark,
}: {
  open: boolean;
  onClose: () => void;
  playerX: number;
  playerY: number;
  playerYaw: number;
  botDots: [number, number][];
  current: TashkentLandmark;
  order: ActiveOrder | null;
  mode: GameMode;
  money: number;
  completedOrders: number;
  onSelectMode: (m: GameMode) => void;
  onPinLandmark: (id: LandmarkKind) => void;
}) {
  const [query, setQuery] = useState('');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filtered = q
    ? TASHKENT_LANDMARKS.filter(
        (lm) =>
          lm.name.toLowerCase().includes(q) ||
          lm.district.toLowerCase().includes(q) ||
          lm.street.toLowerCase().includes(q)
      )
    : TASHKENT_LANDMARKS;

  const baseSize = 840 / zoom;
  const vx = 500 + pan.x - baseSize / 2;
  const vy = 500 + pan.y - baseSize / 2;
  const viewBox = `${vx} ${vy} ${baseSize} ${baseSize}`;

  const clampZoom = (next: number) => Math.max(0.85, Math.min(3.5, next));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-1.5 sm:p-3">
      <div className="flex h-[min(96vh,920px)] w-[min(98vw,1440px)] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0a0f1e] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <Navigation className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-base font-bold text-white sm:text-lg">
                Katta Toshkent Xaritasi · 12 tuman · 24 manzil
              </h2>
              <p className="text-[11px] text-slate-400">
                Uchtepa Algoritm, Hotel O‘zbekiston, Chorsu, Telebachka · {completedOrders} ta reys ·{' '}
                <span className="font-semibold text-emerald-400">{formatSom(money)}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <ModeBtn
              active={mode === 'shashka'}
              onClick={() => onSelectMode('shashka')}
              label="Erkin"
              icon={<Navigation className="h-3.5 w-3.5" />}
            />
            <ModeBtn
              active={mode === 'taxi'}
              onClick={() => onSelectMode('taxi')}
              label="Taksi"
              icon={<CarFront className="h-3.5 w-3.5" />}
            />
            <ModeBtn
              active={mode === 'delivery'}
              onClick={() => onSelectMode('delivery')}
              label="Dastavka"
              icon={<Package className="h-3.5 w-3.5" />}
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="ml-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body: Huge Zoomable Map + Location Sidebar */}
        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[2.15fr_1fr]">
          <div
            className="relative min-h-[300px] cursor-grab overflow-hidden border-b border-white/10 bg-[#0c1322] active:cursor-grabbing md:border-b-0 md:border-r"
            onWheel={(e) => {
              setZoom((z) => clampZoom(z + (e.deltaY < 0 ? 0.25 : -0.25)));
            }}
            onPointerDown={(e) => {
              dragRef.current = { active: true, x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              const dx = e.clientX - dragRef.current.x;
              const dy = e.clientY - dragRef.current.y;
              dragRef.current.x = e.clientX;
              dragRef.current.y = e.clientY;
              const scale = baseSize / 700;
              setPan((p) => ({
                x: Math.max(-360, Math.min(360, p.x - dx * scale)),
                y: Math.max(-360, Math.min(360, p.y - dy * scale)),
              }));
            }}
            onPointerUp={() => {
              dragRef.current.active = false;
            }}
            onPointerLeave={() => {
              dragRef.current.active = false;
            }}
          >
            <TashkentSvgMap
              playerX={playerX}
              playerY={playerY}
              playerYaw={playerYaw}
              botDots={botDots}
              current={current}
              target={order?.to ?? null}
              interactive
              viewBoxOverride={viewBox}
              onSelectLandmark={(id) => {
                onPinLandmark(id);
                onClose();
              }}
            />

            {/* Status badge */}
            <div className="pointer-events-none absolute left-3 top-3 rounded-lg border border-white/10 bg-[#070b17]/90 px-2.5 py-1 text-[11px] text-slate-300">
              Hozir: <span className="font-semibold text-white">{current.name}</span> ·{' '}
              <span className="text-amber-300">{botDots.length} bot yaqinda</span>
            </div>

            {/* Map Zoom Controls */}
            <div className="absolute bottom-3 right-3 flex flex-col gap-1.5">
              <button
                type="button"
                aria-label="Yaqinlashtirish"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoom((z) => clampZoom(z + 0.35));
                }}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-[#070b17]/92 text-white hover:bg-white/15"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Uzoqlashtirish"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoom((z) => clampZoom(z - 0.35));
                }}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-[#070b17]/92 text-white hover:bg-white/15"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Moshinani markazga olish"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoom(1.4);
                  setPan({ x: playerX - 500, y: playerY - 500 });
                }}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-cyan-400/40 bg-[#070b17]/92 text-cyan-300 hover:bg-cyan-500/20"
              >
                <LocateFixed className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Searchable 24-Location Dispatch Sidebar */}
          <div className="flex min-h-0 flex-col overflow-hidden">
            <div className="border-b border-white/10 p-2.5">
              <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Qidirish: Algoritm, Chorsu, O‘zbekiston..."
                  className="w-full bg-transparent text-xs text-white placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
              {filtered.map((lm) => {
                const isTarget = order?.to.id === lm.id;
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => {
                      onPinLandmark(lm.id);
                      onClose();
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                      isTarget
                        ? 'border-cyan-400 bg-cyan-500/15'
                        : 'border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: `${lm.color}22`, color: lm.color }}
                      >
                        {isTarget ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <MapPin className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-white">{lm.name}</div>
                        <div className="truncate text-[10px] text-slate-400">
                          {lm.district} · {lm.street}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right tabular-nums">
                      <div className="text-[11px] font-bold text-emerald-400">
                        {formatSom(lm.basePay)}
                      </div>
                      <div className="text-[10px] text-slate-400">{lm.baseDistanceM} m</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ModeBtn({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? 'border-cyan-400 bg-cyan-500 text-slate-950'
          : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/15'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
