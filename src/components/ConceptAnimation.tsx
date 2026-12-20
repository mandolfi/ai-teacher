"use client";

import type { AnimKind } from "../data/types";

/**
 * Reusable, parameterised SVG animation families.
 * Every lesson picks a family (`anim`) plus its own icon and colour,
 * so all 100 lessons have a sensible, replayable animation.
 * Replay = remount via `key` from the parent, restarting CSS animations.
 */
export default function ConceptAnimation({
  anim, color, icon,
}: { anim: AnimKind; color: string; icon: string }) {
  return (
    <svg viewBox="0 0 340 190" className="concept-svg" role="img" aria-hidden="true">
      {scene(anim, color, icon)}
    </svg>
  );
}

function centerIcon(icon: string, x = 170, y = 108, size = 40) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} className="anim-pop">{icon}</text>;
}

function network(c: string, cols: number[]) {
  const xs = cols.map((_, i) => 55 + i * (230 / (cols.length - 1)));
  const ys = cols.map((n) => Array.from({ length: n }, (_, j) => 95 + (j - (n - 1) / 2) * 40));
  return (
    <g>
      {cols.slice(0, -1).map((_, i) =>
        ys[i].map((y1, a) =>
          ys[i + 1].map((y2, b) => (
            <line key={`${i}-${a}-${b}`} x1={xs[i]} y1={y1} x2={xs[i + 1]} y2={y2} stroke={c} strokeWidth="1.6" opacity="0.45" strokeDasharray="5 6" className="anim-dash" />
          )),
        ),
      )}
      {cols.map((_, i) =>
        ys[i].map((y, j) => (
          <circle key={`${i}-${j}`} cx={xs[i]} cy={y} r="13" fill={c} className="anim-pulse" style={{ animationDelay: `${(i + j) * 0.18}s` }} />
        )),
      )}
    </g>
  );
}

