import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const native=read('mobile/src/components/common/PremiumButton.js');
for(const variant of ['primary','secondary','gold','danger','dangerOutline','success','warning'])assert.match(native,new RegExp(variant+':'));
assert.match(native,/disabled=\{off\} onPress=\{off\?undefined:onPress\}/);
assert.match(native,/accessibilityState=\{\{disabled:off,busy:!!loading\}\}/);
assert.match(native,/<Text[^>]*>\{title\}<\/Text>/);
for(const name of ['ManualConsentScreen','ManualContinueScreen']){
 const screen=read(`mobile/src/screens/profile/manual/${name}.js`);
 assert.match(screen,/import Button from .*PremiumButton/);
 assert.match(screen,/tone="secondary"/);
}
for(const name of ['TruckUI','OwnerDashboard','OwnerBooking','CustomerDashboard','TruckFlow'])assert.match(read(`mobile/src/screens/trucks/${name}.js`),/import PremiumButton/);
const root=new URL('../mobile/src/',import.meta.url);
for(const path of readdirSync(root,{recursive:true}).filter(x=>/\.js$/.test(x))){const s=read('mobile/src/'+path);assert.doesNotMatch(s,/import\s*\{[^}]*\bButton\b[^}]*\}\s*from\s*['"]react-native['"]/);}
assert.match(read('web/src/pages/profile/manual/ManualConsentPage.jsx'),/th-action th-secondary w-full[^>]*disabled=\{busy\}/);
assert.match(read('web/src/index.css'),/\.th-secondary\{/);
assert.match(read('web/src/index.css'),/button:focus-visible/);
console.log('PASS: shared button variants, disabled/loading guard, text wrapper, manual screens, truck actions, no native default Button imports, web secondary and focus styles (static).');
