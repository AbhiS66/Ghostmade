// A screen-printed local train. Repeat the windows and sleepers, not the whole scene.
export function Local() {
  return <svg className="local-print" viewBox="0 0 640 570" aria-hidden="true" fill="none">
    <defs>
      <pattern id="windows" width="13" height="15" patternUnits="userSpaceOnUse">
        <rect width="6" height="9" fill="#ffdaa1" />
      </pattern>
      <pattern id="track" width="22" height="10" patternUnits="userSpaceOnUse"><path d="M0 0h15l-5 9H-5" fill="#222259"/></pattern>
      <clipPath id="porthole"><circle cx="320" cy="274" r="266"/></clipPath>
    </defs>
    <g clipPath="url(#porthole)">
      <circle cx="320" cy="274" r="266" fill="#fc6035"/>
      <circle cx="382" cy="150" r="82" fill="#ffe699"/>
      <path d="M0 328h640v290H0z" fill="#91e2da"/>
      {Array.from({length:20},(_,i)=>{
        const h = 52+(i*79)%148;
        return <g key={i} transform={`translate(${i*33},${328-h})`}>
          <path d={`M0 0h35v${h}H0z`} fill={i%3===0?"#ae423e":"#db4d35"}/>
          <path d={`M5 8h23v${h-10}H5z`} fill="url(#windows)" opacity=".57"/>
          <path d="M4 0v-8h18v8" fill="#ae423e"/>
        </g>;
      })}
      <g stroke="#202054" strokeWidth="3">
        <path d="M-12 316Q85 314 149 195Q193 284 295 310Q399 298 461 168Q510 287 636 304M0 319H640" />
        {[149,461].map((x,i)=><g key={x} transform={`translate(${x} 0)`}>
          <path d={`M-19 355L-4 ${i?131:156}H4L19 355M-10 239H10`} strokeWidth="6" />
          {[-112,-87,-63,-40,-22,22,40,63,87,112].map(dx=><path key={dx} d={`M0 ${i?169:195}L${dx} 318`} strokeWidth="1.6"/>)}
        </g>)}
        <path d="M0 333H640" strokeWidth="10"/>
      </g>
      <path d="M0 362h152m99 0h90m149 20h190m-499 10h146m39 0h80M0 413h193m47 6h160m24 16h72m-285 24h86m39 21h128" stroke="#fff2c6" strokeWidth="5"/>
      <path d="M260 98q8-7 17 2q-1-13 13-17m-80 65q10-7 17 1q1-11 11-11m252-28q8-8 14 0q2-10 12-10" stroke="#222259" strokeWidth="4" strokeLinecap="round"/>
    </g>
    <g transform="rotate(-7 320 390)">
      <path d="M25 468h578" stroke="#222259" strokeWidth="7"/>
      <path fill="url(#track)" d="M40 472h550v10H40z"/>
      <path d="M70 488h485" stroke="#222259" strokeWidth="4"/>
      <g className="local-car" stroke="#222259" strokeWidth="5" strokeLinejoin="round">
        <path d="M36 311q0-27 30-27h416v158H36Z" fill="#fff1cd"/>
        <path d="M36 368h438v65H36Z" fill="#963b78"/>
        <path d="M36 387h442" stroke="#f9ab69" strokeWidth="10"/>
        <path d="M137 282l50-43-47-17h87" strokeWidth="6"/>
        <path d="M36 302H470"/>
        {[55,246].map(x=><g key={x} transform={`translate(${x} 0)`}>
          {[0,56].map(i=><g key={i}>
            <rect x={i} y="316" width="43" height="38" rx="6" fill="#387489"/>
            <path d={`M${i+7} 347l22-24`} stroke="#91e2da" strokeWidth="6"/>
          </g>)}
          <path d="M118 302h50v127h-50z" fill="#222259"/>
          <path d="M129 305v115m29-115v115" stroke="#ffbd47" strokeWidth="4"/>
        </g>)}
        {[89,166,288,371,457,534].map(x=><circle key={x} cx={x} cy="446" r="16" fill="#222259"/>)}
        <path d="M425 428V304q0-40 38-40h68q35 0 37 42l8 122-13 18H441Z" fill="#ffbf38"/>
        <path d="M438 309h117l4 65H436Z" fill="#24465d"/>
        <path d="M496 309v65M460 290h72" strokeWidth="9"/>
        <path d="M449 355l28-34m35 36 28-34" stroke="#8acec9" strokeWidth="8" />
        <path d="M426 414h147v22H426z" fill="#963b78"/>
        {[448,551].map(x=><circle key={x} cx={x} cy="396" r="10" fill="#fff9db"/>)}
        <path d="M481 394h35m-35 8h35M438 444h120" strokeWidth="6"/>
      </g>
    </g>
  </svg>;
}
