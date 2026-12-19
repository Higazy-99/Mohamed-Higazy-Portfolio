import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export function Signal() {
  const [on, setOn] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => () => { void audio.current?.close(); }, []);
  useEffect(() => {
    if (!on) return;
    const ctx = audio.current!;
    let last = -1;
    const play = (pitch: number) => {
      const now = ctx.currentTime;
      if (document.hidden || now - last < .18) return;
      last = now;
      [1,1.5,2].forEach((ratio,i) => {
        const osc = ctx.createOscillator();
        const volume = ctx.createGain();
        const t = now + i*.055;
        osc.frequency.setValueAtTime(pitch*ratio*.96,t);
        osc.frequency.exponentialRampToValueAtTime(pitch*ratio,t+.075);
        volume.gain.setValueAtTime(0,t);
        volume.gain.linearRampToValueAtTime(.042/(i+1),t+.018);
        volume.gain.exponentialRampToValueAtTime(.0001,t+.56);
        osc.connect(volume).connect(ctx.destination);
        osc.start(t);
        osc.stop(t+.58);
      });
    };
    const click = (event: MouseEvent) => {
      const el = (event.target as Element).closest('button,a,summary');
      if (el && !el.matches('.signal')) play(el.matches('a') ? 440 : 329.63);
    };
    const step = () => play(261.63);
    play(392);
    document.addEventListener('click',click,true);
    window.addEventListener('portfolio-step',step);
    return () => {
      document.removeEventListener('click',click,true);
      window.removeEventListener('portfolio-step',step);
    };
  },[on]);
  return <button type="button" className="signal" aria-label="Sound effects" aria-pressed={on}
    title={on ? 'Mute sounds' : 'Enable sounds'} onClick={() => {
      if (!window.AudioContext) return;
      if (on) { void audio.current?.close(); audio.current = null; setOn(false); return; }
      audio.current = new AudioContext();
      void audio.current.resume();
      setOn(true);
    }}>{on ? <Volume2 size={17}/> : <VolumeX size={17}/>}<span>Sound {on ? 'on' : 'off'}</span></button>;
}

export function Lettering({text}: {text:string}) {
  return <span className="lettering" aria-label={text} role="img">{text.split(' ').map((word,i) =>
    <span key={i} aria-hidden="true">{i>0 && ' '}<span className="letter-word">{[...word].map((c,j)=>
      <span key={j} style={{animationRange:`entry ${(j*17+i*13)%40}% cover ${21+(j*3+i*2)%13}%`}}>{c}</span>)}</span></span>)}</span>;
}
