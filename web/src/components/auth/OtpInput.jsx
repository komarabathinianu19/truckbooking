import { useRef } from 'react';
export default function OtpInput({ length=6, value, onChange, disabled }){
  const refs = useRef([]);
  const focus = i => refs.current[Math.max(0,Math.min(i,length-1))]?.focus();
  const onInput = (i,e) => { const d=e.target.value.replace(/\D/g,'');
    if(!d){ onChange(value.slice(0,i)+value.slice(i+1)); return; }
    const v=(value.slice(0,i)+d).slice(0,length); onChange(v); focus(v.length); };
  const onKey = (i,e) => { if(e.key==='Backspace'&&!value[i]&&i>0) focus(i-1); };
  const onPaste = e => { e.preventDefault(); const v=e.clipboardData.getData('text').replace(/\D/g,'').slice(0,length); onChange(v); focus(v.length); };
  return <div className="flex justify-between gap-2" onPaste={onPaste}>{Array.from({length},(_,i)=>
    <input key={i} ref={el=>refs.current[i]=el} inputMode="numeric" autoComplete={i===0?'one-time-code':'off'} maxLength={6} disabled={disabled} aria-label={'Digit '+(i+1)}
      value={value[i]||''} onChange={e=>onInput(i,e)} onKeyDown={e=>onKey(i,e)} onFocus={e=>e.target.select()}
      className="h-14 w-full min-w-0 rounded-xl border border-line bg-white text-center text-xl font-bold text-ink outline-none focus:border-teal focus:ring-2 focus:ring-teal/30"/>)}</div>;
}