function scene(anim: AnimKind, c: string, icon: string) {
  switch (anim) {
    case "network": return network(c, [3, 4, 3]);
    case "layers": return network(c, [3, 4, 4, 4, 2]);
    case "data":
      return (
        <g>
          {[[60,60,26,"#e17055"],[120,45,18,"#0984e3"],[180,65,30,"#00b894"],[240,48,16,"#fdcb6e"],[90,125,20,"#6c5ce7"],[160,130,26,"#d63031"],[230,122,22,"#00cec9"],[290,95,18,"#e84393"]].map(([x,y,r,fill],i)=>(
            <circle key={i} cx={x as number} cy={y as number} r={r as number} fill={fill as string} opacity="0.85" className="anim-float" style={{animationDelay:`${i*0.25}s`}} />
          ))}
          {centerIcon(icon, 170, 108, 34)}
        </g>
      );
    case "chart":
      return (
        <g>
          <path d="M45 160 H310 M45 160 V30" stroke="#b2bec3" strokeWidth="3" />
          <path d="M55 145 C120 140 150 80 300 42" fill="none" stroke={c} strokeWidth="5" strokeDasharray="10 8" className="anim-dash" />
          {[[80,138],[140,105],[205,72],[270,50]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r="8" fill={c} className="anim-pulse" style={{animationDelay:`${i*0.3}s`}} />
          ))}
          {centerIcon(icon, 285, 130, 36)}
        </g>
      );
    case "tree":
      return (
        <g stroke={c} strokeWidth="4" fill="none">
          <path d="M170 38 L95 88 M170 38 L245 88 M95 88 L55 140 M95 88 L135 140 M245 88 L210 140 M245 88 L285 140" strokeDasharray="10 8" className="anim-dash" />
          <circle cx="170" cy="34" r="17" fill={c} stroke="none" className="anim-pulse" />
          <circle cx="95" cy="88" r="14" fill="#fff" />
          <circle cx="245" cy="88" r="14" fill="#fff" />
          {[55,135,210,285].map((x,i)=>(
            <rect key={x} x={x-20} y="140" width="40" height="32" rx="9" fill="#55efc4" stroke="none" className="anim-pop" style={{animationDelay:`${i*0.25}s`}} />
          ))}
          {centerIcon(icon, 170, 46, 20)}
        </g>
      );
    case "neighbors":
      return (
        <g>
          <circle cx="170" cy="95" r="58" fill={c} opacity="0.12" className="anim-pulse" />
          <circle cx="170" cy="95" r="58" fill="none" stroke={c} strokeWidth="3" strokeDasharray="8 8" className="anim-dash" />
          {[[128,70],[205,66],[182,128],[96,140],[262,130],[70,52]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r="11" fill={i%2? "#ff7675": c} className="anim-float" style={{animationDelay:`${i*0.2}s`}} />
          ))}
          {centerIcon(icon, 170, 108, 34)}
        </g>
      );
    case "cluster":
      return (
        <g>
          {[[90,70,c],[250,60,"#e17055"],[170,135,"#00b894"]].map(([cx,cy,fill],g)=>(
            <g key={g}>
              <circle cx={cx as number} cy={cy as number} r="42" fill={fill as string} opacity="0.14" className="anim-pulse" style={{animationDelay:`${g*0.4}s`}} />
              {[[0,0],[-22,-14],[20,-18],[-16,18],[24,14]].map(([dx,dy],i)=>(
                <circle key={i} cx={(cx as number)+dx} cy={(cy as number)+dy} r="8" fill={fill as string} className="anim-float" style={{animationDelay:`${(g+i)*0.2}s`}} />
              ))}
            </g>
          ))}
          {centerIcon(icon, 170, 52, 30)}
        </g>
      );
    case "sequence":
      return (
        <g>
          {[0,1,2,3,4,5].map((i)=>(
            <g key={i} className="anim-pop" style={{animationDelay:`${i*0.4}s`}}>
              <rect x={14+i*54} y="72" width="48" height="38" rx="10" fill={i===5? "#ffd166": c} opacity={i===5?1:0.55+i*0.08} />
              <text x={38+i*54} y="99" textAnchor="middle" fontSize="17">{i===5? "…": "▸"}</text>
            </g>
          ))}
          <path d="M40 142 Q170 180 300 142" fill="none" stroke={c} strokeWidth="4" strokeDasharray="8 8" className="anim-dash" />
          {centerIcon(icon, 170, 48, 32)}
        </g>
      );
    case "attention":
      return (
        <g>
          {[0,1,2,3,4].map((i)=>(
            <rect key={i} x={16+i*64} y="118" width="58" height="36" rx="10" fill={i===0||i===3? c: "#b2bec3"} />
          ))}
          <path d="M45 118 Q130 28 237 118" fill="none" stroke={c} strokeWidth="5" strokeDasharray="9 7" className="anim-dash" />
          <path d="M237 118 Q268 60 301 118" fill="none" stroke="#fd79a8" strokeWidth="4" strokeDasharray="9 7" className="anim-dash" />
          <path d="M109 118 Q170 66 237 118" fill="none" stroke="#fdcb6e" strokeWidth="3" strokeDasharray="9 7" className="anim-dash" />
          {centerIcon(icon, 140, 54, 30)}
        </g>
      );
    case "loop":
      return (
        <g>
          <circle cx="170" cy="95" r="56" fill="none" stroke={c} strokeWidth="6" strokeDasharray="16 11" className="anim-dash" />
          {[0,1,2,3].map((i)=>{
            const a = (i*Math.PI)/2 - Math.PI/2;
            return <circle key={i} cx={170+56*Math.cos(a)} cy={95+56*Math.sin(a)} r="13" fill={c} className="anim-pulse" style={{animationDelay:`${i*0.35}s`}} />;
          })}
          {centerIcon(icon, 170, 110, 38)}
        </g>
      );
    case "shield":
      return (
        <g>
          <path d="M170 24 L238 50 V98 C238 140 208 162 170 176 C132 162 102 140 102 98 V50 Z" fill={c} opacity="0.9" className="anim-pulse" />
          <path d="M140 98 L162 120 L204 74" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          {centerIcon(icon, 282, 70, 36)}
          <text x="52" y="150" fontSize="30" className="anim-float">⚠️</text>
        </g>
      );
    case "search":
      return (
        <g>
          {[0,1,2].map((i)=>(
            <rect key={i} x={52} y={36+i*46} width="200" height="32" rx="9" fill="#dfe6e9" className="anim-slide" style={{animationDelay:`${i*0.3}s`}} />
          ))}
          <rect x="52" y="82" width="200" height="32" rx="9" fill={c} opacity="0.35" />
          <circle cx="262" cy="118" r="30" fill="none" stroke={c} strokeWidth="7" className="anim-float" />
          <path d="M284 140 L312 168" stroke={c} strokeWidth="9" strokeLinecap="round" />
          {centerIcon(icon, 90, 58, 26)}
        </g>
      );
    case "image":
      return (
        <g>
          <rect x="70" y="25" width="200" height="140" rx="14" fill="#dfe6e9" />
          <circle cx="226" cy="66" r="16" fill="#fdcb6e" className="anim-pulse" />
          <path d="M70 165 L150 92 L205 132 L238 104 L270 165 Z" fill="#55efc4" />
          <rect x="70" y="25" width="62" height="62" rx="8" fill="none" stroke={c} strokeWidth="5" className="anim-scan" />
          {centerIcon(icon, 112, 62, 28)}
        </g>
      );
    case "text":
      return (
        <g>
          {[0,1,2,3].map((i)=>(
            <rect key={i} x="56" y={38+i*34} width={228-(i%2)*70} height="19" rx="9" fill={i===1? c: "#b2bec3"} opacity={i===1?0.85:0.6} className="anim-grow" style={{animationDelay:`${i*0.35}s`}} />
          ))}
          {centerIcon(icon, 296, 62, 34)}
        </g>
      );
    case "split":
      return (
        <g>
          {[[30,196,c,"train"],["232",42,"#fdcb6e","val"],["280",42,"#ff7675","test"]].map(([x,w,fill,label],i)=>(
            <g key={i}>
              <rect x={Number(x)} y="66" width={Number(w)} height="62" rx="12" fill={fill as string} opacity="0.88" className="anim-pop" style={{animationDelay:`${i*0.4}s`}} />
              <text x={Number(x)+Number(w)/2} y="103" textAnchor="middle" fontSize="15" fill="#fff">{label}</text>
            </g>
          ))}
          {centerIcon(icon, 170, 52, 30)}
        </g>
      );
    case "target":
      return (
        <g>
          {[58,42,26].map((r,i)=>(
            <circle key={r} cx="150" cy="95" r={r} fill={i%2? "#fff": c} opacity={i===2?1:0.75} className="anim-pulse" style={{animationDelay:`${i*0.3}s`}} />
          ))}
          <path d="M150 95 L262 34" stroke="#2d3436" strokeWidth="5" strokeLinecap="round" />
          <text x="268" y="40" fontSize="28">🏹</text>
          {centerIcon(icon, 150, 106, 26)}
        </g>
      );
    case "agent":
      return (
        <g>
          <circle cx="170" cy="95" r="40" fill={c} className="anim-pulse" />
          {centerIcon(icon, 170, 110, 38)}
          {[[62,48,"🔍"],[278,48,"🗓️"],[62,148,"📚"],[278,148,"✉️"]].map(([x,y,e],i)=>(
            <g key={i}>
              <line x1="170" y1="95" x2={x as number} y2={y as number} stroke={c} strokeWidth="3" strokeDasharray="7 7" className="anim-dash" />
              <circle cx={x as number} cy={y as number} r="24" fill="#fff" stroke={c} strokeWidth="3" className="anim-float" style={{animationDelay:`${i*0.3}s`}} />
              <text x={x as number} y={(y as number)+8} textAnchor="middle" fontSize="21">{e}</text>
            </g>
          ))}
        </g>
      );
    case "database":
      return (
        <g>
          {[0,1,2].map((i)=>(
            <g key={i} className="anim-pop" style={{animationDelay:`${i*0.35}s`}}>
              <ellipse cx="170" cy={52+i*42} rx="86" ry="21" fill={c} opacity={0.55+i*0.2} />
              <rect x="84" y={52+i*42} width="172" height="20" fill={c} opacity={0.55+i*0.2} />
            </g>
          ))}
          {centerIcon(icon, 170, 104, 34)}
        </g>
      );
    case "balance":
      return (
        <g stroke={c} strokeWidth="5" strokeLinecap="round">
          <path d="M170 36 V150 M96 160 H244" />
          <g className="anim-sway">
            <path d="M70 62 H270" />
            <path d="M70 62 L44 108 M70 62 L96 108" strokeWidth="3" />
            <path d="M270 62 L244 108 M270 62 L296 108" strokeWidth="3" />
            <path d="M36 108 Q70 132 104 108 Z" fill={c} stroke="none" />
            <path d="M236 108 Q270 132 304 108 Z" fill="#fdcb6e" stroke="none" />
          </g>
          <circle cx="170" cy="36" r="11" fill={c} stroke="none" className="anim-pulse" />
          {centerIcon(icon, 170, 96, 30)}
        </g>
      );
    case "generative":
      return (
        <g>
          <rect x="22" y="66" width="104" height="52" rx="14" fill="#fff" stroke={c} strokeWidth="3" />
          <text x="74" y="99" textAnchor="middle" fontSize="16" fill="#333">prompt ✍️</text>
          <path d="M134 92 H182" stroke={c} strokeWidth="4" strokeDasharray="8 8" className="anim-dash" />
          <g className="anim-pop">
            <rect x="192" y="34" width="118" height="118" rx="14" fill="#ffeaa7" stroke={c} strokeWidth="3" />
            <circle cx="226" cy="66" r="15" fill="#fdcb6e" className="anim-pulse" />
            <path d="M192 152 L244 96 L278 128 L296 108 L310 152 Z" fill="#55efc4" />
          </g>
          {centerIcon(icon, 296, 58, 26)}
        </g>
      );
    default:
      return (
        <g>
          <circle cx="170" cy="95" r="44" fill={c} className="anim-pulse" />
          {centerIcon(icon)}
        </g>
      );
  }
}
