import { useEffect } from 'react';
import { EUROPEAN_WHEEL_ORDER, WHEEL_NUMBER_COUNT, numberColor } from '../../constants/rouletteData';
import type { RouletteNumber } from '../../types/roulette';
import { SECTOR_ANGLE, pocketCenterAngle } from '../../utils/wheelMath';
import { playSound } from '../../utils/soundEngine';

const CX = 200;
const CY = 200;
const OUTER_R = 188;
const INNER_R = 52;
const LABEL_R = 138;
const BALL_ORBIT_R = 172;
const BALL_POCKET_R = 128;

interface RouletteWheelProps {
  wheelRotation: number;
  ballRotation: number;
  ballProgress: number;
  isSpinning: boolean;
  highlightNumber: RouletteNumber | null;
}

function polar(radius: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: CX + radius * Math.sin(rad), y: CY - radius * Math.cos(rad) };
}

function wedgePath(index: number): string {
  const start = index * SECTOR_ANGLE;
  const end = start + SECTOR_ANGLE;
  const outerStart = polar(OUTER_R, start);
  const outerEnd = polar(OUTER_R, end);
  const innerEnd = polar(INNER_R, end);
  const innerStart = polar(INNER_R, start);
  const largeArc = SECTOR_ANGLE > 180 ? 1 : 0;
  return [
    `M ${innerStart.x} ${innerStart.y}`,
    `L ${outerStart.x} ${outerStart.y}`,
    `A ${OUTER_R} ${OUTER_R} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${INNER_R} ${INNER_R} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
    'Z',
  ].join(' ');
}

const WEDGE_FILLS: Record<string, { base: string; edge: string }> = {
  red: { base: '#b32329', edge: '#6e1013' },
  black: { base: '#1d212b', edge: '#0a0c11' },
  green: { base: '#0f6b3f', edge: '#063d22' },
};

/**
 * European roulette wheel rendered as SVG. The inner <g> carries the
 * absolute wheel rotation; the ball is an HTML element orbiting on top,
 * dropping from the rim into the winning pocket as the spin resolves.
 */
export function RouletteWheel({
  wheelRotation,
  ballRotation,
  ballProgress,
  isSpinning,
  highlightNumber,
}: RouletteWheelProps) {
  // Ball rattling sound while the wheel is in motion.
  useEffect(() => {
    if (!isSpinning) return;
    const id = window.setInterval(() => playSound('tick'), 110);
    return () => window.clearInterval(id);
  }, [isSpinning]);

  // Ball radius: rides the rim, then drops into the pocket near the end.
  const drop = Math.min(1, Math.max(0, (ballProgress - 0.45) / 0.55));
  const easedDrop = drop * drop * (3 - 2 * drop);
  const ballRadius = BALL_ORBIT_R - (BALL_ORBIT_R - BALL_POCKET_R) * easedDrop;

  const highlightIndex =
    highlightNumber !== null ? EUROPEAN_WHEEL_ORDER.indexOf(highlightNumber) : -1;

  return (
    <div className="relative aspect-square w-full select-none">
      {/* Wooden / brass outer casing */}
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#3a2a18,#1c120a_60%,#0d0805)] shadow-[0_18px_50px_rgba(0,0,0,0.7),inset_0_2px_6px_rgba(255,220,150,0.15)]" />
      <div className="absolute inset-[2.5%] rounded-full border-[3px] border-brass-600/80 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]" />

      <svg viewBox="0 0 400 400" className="absolute inset-[4%] h-[92%] w-[92%]">
        <defs>
          <radialGradient id="wheelFace" cx="50%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#175239" />
            <stop offset="70%" stopColor="#0b3325" />
            <stop offset="100%" stopColor="#04140d" />
          </radialGradient>
          <linearGradient id="goldRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f7e7b0" />
            <stop offset="45%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#8f6f1f" />
          </linearGradient>
        </defs>

        {/* Static face disc */}
        <circle cx={CX} cy={CY} r={OUTER_R + 6} fill="url(#wheelFace)" stroke="url(#goldRing)" strokeWidth="5" />

        {/* Rotating pockets + numbers */}
        <g transform={`rotate(${wheelRotation} ${CX} ${CY})`}>
          {EUROPEAN_WHEEL_ORDER.map((n, i) => {
            const color = numberColor(n);
            const fill = WEDGE_FILLS[color];
            const isHighlight = i === highlightIndex;
            const mid = pocketCenterAngle(i);
            const labelPos = polar(LABEL_R, mid);
            return (
              <g key={n}>
                <path
                  d={wedgePath(i)}
                  fill={fill.base}
                  stroke={fill.edge}
                  strokeWidth="1"
                  style={isHighlight ? { filter: 'drop-shadow(0 0 6px rgba(230,194,90,0.9))' } : undefined}
                />
                {isHighlight && (
                  <path d={wedgePath(i)} fill="none" stroke="#f0d789" strokeWidth="2.5" />
                )}
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`rotate(${mid} ${labelPos.x} ${labelPos.y})`}
                  className="fill-cream-100 font-vintage text-[15px] font-semibold"
                  style={{ paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.55)', strokeWidth: 2.5 }}
                >
                  {n}
                </text>
              </g>
            );
          })}
        </g>

        {/* Brass divider rings */}
        <circle cx={CX} cy={CY} r={INNER_R + 4} fill="none" stroke="url(#goldRing)" strokeWidth="4" />
        <circle cx={CX} cy={CY} r={OUTER_R - 14} fill="none" stroke="url(#goldRing)" strokeWidth="2" opacity="0.7" />

        {/* Center cap */}
        <circle cx={CX} cy={CY} r={INNER_R - 6} fill="url(#goldRing)" />
        <circle cx={CX} cy={CY} r={INNER_R - 18} fill="#3a2a12" stroke="#8f6f1f" strokeWidth="2" />
        <text
          x={CX}
          y={CY - 8}
          textAnchor="middle"
          className="fill-gold-200 font-display text-[13px] font-bold tracking-[0.2em]"
        >
          ROYALE
        </text>
        <text
          x={CX}
          y={CY + 10}
          textAnchor="middle"
          className="fill-gold-400/90 font-vintage text-[9px] tracking-[0.3em]"
        >
          EUROPEAN
        </text>
      </svg>

      {/* Ball — counter-rotating, drops into the pocket at the end */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2"
        style={{
          width: 18,
          height: 18,
          transform: `translate(-50%, -50%) rotate(${ballRotation}deg) translateY(-${ballRadius}px)`,
          transformOrigin: '50% 50%',
          transition: 'none',
        }}
      >
        <div className="h-full w-full rounded-full bg-[radial-gradient(circle_at_32%_28%,#ffffff,#c9ced8_45%,#6a7080_80%,#3a3f4a)] shadow-[0_2px_6px_rgba(0,0,0,0.7)]" />
      </div>

      {/* Top pointer */}
      <div className="pointer-events-none absolute left-1/2 top-[1.5%] -translate-x-1/2">
        <div className="h-0 w-0 border-x-[9px] border-t-[16px] border-x-transparent border-t-gold-300 drop-shadow-[0_2px_3px_rgba(0,0,0,0.8)]" />
      </div>
    </div>
  );
}

export { WHEEL_NUMBER_COUNT };
