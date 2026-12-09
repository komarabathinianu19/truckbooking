import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {isPublicPath, safeDestination, readDestination, authPath} from '../web/src/navigation/entryPaths.js';
const read=p=>readFileSync(new URL('../web/'+p,import.meta.url),'utf8');
for(const p of ['/','/about','/services','/contact','/contact/','/ABOUT']) assert.equal(isPublicPath(p),true);
for(const p of ['/home','/login','/verify-otp','/truck-booking','/truck-availability','/profile','/admin'])assert.equal(isPublicPath(p),false);
for(const p of ['/home','/truck-booking','/truck-availability','/profile','/profile/verify/manual']){
 assert.equal(safeDestination(p),p);
 assert.equal(readDestination(authPath('/login',p).split('?')[1]),p);
 assert.equal(readDestination(authPath('/verify-otp',p).split('?')[1]),p);
}
for(const p of ['https://example.com','//example.com','/admin','/login','/verify-otp','/\\example.com','/unknown',null])assert.equal(safeDestination(p),'/home');
assert.equal(readDestination('?returnTo=%2F%2Fevil.example'),'/home');
const routes=read('src/navigation/AppRoutes.jsx');assert.ok(routes.indexOf('if(isPublicPath(location.pathname))')<routes.indexOf('const stage=startupStage'));
assert.match(read('src/App.jsx'),/<AuthProvider><Surfaces\/><\/AuthProvider>/);
assert.match(read('src/marketing/context/AuthContext.js'),/useTruckHiveAuth\(\)/);
assert.doesNotMatch(read('src/marketing/context/AuthContext.js'),/createContext|localStorage|sessionStorage|fetch\(/);
assert.match(read('src/pages/OTPVerificationPage.jsx'),/isMockAdmin\(r.data.user\)\?'\/admin':destination/);
assert.match(read('src/navigation/ProtectedRoute.jsx'),/authPath\('\/login',pathname\)/);
assert.match(read('src/pages/LoginPage.jsx'),/authPath\('\/verify-otp',readDestination\(search\)\)/);
assert.match(read('src/marketing/pages/Home.jsx'),/isAdmin \? '\/admin' : '\/truck-booking'/);
assert.match(read('src/marketing/config/services.js'),/'truck-booking':'\/truck-booking','truck-availability':'\/truck-availability'/);
assert.ok(existsSync(new URL('../web/public/assets/videos/trucklink-advertisement-cropped.mp4',import.meta.url)));
console.log('PASS: public routes, protected service destinations, unsafe redirect rejection, one auth provider, OTP continuation, service mapping and hero asset.');
