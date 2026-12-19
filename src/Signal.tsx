export function Lettering({text}: {text:string}) {
  return <span className="lettering" aria-label={text} role="img">{text.split(' ').map((word,i) =>
    <span key={i} aria-hidden="true">{i>0 && ' '}<span className="letter-word">{[...word].map((c,j)=>
      <span key={j} style={{animationRange:`entry ${(j*17+i*13)%40}% cover ${21+(j*3+i*2)%13}%`}}>{c}</span>)}</span></span>)}</span>;
}
