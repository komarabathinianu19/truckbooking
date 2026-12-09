import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const [app,path] of [['web','pages/LoginPage.jsx'],['mobile','screens/LoginScreen.js']]){
 const source=read(`${app}/src/${path}`);
 assert.match(source,/\[accepted,setAccepted\]=useState\(false\)/);
 assert.match(source,/if\(!accepted\)\{setError\(t\('termsRequired'\)\); return;\}/);
 assert.ok(source.indexOf('if(!accepted)')<source.indexOf('await sendOtp(mobile)'));
 assert.ok(source.indexOf("t('terms')")<source.lastIndexOf("t('sendOtp')"));
 if(app==='web'){
  assert.match(source,/type="checkbox" checked=\{accepted\}/);
  assert.match(source,/disabled=\{busy\|\|!accepted\}/);
  assert.match(source,/setAccepted\(e.target.checked\)/);
 }else{
  assert.match(source,/accessibilityRole="checkbox"/);
  assert.match(source,/checked:accepted/);
  assert.match(source,/disabled=\{!accepted\}/);
  assert.match(source,/setAccepted\(value=>!value\)/);
  assert.match(read('mobile/src/components/common/PrimaryButton.js'),/<PremiumButton \{\.\.\.props\}\/>/);
  assert.match(read('mobile/src/components/common/PremiumButton.js'),/disabled=\{off\} onPress=\{off\?undefined:onPress\}/);
 }
 for(const lang of ['en','te','hi']){
  const tr=(await import(`../${app}/src/translations/${lang}.js`)).default;
  for(const key of ['terms','termsRequired']) assert.ok(typeof tr[key]==='string'&&tr[key].length>0);
 }
}
console.log('PASS: consent starts unchecked, precedes OTP, guards submission, disables button and has all three translations on both apps.');
