/* Ported from the SRV project footer (2026-12-02): decorative construction
   landscape with moving traffic, placed in its own strip near the bottom of the
   R TECHH footer. Same scene and motion; layout adapted to this footer. */
import { useEffect, useRef } from 'react'
import './FooterAnimation.css'

/*
 * Decorative construction landscape behind the footer content.
 *
 * Layout rule: the footer text leaves only ~48px free along the bottom edge, so
 * every full-width layer (mountains, skyline, road, vehicle lanes) stays below
 * that line. Taller pieces (crane, excavator, turbines) are placed in
 * "anchor" grids that mirror .footer-grid, so they land in the open space
 * under the Explore column or in the outer gutters and never cross text.
 *
 * Vehicles drive on two lanes. Each lane is a track holding several identical
 * tiles of the convoy; the track slides by exactly one tile per loop, so the
 * convoy is seamless and vehicles in a lane never change spacing (no collisions).
 * Wheel spin periods are derived from lane speed: period = 2πr / v.
 *
 * Performance (2026-12-30): everything that moves is its own element animated
 * by transform or opacity only, so the GPU does it and nothing is redrawn:
 * vehicle bodies are static SVGs on the sliding track, each wheel spins as its
 * own element, turbine rotors and warning lights sit over static drawings, and
 * the excavator arm is nested rotating layers. Animating inside SVGs (spinning
 * wheels in one big lane SVG, SMIL for the arm and turbines) redrew the scene
 * on every frame and took most of the main thread; measured after the change,
 * the running scene costs the main thread about nothing.
 */

// R TECHH palette (2026-12-02): brand-orange machinery with steel-blue trim, and
// navy / steel-blue silhouettes so the scene reads as dusk on the navy footer.
const C = {
  orange: '#F07A1A',
  orangeDk: '#B9500A',
  terracotta: '#C9653C',
  char: '#16324A',
  charDk: '#0B1C2C',
  steel: '#3D5A75',
  gray: '#8FA8BC',
  light: '#C8D6E2',
  pale: '#E3EDF5',
  white: '#FFFFFF',
  glass: '#8FD2FF',
  line: '#06121E',
  scene: '#2A5A80',
  sceneDk: '#21506F',
  // dusk lights (2026-12-30): headlights, tail lights, lit windows, warning lights
  lamp: '#FFE2A0',
  tail: '#FF4B3E',
  window: '#F2A950',
  warn: '#FF3B30',
  soil: '#2F6288',
};

const OUTLINE = { stroke: C.line, strokeWidth: 0.8, strokeLinejoin: 'round' };

const BEAM = 30; // headlight beam length, in lane units

/** Soft low-beam cone ahead of a headlight at (x, y): three stacked translucent
    cones of falling length fade it out, with no gradient. Each vehicle is its
    own SVG, and paint resources shared across SVGs froze Chrome, so the
    vehicles use none. Static, so it costs nothing per frame. */
const Beam = ({ x, y }) => (
  <g fill={C.lamp}>
    {[1, 0.66, 0.36].map((k) => {
      const L = BEAM * k;
      const t = L / BEAM;
      return (
        <path
          key={k}
          d={`M${x},${y - 0.8} L${x + L},${y - 0.8 + 1.3 * t} L${x + L},${y + 1.4 + (-0.4 - y - 1.4) * t} L${x},${y + 1.4} Z`}
          opacity={0.11}
        />
      );
    })}
  </g>
);

const TailLight = ({ x, y }) => <rect x={x} y={y} width={2} height={2.8} rx={0.6} fill={C.tail} />;

/* ---------- motion ----------
   Everything that moves is a CSS animation of transform or opacity on its own
   element, so it runs on the GPU. Reduced motion is handled in CSS (.fa-anim). */

/** Red aviation warning light with a soft glow, centred on its left/top. It is
    its own element and blinks by opacity, so it runs on the GPU (stays lit under
    reduced motion). Not SMIL: a SMIL discrete blink froze Chrome in testing. */
const WarningLight = ({ style }) => <span className="fa-light fa-blink fa-anim" style={style} />;

/* ---------- vehicle parts (ground at y = 0, facing right) ---------- */

/** Wheel art (centred on 0,0) with an off-centre marker so rotation reads. The
    Lane draws each wheel as its own small element over its vehicle, so the spin
    is a GPU transform and never makes the browser redraw anything. */
