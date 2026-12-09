import {File, Directory, Paths} from 'expo-file-system';
import * as Legacy from 'expo-file-system/legacy';
import * as DocumentPicker from 'expo-document-picker';

const MAX_BYTES=10*1024*1024;
const IMAGE_TYPES=['image/jpeg','image/png','image/webp'];
const DOC_TYPES=[...IMAGE_TYPES,'application/pdf'];
const directory=()=>new Directory(Paths.document,'truckhive-vehicle-files');
const message=e=>String(e?.message||e||'Unknown error');
function failure(stage,e){const error=Error('fileError');error.detail=`${stage}: ${message(e)}`;console.warn('[TruckHive upload]',error.detail);return error;}
function mimeOf(asset){const mime=asset.mimeType?.toLowerCase().split(';')[0].trim();if(mime&&mime!=='application/octet-stream')return mime==='image/jpg'?'image/jpeg':mime;return {jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf'}[asset.name?.split('.').pop()?.toLowerCase()];}
function checkSize(size){if(size!=null&&(!Number.isFinite(size)||size<=0||size>MAX_BYTES))throw Error('fileInvalid');}
async function select(types){
  // Use the SDK 58 filesystem's own Android picker so it retains the URI grant.
  if(typeof File.pickFileAsync==='function'){
    try{const r=await File.pickFileAsync({mimeTypes:types,multipleFiles:false});if(r?.canceled)return null;const f=r?.result??r;if(f?.uri)return {uri:f.uri,name:f.name,mimeType:f.type,size:f.size||undefined,native:f};throw Error('Picker returned no file');}
    catch(e){console.warn('[TruckHive upload] Native picker:',message(e));}
  }
  const r=await DocumentPicker.getDocumentAsync({type:types,copyToCacheDirectory:true,multiple:false});
  if(r.canceled)return null;return r.assets?.[0];
}
async function remove(file){try{if(file.exists)await file.delete();}catch{try{await Legacy.deleteAsync(file.uri,{idempotent:true});}catch{}}}
async function metadata(file){try{if(file.exists&&Number.isFinite(file.size)&&file.size>0)return {size:file.size};}catch{}const info=await Legacy.getInfoAsync(file.uri);if(!info.exists||info.isDirectory||!Number.isFinite(info.size)||info.size<=0)throw Error('Saved file missing or empty');return info;}
export async function pickFile(photo,source){
  if(source==='pdf'&&photo)throw Error('fileInvalid');
  const types=source==='image'?IMAGE_TYPES:source==='pdf'?['application/pdf']:photo?IMAGE_TYPES:DOC_TYPES;let asset;
  try{asset=await select(types);}catch(e){throw failure('File picker',e);}
  if(!asset)return null;
  return storeAttachmentAsset(asset,photo,types);
}
export async function storeAttachmentAsset(asset,photo,types=photo?IMAGE_TYPES:DOC_TYPES){
  const mime=mimeOf(asset);if(!asset.uri||!asset.name||!types.includes(mime))throw Error('fileInvalid');checkSize(asset.size);
  const ref=`${Date.now()}-${Math.random().toString(36).slice(2)}.${mime.split('/')[1]}`;
  let dir,destination;
  try{dir=directory();try{await dir.create({intermediates:true,idempotent:true});}catch{await Legacy.makeDirectoryAsync(dir.uri,{intermediates:true});}destination=new File(dir,ref);}catch(e){throw failure('Create local storage',e);}
  const errors=[];
  const attempts=[
    ['Native copy',async()=>{await (asset.native||new File(asset.uri)).copy(destination);}],
    ['Legacy copy',async()=>{await Legacy.copyAsync({from:asset.uri,to:destination.uri});}],
    ['Read and write bytes',async()=>{const source=asset.native||new File(asset.uri);const bytes=await source.arrayBuffer();checkSize(bytes.byteLength);await destination.create({overwrite:true,intermediates:true});await destination.write(new Uint8Array(bytes));}],
  ];
  for(const [stage,copy] of attempts){
    try{
      await copy();const saved=await metadata(destination);checkSize(saved.size);if(asset.size!=null&&saved.size!==asset.size)throw Error('Saved size differs from selected file');
      let fingerprint;try{fingerprint=await destination.digest('MD5');}catch{try{fingerprint=(await Legacy.getInfoAsync(destination.uri,{md5:true})).md5;}catch{}}
      return {ref,name:asset.name,mime,size:saved.size,fingerprint:fingerprint||`${asset.name}:${saved.size}`};
    }catch(e){await remove(destination);if(e?.message==='fileInvalid')throw e;errors.push(`${stage}: ${message(e)}`);}
  }
  throw failure('All storage methods failed',errors.join(' | '));
}
export async function previewFile(file){
  if(!file?.ref||!(/^[a-zA-Z0-9_-]+\.(jpeg|jpg|png|webp|pdf)$/).test(file.ref))throw Error('fileError');
  try{const local=new File(directory(),file.ref);const saved=await metadata(local);if(saved.size!==file.size)throw Error('Saved size mismatch');return local.uri;}catch(e){throw failure('Open saved file',e);}
}
export async function openDocument(file){const uri=await previewFile(file);try{await new File(uri).preview({mimeType:file.mime});}catch(e){throw failure('PDF viewer',e);}}
