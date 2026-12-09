import React,{useEffect,useState,useRef} from 'react';
import {View,Text,ScrollView,Pressable,TextInput,Switch,StyleSheet,Image,Modal,Linking,ActivityIndicator} from 'react-native';
import {CameraView,useCameraPermissions} from 'expo-camera';
import {File} from 'expo-file-system';
import {Ionicons} from '@expo/vector-icons';
import {SafeAreaView} from 'react-native-safe-area-context';
import PremiumButton from '../../components/common/PremiumButton';
import {colors} from '../../theme/colors';
import {pickFile,previewFile,openDocument,storeAttachmentAsset} from '../../mock/storage/truckFiles.js';
export const Shell=({children,busy,bottomInset=true})=><SafeAreaView edges={bottomInset?['bottom']:[]} style={{flex:1,backgroundColor:colors.bg}}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:16,gap:14}}><View pointerEvents={busy?'none':'auto'} style={{gap:14,opacity:busy?0.65:1}}>{children}</View>{busy&&<ActivityIndicator color={colors.teal}/>}</ScrollView></SafeAreaView>;
export const Panel=({children,dark})=><View style={[s.panel,dark&&{backgroundColor:colors.navy,borderColor:colors.navy}]}>{children}</View>;
export const Heading=({children,light})=><Text style={[s.heading,light&&{color:'white'}]}>{children}</Text>;
export const Label=({children,danger,light})=><Text style={{color:danger?colors.error:light?'white':colors.muted,fontSize:14,flexShrink:1}}>{children}</Text>;
export const Grid=({children})=><View style={{gap:12}}>{children}</View>;
export const Actions=({children})=><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{children}</View>;
export const Badge=({children,active})=><View style={{backgroundColor:active?colors.teal:'#E8EDF4',borderRadius:8,padding:9,alignSelf:'flex-start'}}><Text style={{color:active?'white':colors.navy,fontSize:12,fontWeight:'700'}}>{children}</Text></View>;
export const Button=({children,onPress,tone,disabled})=><PremiumButton compact title={children} onPress={onPress} tone={tone} disabled={disabled}/>;
export function Field({label,value,onChange,options,L=k=>k,readOnly,numeric,multiline}){const [open,O]=useState(false);return <View style={{gap:6}}><Text style={s.label}>{label}</Text>{options?<><Pressable disabled={readOnly} onPress={()=>O(true)} style={s.input}><Text style={{color:colors.navy}}>{value?L(value):L('select')} ▾</Text></Pressable><Modal transparent animationType="fade" visible={open} onRequestClose={()=>O(false)}><Pressable onPress={()=>O(false)} style={s.overlay}><View style={[s.panel,{width:'90%',maxHeight:'75%'}]}><Heading>{label}</Heading><ScrollView>{options.map(x=><Pressable key={x} onPress={()=>{O(false);onChange(x);}} style={{padding:15,borderBottomWidth:1,borderColor:colors.border}}><Text style={{color:colors.navy,fontWeight:value===x?'800':'400'}}>{L(x)}</Text></Pressable>)}</ScrollView><Button tone="secondary" onPress={()=>O(false)}>{L('back')}</Button></View></Pressable></Modal></>:<TextInput style={[s.input,multiline&&{minHeight:90,textAlignVertical:'top'},readOnly&&{backgroundColor:'#E8EDF4'}]} editable={!readOnly} value={String(value??'')} onChangeText={onChange} keyboardType={numeric?'decimal-pad':'default'} multiline={!!multiline}/>}</View>}
export const Check=({label,value,onChange})=><View style={{flexDirection:'row',alignItems:'center',gap:10}}><Text style={{flex:1,color:colors.navy}}>{label}</Text><Switch value={!!value} onValueChange={onChange}/></View>;
export function Attachment({file,title,L,onChange,onError,photo,onReady}) {
  const [preview, setPreview] = useState(null);
  const [error, E] = useState(false), [detail, D] = useState(''), [busy,B] = useState(false), [full,F] = useState(false);
  const [cameraOpen,C]=useState(false),[cameraReady,Q]=useState(false),[permission,requestPermission]=useCameraPermissions();
  const camera=useRef(null),lock=useRef(false);
  const uri = preview?.ref === file?.ref ? preview?.uri : '';
  useEffect(() => {
    let active = true;
    setPreview(null); E(false); D(''); F(false); onReady?.(false);
    if (file) previewFile(file).then(value => {
      if (active) setPreview({ref:file.ref,uri:value});
    }).catch(e => { if (active) { E(true); D(e?.detail || e?.message || ''); } });
    return () => { active = false; };
  }, [file?.ref]);
  const fail = e => { E(true); D(e?.detail || e?.message || ''); onError?.(e?.message === 'fileInvalid' ? 'fileInvalid' : 'fileError'); };
  const pick = async source => {
    if (lock.current) return;
    lock.current=true; B(true); E(false); D('');
    try {
      const selected = await pickFile(photo,source);
      if (selected) await onChange(selected);
    } catch (e) { fail(e); }
    finally { lock.current=false; B(false); }
  };
  const startCamera=async()=>{
    if(lock.current)return;lock.current=true;B(true);E(false);D('');
    try{const p=permission?.granted?permission:await requestPermission();if(!p.granted)throw Error('permission');Q(false);C(true);}
    catch{E(true);D('uploadCameraError');}finally{lock.current=false;B(false);}
  };
  const closeCamera=()=>{if(!lock.current){C(false);Q(false);}};
  const capture=async()=>{
    if(lock.current||!cameraReady||!camera.current)return;
    lock.current=true;B(true);let uri;
    try{const result=await camera.current.takePictureAsync({quality:0.85});uri=result?.uri;if(!uri)throw Error('fileError');const stored=await storeAttachmentAsset({uri,name:`truck-photo-${Date.now()}.jpg`,mimeType:'image/jpeg'},photo,['image/jpeg']);await onChange(stored);C(false);Q(false);}
    catch(e){fail(e);C(false);Q(false);}finally{if(uri)try{await new File(uri).delete();}catch{}lock.current=false;B(false);}
  };
  const open = async () => {
    if (file.mime.startsWith('image/')) { F(true); return; }
    try { await openDocument(file); onReady?.(true); }
    catch (e) { fail(e); onReady?.(false); }
  };
  return <View style={s.panel}>
    <View style={{flexDirection:'row',alignItems:'flex-start',justifyContent:'space-between',gap:8}}><Text style={[s.label,{flex:1}]}>{title}</Text><Text style={{fontSize:11,fontWeight:'700',color:file?'#166534':'#92400e',backgroundColor:file?'#dcfce7':'#fef3c7',padding:6,borderRadius:10}}>{L(file?'uploadAdded':'uploadPending')}</Text></View>
    {!!uri && file?.mime.startsWith('image/') && <Pressable onPress={()=>F(true)}>
      <Image source={{uri}} style={{width:'100%',height:160,backgroundColor:colors.bg,borderRadius:10}}
        resizeMode="contain" onLoad={()=>{E(false);onReady?.(true);}} onError={()=>{E(true);onReady?.(false);}}/>
    </Pressable>}
    <Label>{file?.name || L('missing')}</Label>
    {error && <Label danger>{L(detail==='uploadCameraError'?'uploadCameraError':detail==='fileInvalid'?'fileInvalid':'fileError')}</Label>}
    {error && !!detail && detail!=='fileInvalid' && detail!=='uploadCameraError' && <Text selectable style={{color:colors.error,fontSize:12}}>{detail}</Text>}
    {busy && <ActivityIndicator color={colors.teal}/>}
    {!!uri && <Button tone="secondary" disabled={busy} onPress={open}>{L('preview')}</Button>}
    <Modal visible={full} onRequestClose={()=>F(false)} animationType="fade">
      <SafeAreaView style={{flex:1,backgroundColor:colors.navy,padding:12}}>
        <Button tone="secondary" onPress={()=>F(false)}>{L('back')}</Button>
        {!!uri && <Image source={{uri}} style={{flex:1,width:'100%'}} resizeMode="contain"/>}
      </SafeAreaView>
    </Modal>
    {onChange && <>
      <View style={s.uploadBox}>
        <View style={{flexDirection:'row',justifyContent:'space-between',gap:8}}><Text style={{fontSize:12,fontWeight:'700',color:colors.navy,flex:1}}>{L('uploadSource')}</Text><Text style={{fontSize:11,color:colors.muted}}>{L('uploadMax')}</Text></View>
        <View style={{flexDirection:'row',gap:7}}>{[{key:'uploadCamera',icon:'camera-outline',action:startCamera},{key:'uploadGallery',icon:'images-outline',action:()=>pick('image')},...(!photo?[{key:'uploadPdf',icon:'document-text-outline',action:()=>pick('pdf')}]:[])].map(item=><Pressable key={item.key} accessibilityRole="button" accessibilityLabel={L(item.key)} disabled={busy} onPress={item.action} style={({pressed})=>[s.uploadTile,(pressed||busy)&&{opacity:0.55}]}><View style={s.uploadIcon}><Ionicons name={item.icon} size={22} color={colors.navy}/></View><Text style={s.uploadText}>{L(item.key)}</Text></Pressable>)}</View>
        <Text style={{fontSize:12,color:colors.muted}}>{L(photo?'uploadPhotoTip':'uploadDocTip')}</Text>
      </View>
      <Modal visible={cameraOpen} onRequestClose={closeCamera} animationType="slide"><SafeAreaView style={{flex:1,backgroundColor:colors.navy,padding:16,gap:12}}><Heading light>{L('uploadCamera')}</Heading>{cameraOpen&&<CameraView ref={camera} style={{flex:1,borderRadius:12,overflow:'hidden'}} facing="back" mode="picture" onCameraReady={()=>Q(true)} onMountError={()=>{E(true);D('uploadCameraError');C(false);Q(false);}}/>}<Button disabled={!cameraReady||busy} onPress={capture}>{L('uploadCapture')}</Button><Button disabled={busy} tone="secondary" onPress={closeCamera}>{L('back')}</Button></SafeAreaView></Modal>
      {file && <Button disabled={busy} tone="secondary" onPress={()=>{E(false);onChange(null);}}>{L('remove')}</Button>}
    </>}
  </View>;
}

const s=StyleSheet.create({uploadBox:{backgroundColor:'#f3f6fc',borderColor:'#e2e8f0',borderWidth:1,borderRadius:12,padding:10,gap:12},uploadTile:{flex:1,minWidth:0,minHeight:94,backgroundColor:'white',borderRadius:12,borderWidth:1,borderColor:'#dce5ef',padding:6,alignItems:'center',justifyContent:'center',gap:7},uploadIcon:{backgroundColor:'#e6effb',borderRadius:22,width:40,height:40,alignItems:'center',justifyContent:'center'},uploadText:{fontSize:12,fontWeight:'700',color:colors.navy,textAlign:'center'},panel:{backgroundColor:'white',borderRadius:16,borderWidth:1,borderColor:colors.border,padding:16,gap:12},heading:{fontSize:20,fontWeight:'800',color:colors.navy},label:{fontSize:14,fontWeight:'700',color:colors.navy},button:{padding:13,borderRadius:11,borderWidth:1,borderColor:colors.border},input:{padding:13,borderRadius:10,borderWidth:1,borderColor:colors.border,color:colors.navy,backgroundColor:'white'},overlay:{flex:1,backgroundColor:'#0008',justifyContent:'center',alignItems:'center'}});
