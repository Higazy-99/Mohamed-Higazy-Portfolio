/* The six drawings of How I work. Each line draws itself once (data-line), then the drawing comes alive with its own motion (how-i-work.css). */
const boxes = [[21, 27, 54, 43], [82, 27, 96, 43], [21, 77, 50, 96], [78, 77, 48, 45], [78, 129, 48, 44], [133, 77, 45, 96]];
const blocks = [[28, 138], [76, 138], [124, 138], [52, 98], [100, 98], [76, 58]];
const line = (i: number) => ({ 'data-line': '', pathLength: 1, style: { '--i': i } as React.CSSProperties });
const turn = (n: number, i: number) => ({ 'data-line': '', pathLength: 1, style: { '--n': n, '--i': i } as React.CSSProperties });
/** How many lines each drawing has, so its life starts after the last one is drawn. */
export const drawingLines = [3, 4, 6, 4, 13, 3];

export default function PracticeDrawing({ index, className }: { index: number; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      {index === 0 && [74, 54, 32].map((r, i) => <circle key={r} className="hw-ring" {...turn(i, i)} cx="100" cy="100" r={r}/>)}
      {index === 1 && <g className="hw-turn">
        <path {...line(0)} d="M28 61 100 21 172 61 172 139 100 179 28 139Z"/>
        <path {...line(1)} d="M28 61 100 101 172 61M100 101V179"/>
        <g className="hw-float">
          <path {...line(2)} fill="#0b0c0d" d="M61 79 100 57 139 79 139 121 100 143 61 121Z"/>
          <path {...line(3)} d="M61 79 100 101 139 79M100 101V143"/>
        </g>
      </g>}
      {index === 2 && boxes.map(([x, y, width, height], i) => <rect key={i} className="hw-cell" {...turn(i, i)} x={x} y={y} width={width} height={height}/>)}
      {index === 3 && <g className="hw-float">
        <path {...line(0)} d="M23 58 63 35 85 74 157 32 177 67 177 112 63 178 23 104Z"/>
        <path {...line(1)} d="M23 58 63 133 177 67M63 133V178"/>
        <path {...line(2)} d="M23 104 63 81 85 120V74M63 81V35M157 32V77L177 112"/>
        <path className="hw-check" {...line(3)} strokeWidth="4" d="M23 58 63 133 177 67"/>
      </g>}
      {index === 4 && <>
        <path {...line(0)} d="M16 178H184"/>
        {blocks.map(([x, y], i) => <g key={i} className="hw-block" style={{ '--n': i } as React.CSSProperties}>
          <rect {...line(1 + i * 2)} x={x} y={y} width="48" height="38" rx="5"/>
          <path {...line(2 + i * 2)} d={`M${x + 14} ${y + 19}h20`}/>
        </g>)}
      </>}
      {index === 5 && <>
        <rect {...line(0)} x="16" y="38" width="168" height="124" rx="12"/>
        <path {...line(1)} d="M16 63H184M29 51h5m6 0h5m6 0h5"/>
        <path className="hw-check is-slow" {...line(2)} strokeWidth="3" d="m74 88-26 23 26 23m37-55-21 64m37-55 26 23-26 23"/>
      </>}
    </svg>
  );
}
