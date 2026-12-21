import { useLang } from './i18n';

export function Lettering({text}: {text:string}) {
  /* Arabic letters join, so splitting a word into one box per letter would break it into isolated forms.
     In Arabic each word moves as one piece; in English each letter does. */
  const byWord = useLang() === 'ar';
  return <span className="lettering" aria-label={text} role="img">{text.split(' ').map((word,i) =>
    <span key={i} aria-hidden="true">{i>0 && ' '}<span className="letter-word">{byWord
      ? <span style={{animationRange:`entry ${(i*11)%30}% cover ${24+(i*5)%12}%`}}>{word}</span>
      : [...word].map((c,j)=>
      <span key={j} style={{animationRange:`entry ${(j*17+i*13)%40}% cover ${21+(j*3+i*2)%13}%`}}>{c}</span>)}</span></span>)}</span>;
}
