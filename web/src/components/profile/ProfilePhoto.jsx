import { User } from 'lucide-react';
// Renders the photograph supplied by the (simulated) provider: an image URI or a generated mock avatar.
export default function ProfilePhoto({ photo, size=64, label }){
  const box = { width:size, height:size };
  if(photo && photo.uri) return <img src={photo.uri} alt={label||''} style={box} className="rounded-full border border-line object-cover"/>;
  if(photo && photo.initials) return <div role="img" aria-label={label||photo.initials} style={{ ...box, background:photo.bgColor||'#1266B1', fontSize:size*0.36 }} className="flex shrink-0 items-center justify-center rounded-full font-bold text-white">{photo.initials}</div>;
  return <div style={box} className="flex shrink-0 items-center justify-center rounded-full bg-navy text-white"><User size={size*0.5}/></div>;
}