const WheelArt = ({ r }) => (
  <svg viewBox={`${-r} ${-r} ${2 * r} ${2 * r}`} aria-hidden="true">
    <g>
      <circle r={r} fill={C.charDk} />
      <circle r={r * 0.58} fill={C.gray} />
      {[45, 135, 225, 315].map((a) => (
        <circle
          key={a}
          cx={r * 0.36 * Math.cos((a * Math.PI) / 180)}
          cy={r * 0.36 * Math.sin((a * Math.PI) / 180)}
          r={r * 0.09}
          fill={C.steel}
        />
      ))}
      <circle r={r * 0.18} fill={C.steel} />
      <rect x={-r * 0.07} y={-r * 0.56} width={r * 0.14} height={r * 0.16} fill={C.white} />
    </g>
  </svg>
);

/** Truck cab: rounded rear roof, raked windscreen, white trim, headlight and bumper. */
const Cab = ({
  x, w, h, body = C.orange, twoTone = false,
}) => (
  <g>
    <Beam x={x + w} y={-h * 0.46 + 1.3} />
    <path
      d={`M${x} -10 V${-h + 3} Q${x} ${-h} ${x + 3} ${-h} H${x + w * 0.6} L${x + w} ${-h * 0.55} V-10 Z`}
      fill={body}
      {...OUTLINE}
    />
    {twoTone && (
      <>
        <path d={`M${x} -10 V-17 H${x + w} V-10 Z`} fill={C.char} />
        <path d={`M${x + 0.4} ${-h + 3} Q${x + 0.4} ${-h + 0.4} ${x + 3} ${-h + 0.4} H${x + w * 0.6} L${x + w * 0.66} ${-h + 3.2} Z`} fill={C.char} />
      </>
    )}
    <path
      d={`M${x + 3} ${-h + 3.5} H${x + w * 0.57} L${x + w - 3} ${-h * 0.58} H${x + 3} Z`}
      fill={C.glass}
      stroke={C.line}
      strokeWidth={0.6}
    />
    <line x1={x + 4.5} y1={-h + 5} x2={x + w * 0.42} y2={-h + 5} stroke={C.white} strokeWidth={1} opacity={0.85} />
    <rect x={x + 2} y={-h * 0.5} width={w - 4} height={1.6} fill={C.white} opacity={0.9} />
    <rect x={x + w - 1.6} y={-h * 0.46} width={1.8} height={2.6} fill={C.lamp} />
    <rect x={x + w - 2} y={-13} width={4} height={4} rx={1} fill={C.char} />
  </g>
);

const Chassis = ({ x, w }) => (
  <rect x={x} y={-14} width={w} height={4} fill={C.char} />
);

/* ---------- vehicles ---------- */


const DumpTruck = () => (
  <g>
    <Chassis x={4} w={92} />
    {/* the bed no longer tips while driving (2026-12-30): real trucks don't */}
    <g>
      <path d="M5,-36 Q20,-42 34,-37 Q48,-43 64,-36 Z" fill={C.gray} />
      <path d="M6,-14 L66,-14 L69,-35 L2,-35 Z" fill={C.orange} {...OUTLINE} />
      {[17, 30, 43, 56].map((x) => (
        <line key={x} x1={x} y1={-33} x2={x} y2={-16} stroke={C.orangeDk} strokeWidth={1.4} />
      ))}
      <rect x={1} y={-37} width={69} height={3} rx={1} fill={C.orangeDk} {...OUTLINE} />
      <line x1={5} y1={-32} x2={40} y2={-32} stroke={C.white} strokeWidth={0.9} opacity={0.7} />
    </g>
    <TailLight x={2.5} y={-17.5} />
    <Cab x={71} w={27} h={32} />
  </g>
);

