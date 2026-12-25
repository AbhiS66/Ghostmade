import {useId} from "react";

// Each outline bites a little deeper into both the solder mask and the chips.
const edges=[
  "H145",
  "H78q2 9 9 7 6 9 14-1 6 1 7-6H145",
  "H65q-1 10 8 11 0 10 13 8 6 7 14 0 11 5 12-5 11-1 11-14H145",
  "H51q-1 11 9 13 2 11 16 8 6 7 15 3 9 5 15-2 13 4 16-7 12-2 11-15H145"
];

function Ram({bites}:{bites:number}){
  const mask=useId();
  const outline="M34 112"+edges[bites]+"q4 0 4 4v9l-3 2v5l3 2v10q0 3-3 3H98v-4h-6v4H34q-4 0-4-4v-9l3-2v-5l-3-2v-9q0-4 4-4Z";
  return <g>
    <defs><clipPath id={mask}><path d={outline}/></clipPath></defs>
    <g clipPath={"url(#"+mask+")"} stroke="none">
      <rect x="27" y="109" width="125" height="42" fill="#23966e"/>
      <path d="M28 115h122M39 135v-9m102 9v-9M38 140h104" stroke="#7ae69b" strokeWidth="2.7"/>
      <path d="M29 141h120" stroke="#165244" strokeWidth="11"/>
      {Array.from({length:21},(_,i)=><rect key={i} x={37+i*5.1} y="138" width="3.6" height="8.6" rx=".8" fill="#ffcd58"/>)}
      {[43,67,91,115].map(x=><g key={x}>
        <rect x={x} y="118" width="19" height="17" rx="2.8" fill="#25202a"/>
        <path d={"M"+(x+3)+" 121h12"} stroke="#625764" strokeWidth="2"/>
      </g>)}
    </g>
    <path d={outline} fill="none" strokeWidth="3.8"/>
  </g>
}

function Ear({flip}:{flip?:boolean}){
  return <g transform={flip?"translate(180 0) scale(-1 1)":undefined}>
    <g transform="rotate(6 24 87)">
      <rect x="14" y="63" width="28" height="47" rx="13" fill="#dc410e"/>
      <rect x="7" y="66" width="26" height="41" rx="13" fill="#ff722e" />
      <path d="M12 85v-6q1-6 7-7" stroke="#ffbe85" strokeWidth="3.6" fill="none"/>
      <path d="M16 101q5 3 10-1" stroke="#e8440e" strokeWidth="3.6" fill="none"/>
    </g>
  </g>
}

function Paw({flip}:{flip?:boolean}){
  return <g transform={flip?"translate(180 0) scale(-1 1)":undefined}>
    <g className={flip?"byte-wave":undefined}>
    <path d="M48 146c-5 8-23 6-28-4-6-12 2-25 11-26 9-2 9 7 13 11s10 10 4 19Z" fill="#fffef9" strokeWidth="4.3"/>
    <path d="M23 132q4 14 22 11c-4 8-23 4-22-11" fill="#d5d2e5" stroke="none"/>
    </g>
  </g>
}

export function ByteDrawing({bites}:{bites:number}){
  return <svg className="byte-drawing" viewBox="0 0 180 159" aria-hidden="true" fill="none"
    stroke="#271f28" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4.6">
    <g className="byte-body">
      <path d="M27 169c9-21 5-46 21-75h82c15 15 16 39 25 75" fill="#e2deeb"/>
      <path d="M40 162c12-15 23-18 34-20h53l12 20" fill="#fffefa" stroke="none"/>
      <g className="byte-head">
        <path d="M24 80C18-9 162-14 156 83" strokeWidth="18"/>
        <path d="M24 80C18-9 162-14 156 83" strokeWidth="9.3" stroke="#ff692a"/>
        <path d="M42 32q15-17 44-19" stroke="#ffb977" strokeWidth="3.1"/>
        <path d="M31 83c-1-37 25-60 58-60 36 0 60 24 60 59 0 6 1 13 5 19 9 15-1 26-15 25-25 3-70 12-102 0-15-3-17-8-10-25 3-5 4-12 4-18Z" fill="#fffef8"/>
        <path d="M97 26q50 13 43 63 0 28-39 33l34-2q24 1 14-20c-4-10-2-20-5-31q-7-36-47-43" fill="#e1deec" stroke="none"/>
        <path d="M45 60q8-20 29-25" stroke="#efece7" strokeWidth="4"/>
        <g className="byte-blush" stroke="none" fill="#ffada0">
          <ellipse cx="48" cy="98" rx="11" ry="5.2"/><ellipse cx="129" cy="98" rx="11" ry="5.2"/>
        </g>
        <g className="byte-gaze">
          {[61,116].map(x=><g key={x} className="byte-eye" stroke="none">
            <ellipse cx={x} cy="81" rx="7.1" ry="13.2" fill="#261f27"/>
            <ellipse cx={x-2.2} cy="75.4" rx="2.12" ry="2.9" fill="#fffefa"/>
          </g>)}
          <path className="byte-squint" d="m54 77 11 6-11 6m68-12-11 6 11 6" strokeWidth="5.4"/>
        </g>
        <path className="byte-smile" d="M80 95q8 13 17 0"/>
        <g className="byte-yum"><ellipse cx="89" cy="101" rx="11" ry="9.5" fill="#35212f" strokeWidth="3"/><path d="M83 105q6-6 12 0" stroke="#fa9288" strokeWidth="4"/></g>
        <path className="byte-cheeks" d="M81 97q3 5 8 0 4 5 8 0" strokeWidth="3.8"/>
        <g className="byte-farewell">
          <path d="M51 77q10 7 21-3m34 0q11 10 21 3M81 101q8-9 16 0" strokeWidth="5.6"/>
          <path d="M54 80q2 9 8 15a7 7 0 1 1-13 0Z" fill="#7cd8ff" strokeWidth="2.6"/>
          <path d="m54 95-1 3" stroke="#fff" strokeWidth="2.7"/>
        </g>
        <Ear/><Ear flip/>
      </g>
      <g className="byte-snack">
        <Ram bites={bites}/>
        <Paw/><Paw flip/>
      </g>
    </g>
    <g className="byte-crumbs" strokeWidth="2">
      <path className="crumb-left" fill="#35ac7d" d="m83 105 6-4 2 6-6 3Z"/>
      <path className="crumb-right" fill="#ffc447" d="m90 102 6-2 1 7-6 2Z"/>
      <path className="crumb-jump" fill="#26b588" d="m86 102 5 2-4 5Z"/>
    </g>
    <g className="byte-stars" strokeWidth="2.7" fill="#ffcf3b">
      <path d="M24 15q1 11 11 13-10 1-11 13-2-12-12-13 10-2 12-13Z"/>
      <path d="M157 24q2 9 10 10-8 1-10 10-1-8-9-10 8-2 9-10Z"/>
    </g>
  </svg>
}
