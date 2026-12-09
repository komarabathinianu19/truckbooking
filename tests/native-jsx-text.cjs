// Regression guard for React Native's "Text strings must be rendered within a <Text> component".
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {createRequire}=require('node:module');
const local=createRequire(path.resolve(__dirname,'../mobile/package.json'));
const parser=process.env.BABEL_PARSER_PATH?require(process.env.BABEL_PARSER_PATH):local('@babel/parser');
const root=path.resolve(__dirname,'../mobile');
const allowed=new Set(['Text','Label','Heading','Button','Badge','Meta']);
const issues=[];let files=0;
function visit(n,file){
 if(!n||typeof n!=='object')return;
 if(n.type==='JSXElement'||n.type==='JSXFragment'){
  const name=n.openingElement?.name?.name||'fragment';
  if(!allowed.has(name))for(const c of n.children){
   if(c.type==='JSXText'&&(c.value.trim()||(!c.value.includes('\n')&&c.value.length)))issues.push(`${file}:${c.loc.start.line} raw text in ${name}`);
   if(c.type==='JSXExpressionContainer'&&['StringLiteral','NumericLiteral','TemplateLiteral'].includes(c.expression.type))issues.push(`${file}:${c.loc.start.line} raw value in ${name}`);
  }
 }
 for(const [k,v] of Object.entries(n))if(!['loc','start','end','extra'].includes(k)){if(Array.isArray(v))v.forEach(x=>visit(x,file));else visit(v,file);}
}
for(const file of ['App.js','index.js',...fs.readdirSync(path.join(root,'src'),{recursive:true}).filter(f=>/\.jsx?$/.test(f)).map(f=>path.join('src',f))]){
 const source=fs.readFileSync(path.join(root,file),'utf8');visit(parser.parse(source,{sourceType:'unambiguous',plugins:['jsx']}),file);files++;
}
assert.deepEqual(issues,[]);
for(const file of ['ManualConsentScreen.js','ManualContinueScreen.js']){
 const s=fs.readFileSync(path.join(root,'src/screens/profile/manual',file),'utf8');assert(!s.includes('{error&&<Text'));
}
console.log(`PASS: ${files} mobile source files parsed; no direct raw JSX strings or whitespace outside Text/text wrappers; manual error guards checked.`);
