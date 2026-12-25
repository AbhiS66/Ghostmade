export function Ghost({className, smile = false}: {className?: string, smile?:boolean}) {
  return <svg className={className} viewBox="0 0 44 44" aria-hidden="true">
    <path fill="currentColor" d="M2.3 36.2V22.1C2.3 10.6 10 2.4 22 2.4s19.7 8.4 19.7 19.7v14.4c0 4-3.3 6-6.6 3.8l-3.8-2.6c-1.7-1.2-3.1-1.1-4.8.1l-2 1.6c-1.9 1.5-3.4 1.6-5.4.1l-2.5-1.9c-1.4-1.1-2.9-1.2-4.6-.1l-3.3 2.4c-3.7 2.7-6.4.1-6.4-3.7Z"/>
    <g className="ghost-eyes" fill="var(--eyes,var(--paper))">
      <rect x="15" y="14" width="5.5" height="11.6" rx="2.75"/>
      <rect x="27" y="14" width="5.5" height="11.6" rx="2.75"/>
      {smile && <path d="M20 28.4q3.6 4 7.2 0" fill="none" stroke="var(--eyes,var(--paper))" strokeWidth="1.8" strokeLinecap="round"/>}
    </g>
  </svg>;
}

export function Logo({href="#top"}:{href?:string}) {
  return <a className="logo" href={href} aria-label="Ghostmade home"><Ghost/>Ghostmade</a>
}

export function Spark({className}: {className?:string}) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 50 58" fill="currentColor">
    <path d="M24 1.2C24.5-.4 26.4 0 26.6 1.6c2.9 18.3 5.4 22.8 21.6 26.6 1.9.5 1.6 2.5 0 2.7C32.4 33.3 29.8 38.8 26.7 56c-.4 2.1-2.2 2.3-2.7.3C20 40 18 34 1.6 30.7c-1.7-.4-1.4-2.3 0-2.6C17.4 24.7 20.8 20.6 24 1.2Z"/>
  </svg>
}

export function Rays({className}: {className?:string}) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 55 52" fill="none" stroke="currentColor" strokeWidth="5.2" strokeLinecap="round">
    <path d="M10.7 25.3c6.5 2.4 16 9 20.8 12.9M31 6c1.9 5.9 5.7 13.1 9.1 19.6M50.5 2.8l-.4 15.5" />
  </svg>
}
