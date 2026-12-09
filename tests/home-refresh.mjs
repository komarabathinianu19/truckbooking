import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const web=read('web/src/pages/HomePage.jsx'),mobile=read('mobile/src/screens/HomeScreen.js');
for(const s of [web,mobile])assert.doesNotMatch(s,/VerificationBadge|profileStatus|profileDesc/);
assert.match(web,/to="\/profile" className="hive-icon-button hive-account"/);
assert.match(web,/filter==='all'\|\|s.type===filter/);
assert.match(web,/to=\{path\}/);
assert.match(mobile,/navigation\.navigate\('Profile'\)/);
assert.match(read('mobile/src/screens/trucks/TruckEntry.js'),/initialMode=\{route.params\?\.initialMode\}/);
assert.doesNotMatch(mobile,/accessibilityRole="tablist"|s\.tabs|const tabs=/);
assert.match(mobile,/navigation\.navigate\('TruckAvailability'\)/);
assert.match(mobile,/navigation\.navigate\('TruckBooking'\)/);
const flow=read('mobile/src/screens/trucks/TruckFlow.js');
assert.match(flow,/!booking&&\['myTrucks','requests'\]\.includes\(initialMode\)/);
assert.match(flow,/if\(!eligible\)return layout/);
for(const app of ['web','mobile'])for(const lang of ['en','te','hi']){const s=read(`${app}/src/translations/${lang}.js`);for(const k of ['allServices','forOwners','forCustomers'])assert.match(s,new RegExp('"'+k+'":'))}
console.log('PASS: service-selection card removal, Profile navigation, filters, no common mobile tabs, verification gate and translations (static)');
