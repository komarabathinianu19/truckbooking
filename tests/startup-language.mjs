import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startupStage as web} from '../web/src/navigation/startupStage.js';
import {startupStage as mobile} from '../mobile/src/navigation/startupStage.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
let checks=0;
for(const stage of [web,mobile]){
  // Saved language and login state must never bypass explicit launch confirmation.
  for(const hasChosen of [false,true])for(const isAuthenticated of [false,true])for(const isAdmin of [false,true]){
    const base={initializing:false,ready:true,minDone:true,recoveryRequired:false,languageConfirmed:false,hasChosen,isAuthenticated,isAdmin};
    assert.equal(stage({...base,initializing:true}),'splash');
    assert.equal(stage({...base,ready:false}),'splash');
    assert.equal(stage({...base,minDone:false}),'splash');
    assert.equal(stage({...base,recoveryRequired:true}),'recovery');
    assert.equal(stage(base),'language');
    assert.equal(stage({...base,languageConfirmed:true}),'app');
    assert.equal(stage({...base,languageConfirmed:true,recoveryRequired:true}),'recovery');
    checks+=7;
  }
}
for(const [app,root,page] of [['web','navigation/AppRoutes.jsx','pages/LanguagePage.jsx'],['mobile','navigation/RootNavigation.js','screens/LanguageScreen.js']]){
  const source=read(`${app}/src/${root}`), screen=read(`${app}/src/${page}`), context=read(`${app}/src/context/LanguageContext.${app==='web'?'jsx':'js'}`);
  assert.match(source,/\[languageConfirmed,setLanguageConfirmed\]=useState\(false\)/);
  assert.match(source,/startupStage\(\{[^}]*languageConfirmed\}\)/);
  assert.ok(source.indexOf("if(stage==='splash')")<source.indexOf("if(stage==='language')"));
  assert.ok(source.indexOf("if(stage==='language')")<source.indexOf('if(isAuthenticated&&isMockAdmin(user))'));
  assert.match(source,/onContinue=\{\(\)=>\{?setLanguageConfirmed\(true\)/);
  assert.match(screen,/setLanguage\(lang\);if\(onContinue\)onContinue\(\)/);
  assert.match(screen,/LANGUAGES\.map/);
  assert.match(screen,/on(?:Click|Press)=\{go\}/);
  for(const code of ['en','te','hi']){
    assert.match(context,new RegExp("code:'"+code+"'"));
    const translation=(await import(`../${app}/src/translations/${code}.js`)).default;
    for(const key of ['langTitle','langSub','continue'])assert.ok(typeof translation[key]==='string'&&translation[key].length>0);
  }
}
assert.match(read('web/src/layouts/AuthLayout.jsx'),/children\?\?<Outlet\/>/);
console.log(`PASS: ${checks} startup-state assertions, web/mobile launch wiring, explicit Continue, language options and translations.`);