/** `uid` keeps the drum's clip id unique: each mixer (one per tile) carries its own. */
const MixerTruck = ({ uid }) => (
  <g>
    <defs>
      <clipPath id={`fa-drum-${uid}`}>
        <rect x={10} y={-36} width={64} height={18} rx={9} />
      </clipPath>
    </defs>
    <Chassis x={4} w={100} />
    <TailLight x={2.5} y={-16.5} />
    <path d="M14,-14 L18,-21 L24,-14 Z" fill={C.steel} />
    <path d="M66,-14 L71,-23 L76,-14 Z" fill={C.steel} />
    <g transform="rotate(-6 42 -27)">
      <rect x={10} y={-36} width={64} height={18} rx={9} fill={C.light} {...OUTLINE} />
      <g clipPath={`url(#fa-drum-${uid})`}>
        {/* drum stripes are static (2026-12-30): turning them redrew the truck
            every frame and cost more than the rest of the scene together */}
        <g>
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${2 + i * 12},-36 h5 l-8,18 h-5 Z`} fill={C.orange} opacity={0.9} />
          ))}
        </g>
      </g>
      <line x1={18} y1={-33.2} x2={62} y2={-33.2} stroke={C.white} strokeWidth={1.2} opacity={0.8} />
      <ellipse cx={74} cy={-27} rx={2.6} ry={7.5} fill={C.steel} />
      <path d="M11,-31 L5,-25 L4,-20" fill="none" stroke={C.char} strokeWidth={2} strokeLinecap="round" />
    </g>
    <rect x={79} y={-29} width={4} height={15} rx={2} fill={C.pale} stroke={C.line} strokeWidth={0.5} />
    <Cab x={84} w={24} h={31} />
  </g>
);

const MaterialLorry = () => (
  <g>
    <Chassis x={4} w={136} />
    <rect x={2} y={-18} width={108} height={5} fill={C.char} {...OUTLINE} />
    <rect x={2} y={-16} width={108} height={1.6} fill={C.orange} />
    <TailLight x={0.5} y={-18} />
    {/* bricks */}
    <rect x={6} y={-21} width={28} height={3} fill={C.steel} />
    <rect x={7} y={-34} width={26} height={13} fill={C.terracotta} {...OUTLINE} />
    {[-29.7, -25.4].map((y) => (
      <line key={y} x1={7.5} y1={y} x2={32.5} y2={y} stroke={C.white} strokeWidth={0.6} opacity={0.75} />
    ))}
    {[13.5, 20, 26.5].map((x) => (
      <line key={x} x1={x} y1={-34} x2={x} y2={-29.7} stroke={C.white} strokeWidth={0.6} opacity={0.75} />
    ))}
    {[10, 17, 24, 30].map((x) => (
      <line key={x} x1={x} y1={-25.4} x2={x} y2={-21} stroke={C.white} strokeWidth={0.6} opacity={0.75} />
    ))}
    {/* cement bags */}
    <rect x={38} y={-21} width={30} height={3} fill={C.steel} />
    {[-25.4, -29.6, -33.8].map((y) =>
      [39, 53.5].map((x) => (
        <rect key={`${x}${y}`} x={x} y={y} width={14} height={4.2} rx={2} fill={C.pale} stroke={C.gray} strokeWidth={0.6} />
      )),
    )}
    {/* steel pipes */}
    {[-22, -25.8, -29.6].map((y) => (
      <g key={y}>
        <rect x={72} y={y} width={34} height={3.8} rx={1.9} fill={C.gray} {...OUTLINE} strokeWidth={0.5} />
        <line x1={74} y1={y + 1.1} x2={104} y2={y + 1.1} stroke={C.white} strokeWidth={0.6} opacity={0.8} />
      </g>
    ))}
    {[80, 98].map((x) => (
      <rect key={x} x={x} y={-30.6} width={2} height={12.6} fill={C.orange} />
    ))}
    {/* headboard */}
    <rect x={110} y={-36} width={3} height={23} fill={C.char} />
    <Cab x={114} w={27} h={33} twoTone />
  </g>
);

const HeavyHauler = () => (
  <g>
    {/* tractor */}
    <rect x={124} y={-16} width={72} height={4} fill={C.char} />
    <rect x={128} y={-21} width={18} height={5} fill={C.charDk} />
    <rect x={149} y={-15} width={12} height={6} rx={2} fill={C.gray} {...OUTLINE} strokeWidth={0.5} />
    <rect x={158} y={-42} width={2.4} height={27} rx={1} fill={C.steel} />
    <Cab x={162} w={34} h={38} />
    {/* lowboy trailer */}
    <path d="M2,-18 H114 L122,-26 H146 V-21 H125 L117,-13 H2 Z" fill={C.char} {...OUTLINE} />
    <rect x={2} y={-18} width={112} height={1.6} fill={C.orange} />
    <rect x={1} y={-17} width={2} height={3} fill={C.tail} />
    {/* cargo: road roller, chained down */}
    <line x1={46} y1={-29} x2={38} y2={-18} stroke={C.gray} strokeWidth={0.9} strokeDasharray="1.4 0.8" />
    <line x1={102} y1={-29} x2={110} y2={-18} stroke={C.gray} strokeWidth={0.9} strokeDasharray="1.4 0.8" />
    <circle cx={52} cy={-25} r={7} fill={C.charDk} />
    <circle cx={52} cy={-25} r={3.6} fill={C.gray} />
    <rect x={84} y={-37} width={19} height={4} rx={1} fill={C.orangeDk} {...OUTLINE} />
    <circle cx={94} cy={-25.5} r={7.5} fill={C.steel} {...OUTLINE} />
    <line x1={88} y1={-25.5} x2={100} y2={-25.5} stroke={C.gray} strokeWidth={1} />
    <rect x={44} y={-38} width={40} height={10} rx={2} fill={C.orange} {...OUTLINE} />
    {[50, 54, 58].map((x) => (
      <line key={x} x1={x} y1={-36} x2={x} y2={-30} stroke={C.orangeDk} strokeWidth={1.2} />
    ))}
    <rect x={64} y={-42} width={9} height={4} rx={1} fill={C.charDk} />
    <line x1={76} y1={-38} x2={79} y2={-42} stroke={C.charDk} strokeWidth={1.2} />
    <line x1={46} y1={-36.5} x2={70} y2={-36.5} stroke={C.white} strokeWidth={0.9} opacity={0.8} />
    {/* axles: three on the trailer, three on the tractor */}
  </g>
);

const UtilityPickup = () => (
  <g>
    <rect x={4} y={-13} width={66} height={3} fill={C.char} />
    <rect x={2} y={-24} width={38} height={14} rx={1} fill={C.white} {...OUTLINE} />
    <path d="M40,-10 V-30 Q40,-32 42,-32 H56 L64,-22 H70 Q72,-22 72,-20 V-10 Z" fill={C.white} {...OUTLINE} />
    <path d="M43,-29 H55 L61,-22.5 H43 Z" fill={C.glass} stroke={C.line} strokeWidth={0.6} />
    <rect x={2} y={-19} width={70} height={2.4} fill={C.orange} />
    <rect x={6} y={-31} width={34} height={1.6} fill={C.char} />
    {[8, 22, 36].map((x) => (
      <rect key={x} x={x} y={-31} width={1.4} height={7} fill={C.char} />
    ))}
    <rect x={45} y={-34.5} width={8} height={2.5} rx={1} fill={C.orange} />
    <rect x={70} y={-13} width={3.5} height={3.5} rx={1} fill={C.char} />
    <Beam x={72} y={-17.2} />
    <rect x={70.6} y={-18.6} width={1.8} height={2.4} fill={C.lamp} />
    <TailLight x={0.6} y={-22.5} />
  </g>
);

const WaterTanker = () => (
  <g>
    <Chassis x={4} w={104} />
    <line x1={10} y1={-38.5} x2={72} y2={-38.5} stroke={C.gray} strokeWidth={0.8} />
    {[12, 30, 48, 66].map((x) => (
      <line key={x} x1={x} y1={-38.5} x2={x} y2={-35.5} stroke={C.gray} strokeWidth={0.8} />
    ))}
    <rect x={4} y={-36} width={74} height={22} rx={10} fill={C.light} {...OUTLINE} />
    <rect x={5} y={-25.5} width={72} height={2.6} fill={C.orange} />
    {[22, 40, 58].map((x) => (
      <rect key={x} x={x} y={-36} width={2.4} height={22} fill={C.gray} />
    ))}
    <line x1={14} y1={-32.5} x2={68} y2={-32.5} stroke={C.white} strokeWidth={1.2} opacity={0.85} />
    <rect x={1} y={-21} width={3} height={4} fill={C.steel} />
    <TailLight x={1.5} y={-16.5} />
    <Cab x={82} w={28} h={32} />
  </g>
);

/* ---------- lanes ---------- */

const LANE_H = 46;
const GROUND_Y = 44;
const WHEEL_BOTTOM = `${(((LANE_H - GROUND_Y) / LANE_H) * 100).toFixed(4)}%`; // ground line

const REAR_PAD = 4; // room behind each vehicle for bumpers and tail lights

/**
 * A lane: a track (sized like the old single SVG, in lane units) that slides one
 * tile per loop. On it, each vehicle body is a small static SVG (same vertical
 * units as the lane: height 46, ground at 44, with room ahead for the headlight)
 * and each wheel is its own element on top, spinning by GPU transform only.
 * Placement is in % of the track, so it scales with the lane on every screen.
 */
const Lane = ({ className, tile, tiles, duration, reverse = false, vehicles }) => {
  const v = tile / duration; // ground speed in lane units per second
  const width = tile * tiles;
  const pct = (n) => `${((n / width) * 100).toFixed(4)}%`;
  return (
    <div className={`fa-lane ${className}`}>
      <div
        className="fa-lane-track fa-anim"
        style={{
          aspectRatio: `${width} / ${LANE_H}`,
          animationDuration: `${duration}s`,
          ['--fa-shift']: `${-100 / tiles}%`,
        }}
      >
        {Array.from({ length: tiles }, (_, t) =>
          vehicles.map((veh, i) => {
            const at = t * tile + veh.x; // vehicle's rear-left corner on the track
            // facing left, the beam is on the left; facing right, on the right
            const x0 = reverse ? -BEAM : -REAR_PAD;
            const w = veh.len + REAR_PAD + BEAM;
            return [
              <svg
                key={`${t}-${i}`}
                className="fa-vehicle"
                viewBox={`${x0} ${-GROUND_Y} ${w} ${LANE_H}`}
                style={{ left: pct(at + x0), width: pct(w) }}
              >
                <g transform={reverse ? `translate(${veh.len} 0) scale(-1 1)` : undefined}>
                  {veh.render(`${className}-${t}-${i}`)}
                </g>
              </svg>,
              // wheels: spin period = 2πr / v; a left-facing lane spins them backwards
              ...veh.wheels.map(([wx, r], k) => (
                <div
                  key={`${t}-${i}-w${k}`}
                  className="fa-wheel fa-anim"
                  style={{
                    left: pct(at + (reverse ? veh.len - wx : wx) - r),
                    width: pct(2 * r),
                    height: `${((2 * r) / LANE_H) * 100}%`,
                    bottom: WHEEL_BOTTOM,
                    animationDuration: `${((2 * Math.PI * r) / v).toFixed(3)}s`,
                    animationDirection: reverse ? 'reverse' : undefined,
                  }}
                >
                  <WheelArt r={r} />
                </div>
              )),
            ];
          }),
        )}
      </div>
    </div>
  );
};

/* ---------- site machinery & scenery ---------- */

/* Excavator (2026-12-30): one static body drawing, plus the boom, stick and
   bucket as nested layers that each rotate about their own pivot through one 9s
   dig cycle (CSS: fa-boom / fa-stick / fa-bucket): reach down, push into the heap
   and curl, lift, tip the load out, hold, return. All layers share the body's
   viewBox, so a pivot in drawing units becomes a transform-origin in %. As
   nested GPU transforms the arm costs no repaint; as SMIL it took most of the
   main thread. */
const EX = { x: -2, y: -76, w: 140, h: 78 };
const EX_BOX = `${EX.x} ${EX.y} ${EX.w} ${EX.h}`;
const pivot = (x, y) => `${(((x - EX.x) / EX.w) * 100).toFixed(2)}% ${(((y - EX.y) / EX.h) * 100).toFixed(2)}%`;

const ExPart = ({ className, at, art, children }) => (
  <div className={`fa-ex-part ${className} fa-anim`} style={at ? { transformOrigin: pivot(...at) } : undefined}>
    <svg viewBox={EX_BOX} aria-hidden="true">{art}</svg>
    {children}
  </div>
);

const Excavator = () => (
  <div className="fa-excavator">
    <ExcavatorBody />
    <ExPart
      className="fa-boom"
      at={[47, -26]}
      art={
        <>
          <line x1={40} y1={-20} x2={58} y2={-46} stroke={C.steel} strokeWidth={3.2} strokeLinecap="round" />
          <line x1={50} y1={-34} x2={58} y2={-46} stroke={C.pale} strokeWidth={1.5} />
          <path d="M44,-24 Q50,-52 76,-62 L82,-60 L84,-54 Q60,-48 54,-22 Z" fill={C.orange} {...OUTLINE} />
          <line x1={52} y1={-38} x2={70} y2={-56} stroke={C.white} strokeWidth={0.9} opacity={0.7} />
        </>
      }
    >
      <ExPart
        className="fa-stick"
        at={[81, -58]}
        art={
          <>
            <line x1={66} y1={-57} x2={82} y2={-67} stroke={C.steel} strokeWidth={2.6} strokeLinecap="round" />
            <path d="M78,-61 L80,-68 L86,-66 L84,-62 L100,-22 L94,-20 Z" fill={C.orangeDk} {...OUTLINE} />
          </>
        }
      >
        <ExPart
          className="fa-bucket"
          at={[97, -21]}
          art={
            <>
              <path d="M93,-23 L104,-22 L108,-8 Q101,-1 92,-9 Z" fill={C.charDk} {...OUTLINE} />
              <path d="M106,-9 l2.5,2.5 M102,-5.5 l1.8,3" stroke={C.charDk} strokeWidth={1.4} />
            </>
          }
        >
          {/* the load: fills as the bucket curls into the heap, empties as it tips */}
          <ExPart className="fa-load" art={<path d="M104,-21.5 Q111,-16 107.6,-8.6 Z" fill={C.soil} />} />
          {/* soil dropping out while the bucket is tipped */}
          <ExPart
            className="fa-spill"
            art={
              <>
                <circle cx={104} cy={-5} r={1.3} fill={C.soil} />
                <circle cx={107} cy={-8} r={1} fill={C.gray} />
                <circle cx={101.5} cy={-9} r={1.1} fill={C.soil} />
              </>
            }
          />
        </ExPart>
      </ExPart>
    </ExPart>
  </div>
);

const ExcavatorBody = () => (
  <svg viewBox={EX_BOX} aria-hidden="true">
    <path d="M100,0 Q118,-15 137,0 Z" fill="#1E4664" />
    <circle cx={112} cy={-4} r={1.2} fill={C.gray} />
    <circle cx={122} cy={-6} r={1} fill={C.gray} />
    {/* undercarriage */}
    <rect x={0} y={-12} width={62} height={12} rx={6} fill={C.char} {...OUTLINE} />
    <rect x={3} y={-10} width={56} height={8} rx={4} fill={C.charDk} />
    {[9, 20, 31, 42, 53].map((x) => (
      <circle key={x} cx={x} cy={-6} r={3} fill={C.steel} />
    ))}
    <rect x={14} y={-16} width={34} height={4} fill={C.steel} />
    {/* house & counterweight */}
    <path d="M0,-16 V-30 Q0,-35 5,-35 H32 V-16 Z" fill={C.orange} {...OUTLINE} />
    {[7, 11, 15].map((x) => (
      <line key={x} x1={x} y1={-31} x2={x} y2={-21} stroke={C.orangeDk} strokeWidth={1.4} />
    ))}
    <line x1={3} y1={-33} x2={28} y2={-33} stroke={C.white} strokeWidth={0.9} opacity={0.75} />
    {/* cab */}
    <path d="M32,-16 V-46 H45 L51,-33 V-16 Z" fill={C.char} {...OUTLINE} />
    <path d="M35,-43 H44 L48.5,-33 H35 Z" fill={C.glass} />
  </svg>
);

/** Tower crane: lattice mast, jib and counter-jib with tie bars — deliberately no hook or cable.
    The viewBox reaches 2 units higher than the apex so the warning light's glow fits. */
const TowerCrane = () => (
  <svg viewBox="0 -122 150 122" aria-hidden="true">
    <rect x={38} y={-4} width={20} height={4} fill={C.sceneDk} />
    <line x1={44} y1={-4} x2={44} y2={-98} stroke={C.sceneDk} strokeWidth={1.6} />
    <line x1={52} y1={-4} x2={52} y2={-98} stroke={C.sceneDk} strokeWidth={1.6} />
    <path
      d={Array.from({ length: 12 }, (_, i) => `M44,${-4 - i * 8} L52,${-12 - i * 8}`).join(' ')}
      stroke={C.scene}
      strokeWidth={0.9}
    />
    {/* jib */}
    <line x1={14} y1={-104} x2={146} y2={-104} stroke={C.sceneDk} strokeWidth={1.4} />
    <line x1={14} y1={-99} x2={146} y2={-101} stroke={C.sceneDk} strokeWidth={1.4} />
    <path
      d={Array.from({ length: 11 }, (_, i) => `M${54 + i * 8},-104 L${58 + i * 8},-100.5`).join(' ')}
      stroke={C.scene}
      strokeWidth={0.8}
    />
    <rect x={14} y={-106} width={11} height={9} fill={C.gray} />
    {/* apex + tie bars */}
    <path d="M44,-104 L48,-119 L52,-104 Z" fill={C.sceneDk} />
    <line x1={48} y1={-119} x2={124} y2={-104} stroke={C.sceneDk} strokeWidth={0.8} />
    <line x1={48} y1={-119} x2={18} y2={-106} stroke={C.sceneDk} strokeWidth={0.8} />
    <rect x={42} y={-104} width={12} height={6} fill={C.sceneDk} />
    <rect x={52} y={-103} width={7} height={6} rx={1} fill={C.orange} />
    <rect x={55} y={-101.5} width={3} height={2.6} fill={C.glass} />
  </svg>
);

/* The crane drawing plus its warning light on the apex (48, -119.6), placed in
   % of the drawing so it follows the crane at any size. */
const Crane = () => (
  <div className="fa-crane">
    <TowerCrane />
    <WarningLight style={{ left: `${(48 / 150) * 100}%`, top: `${((122 - 119.6) / 122) * 100}%` }} />
  </div>
);

/** Three-blade wind turbine viewed head-on. The tower is static SVG; the rotor
    and the warning light are their own elements on top, so the spin and the
    blink run on the GPU. The drawing is 1px per unit, so the hub sits at
    (L + 2, L + 2) px from the top-left corner. */
const Turbine = ({ hub, dur, blink = '0s' }) => {
  const L = hub * 0.38;
  const S = 2 * L + 4; // width, and the rotor's square box
  const blade = `M-1.1,-2 Q2.6,${-L * 0.28} 0.7,${-L} L-0.3,${-L} Q-1.6,${-L * 0.45} -1.1,-2 Z`;
  return (
    <div className="fa-turbine" style={{ width: S, height: hub + L + 2 }}>
      <svg viewBox={`${-L - 2} ${-hub - L - 2} ${S} ${hub + L + 2}`} aria-hidden="true">
        <path d={`M-2.4,0 L2.4,0 L1.2,${-hub} L-1.2,${-hub} Z`} fill={C.scene} />
      </svg>
      <div className="fa-rotor fa-anim" style={{ width: S, height: S, animationDuration: `${dur}s` }}>
        <svg viewBox={`${-L - 2} ${-L - 2} ${S} ${S}`} aria-hidden="true">
          {[0, 120, 240].map((a) => (
            <path key={a} d={blade} fill={C.sceneDk} transform={`rotate(${a})`} />
          ))}
          <circle r={2.4} fill={C.gray} />
        </svg>
      </div>
      {/* warning light on top of the nacelle */}
      <WarningLight style={{ left: L + 2, top: L + 2 - 3.4, animationDelay: blink }} />
    </div>
  );
};

const Cloud = ({ w }) => (
  <svg className="fa-cloud" viewBox="0 0 60 22" style={{ width: w }} aria-hidden="true">
    <path d="M8,21 Q0,21 1,15 Q2,10 9,11 Q11,3 20,4 Q26,-1 33,4 Q41,1 44,9 Q53,7 56,13 Q60,21 51,21 Z" fill="#2C5878" opacity="0.75" />
  </svg>
);

/* Full-width background layers: wide viewBox, sliced so nothing is distorted. */

const MOUNTAIN_BACK = [0, 20, 130, 38, 260, 16, 380, 30, 470, 12, 600, 40, 760, 18, 880, 34, 990, 14, 1120, 42, 1260, 20, 1380, 32, 1500, 12, 1640, 38, 1790, 16, 1900, 30, 2010, 14, 2150, 40, 2290, 18, 2400, 26];
const MOUNTAIN_FRONT = [0, 8, 90, 24, 200, 6, 320, 22, 420, 4, 540, 28, 680, 8, 800, 20, 930, 6, 1050, 26, 1180, 8, 1310, 22, 1440, 6, 1570, 24, 1700, 8, 1840, 26, 1960, 6, 2080, 22, 2220, 8, 2330, 20, 2400, 10];
const ridge = (pts, h) => {
  let d = `M0,${h}`;
  for (let i = 0; i < pts.length; i += 2) d += ` L${pts[i]},${h - pts[i + 1]}`;
  return `${d} L2400,${h} Z`;
};

const Mountains = () => (
  <svg className="fa-wide fa-mountains" viewBox="0 0 2400 46" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d={ridge(MOUNTAIN_BACK, 46)} fill="#0E3150" />
    <path d={ridge(MOUNTAIN_FRONT, 46)} fill="#0A2842" />
  </svg>
);

const SKYLINE_SEGMENT = [
  [20, 46, 22, 'shed'], [70, 18, 30, 'block'], [92, 10, 36, 'stack'], [150, 14, 24, 'silo'], [166, 14, 24, 'silo'],
  [240, 30, 18, 'block'], [272, 22, 28, 'block'], [360, 56, 20, 'shed'], [420, 8, 34, 'stack'],
  [500, 26, 26, 'block'], [528, 16, 20, 'block'], [610, 14, 22, 'silo'], [650, 50, 18, 'shed'], [720, 20, 32, 'block'],
];
const Skyline = () => (
  <svg className="fa-wide fa-skyline" viewBox="0 0 2400 40" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    {[0, 800, 1600].map((off) =>
      SKYLINE_SEGMENT.map(([x, w, h, kind], i) => {
        const X = x + off;
        const top = 40 - h;
        switch (kind) {
          case 'shed':
            return (
              <path
                key={`${off}-${i}`}
                d={`M${X},40 V${top + 6} ${Array.from({ length: Math.floor(w / 10) }, (_, k) => `L${X + k * 10 + 10},${top} V${top + 6}`).join(' ')} H${X + w} V40 Z`}
                fill="#123A5A"
              />
            );
          case 'silo':
            return <rect key={`${off}-${i}`} x={X} y={top} width={w} height={h} rx={w / 2} fill="#15405F" />;
          case 'stack':
            return <rect key={`${off}-${i}`} x={X + w / 2 - 2} y={top} width={4} height={h} fill="#15405F" />;
          default:
            return (
              <g key={`${off}-${i}`}>
                <rect x={X} y={top} width={w} height={h} fill="#123A5A" />
                {Array.from({ length: Math.floor((h - 6) / 6) }, (_, r) => (
                  <g key={r}>
                    <rect x={X + 3} y={top + 4 + r * 6} width={w - 6} height={1.6} fill="#1D4C70" />
                    {/* a few warm lit windows for dusk; picked by a fixed pattern so the
                        three repeats of the segment don't look identical */}
                    {(i * 7 + r * 5 + off / 100) % 4 === 0 && (
                      <rect x={X + 3 + (((i + r) * 5 + off / 200) % Math.max(1, w - 10))} y={top + 4 + r * 6} width={4} height={1.6} fill={C.window} opacity={0.85} />
                    )}
                  </g>
                ))}
              </g>
            );
        }
      }),
    )}
  </svg>
);

/* Clouds that sail slowly across the whole sky on every screen size (2026-12-30;
   before, the only two clouds sat in the outer gutters, shown from 1500px up).
   `rest` is where each one sits when motion is reduced; `phase` staggers them. */
const CLOUDS = [
  { w: 46, bottom: 56, dur: 150, phase: 0.2, rest: '18%' },
  { w: 36, bottom: 48, dur: 115, phase: 0.62, rest: '56%' },
  { w: 52, bottom: 53, dur: 190, phase: 0.9, rest: '84%' },
];

/* ---------- scene ---------- */

const FooterAnimation = () => {
  const rootRef = useRef(null);

  // Pause every animation (all CSS) while the footer is off-screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (!('IntersectionObserver' in window)) {
      root.removeAttribute('data-paused');
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) root.removeAttribute('data-paused');
        else root.setAttribute('data-paused', '');
      },
      {
        // 100px vertical buffer so animation wakes up seamlessly right before entering
        rootMargin: '100px 0px 100px 0px',
        threshold: 0,
      }
    );

    io.observe(root);
    return () => {
      io.disconnect();
    };
  }, []);

  return (
    <div
      className="footer-animation-wrapper"
      ref={rootRef}
      aria-hidden="true"
      data-paused=""
    >
      {/* sky: clouds drift behind the hills (the sun was removed, asked for 2026-12-30) */}
      <div className="fa-sky">
        {CLOUDS.map((c, i) => (
          <div
            key={i}
            className="fa-drift fa-anim"
            style={{
              bottom: c.bottom,
              animationDuration: `${c.dur}s`,
              animationDelay: `${(-c.dur * c.phase).toFixed(1)}s`,
              ['--cw']: `${c.w}px`,
              ['--rest']: c.rest,
            }}
          >
            <Cloud w={c.w} />
          </div>
        ))}
      </div>

      <Mountains />
      <Skyline />

      {/* middle ground: turbines + crane in the open areas */}
      <div className="fa-anchors fa-z-mid">
        <div className="fa-slot fa-slot-gutter-l">
          <div className="fa-prop-row">
            <Turbine hub={58} dur={11} blink="-0.7s" />
            <Turbine hub={80} dur={8} blink="-1.9s" />
          </div>
        </div>
        <div className="fa-slot fa-slot-crane">
          <Crane />
        </div>
        <div className="fa-slot fa-slot-gutter-r">
          <div className="fa-prop-row">
            <Turbine hub={74} dur={9} blink="-1.3s" />
            <Turbine hub={50} dur={12} blink="-0.2s" />
          </div>
        </div>
      </div>

      <div className="fa-road" />

      {/* far lane: smaller vehicles heading left */}
      <Lane
        className="fa-lane-back"
        tile={1500}
        tiles={4}
        duration={52}
        reverse
        vehicles={[
          { x: 150, len: 112, wheels: [[18, 7], [32, 7], [99, 7]], render: () => <WaterTanker /> },
          { x: 820, len: 72, wheels: [[15, 6.5], [59, 6.5]], render: () => <UtilityPickup /> },
        ]}
      />

      <div className="fa-anchors fa-z-site">
        <div className="fa-slot fa-slot-excavator">
          <Excavator />
        </div>
      </div>

      {/* near lane: main convoy heading right */}
      <Lane
        className="fa-lane-front"
        tile={1600}
        tiles={3}
        duration={34}
        vehicles={[
          { x: 40, len: 100, wheels: [[18, 7], [32, 7], [87, 7]], render: () => <DumpTruck /> },
          { x: 360, len: 108, wheels: [[16, 7], [30, 7], [96, 7]], render: (uid) => <MixerTruck uid={uid} /> },
          { x: 690, len: 142, wheels: [[20, 7], [34, 7], [129, 7]], render: () => <MaterialLorry /> },
          { x: 1080, len: 196, wheels: [[12, 6], [25, 6], [38, 6], [134, 7], [149, 7], [185, 7]], render: () => <HeavyHauler /> },
        ]}
      />
    </div>
  );
};

export default FooterAnimation;
