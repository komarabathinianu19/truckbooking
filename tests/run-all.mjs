import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const suites=['auth-tests','selfie-only','truck-availability'];
const apps=process.argv[2]?[process.argv[2]]:['web','mobile'];let failures=0;
for(const app of apps){if(!['web','mobile'].includes(app))throw Error('Select web or mobile');for(const name of suites){const loader=app==='mobile'&&['auth-tests','truck-availability'].includes(name)?['--experimental-loader',fileURLToPath(new URL('./async-storage-loader.mjs',import.meta.url))]:[];const p=spawnSync(process.execPath,[...loader,fileURLToPath(new URL('./'+name+'.mjs',import.meta.url)),app],{stdio:'inherit'});if(p.status!==0)failures++;console.log(app,name,'exit',p.status);}}
process.exitCode=failures?1:0;
