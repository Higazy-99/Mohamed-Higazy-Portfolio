import './studio-motion.css';

export function PracticeShape({index}: {index:number}) {
  return <svg key={index} className="practice-shape" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
    {index === 4 && <g>
      <path d="M16 178H184"/>
      {[[28,138],[76,138],[124,138],[52,98],[100,98],[76,58]].map(([x,y],i) =>
        <g className="build-piece" key={i} style={{animationDelay:i*.32+'s'}}>
          <rect x={x} y={y} width="48" height="38" rx="5"/>
          <path d={`M${x+14} ${y+19}h20`}/>
        </g>)}
    </g>}
    {index === 5 && <g>
      <rect x="16" y="38" width="168" height="124" rx="12"/>
      <path d="M16 63H184M29 51h5m6 0h5m6 0h5"/>
      <path className="code-path" pathLength="1" strokeWidth="3" d="m74 88-26 23 26 23m37-55-21 64m37-55 26 23-26 23"/>
    </g>}
    {index === 0 && [74,54,32].map((r,i) => <circle className="pulse-ring" key={r} cx="100" cy="100" r={r} style={{animationDelay:i*-.6+'s'}}/>)}
    {index === 1 && <g className="box-turn">
      <path d="M28 61 100 21 172 61 172 139 100 179 28 139Z M28 61 100 101 172 61 M100 101V179"/>
      <g className="inner-box"><path fill="#0b0c0d" d="M61 79 100 57 139 79 139 121 100 143 61 121Z M61 79 100 101 139 79 M100 101V143"/></g>
    </g>}
    {index === 2 && [[21,27,54,43],[82,27,96,43],[21,77,50,96],[78,77,48,45],[78,129,48,44],[133,77,45,96]].map(([x,y,width,height],i)=>
      <rect className="flow-cell" key={i} x={x} y={y} width={width} height={height} style={{animationDelay:i*-.47+'s'}}/>)}
    {index === 3 && <g className="fold-mark">
      <path d="M23 58 63 35 85 74 157 32 177 67 177 112 63 178 23 104Z M23 58 63 133 177 67 M63 133V178 M23 104 63 81 85 120V74 M63 81V35 M157 32V77L177 112"/>
      <path className="check-line" pathLength="1" d="M23 58 63 133 177 67" strokeWidth="4"/>
    </g>}
  </svg>;
}
