import React,{useState} from 'react';
import {View,Text,Modal,Pressable,ScrollView,StyleSheet} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {colors} from '../../theme/colors';
import {Button} from './TruckUI';
import {normalizeAvailabilityTime,scheduleTimestamp} from '../../mock/utils/availabilitySchedule.js';
import {pad,isoDate,parseDate,localeFor,monthStart,shiftMonth,inRange,monthAllowed,dateBounds,initialDate,calendarCells,displayDate,monthForYear} from '../../components/common/calendar.js';

// Same control for schedules, RC validity and DOB, with policy-specific date limits.
export default function SchedulePicker({kind='date',value,date,onChange,L,lang,label,policy='future',readOnly=false,allowClear=false,hideLabel=false}){
 const [open,O]=useState(false),[month,M]=useState(()=>monthStart(new Date())),[selected,S]=useState(''),[hour,H]=useState(0),[minute,N]=useState(0),[error,E]=useState(''),[jump,J]=useState('');
 const isDate=kind==='date',locale=localeFor(lang),{min,max}=dateBounds(policy),today=isoDate(new Date()),time=pad(hour)+':'+pad(minute),title=label||L(kind);
 const start=()=>{
  if(readOnly)return;
  E('');J('');
  if(isDate){const valid=inRange(value,min,max);S(valid?value:'');M(monthStart(parseDate(initialDate(value,min,max))));}
  else{const next=new Date(Date.now()+60000),t=normalizeAvailabilityTime(value)||pad(next.getHours())+':'+pad(next.getMinutes());H(Number(t.slice(0,2)));N(Number(t.slice(3)));}
  O(true);
 };
 const visibleSelection=inRange(selected,min,max)&&selected.slice(0,7)===isoDate(month).slice(0,7);
 const confirm=()=>{
  if(isDate){if(!visibleSelection)return;onChange(selected);}
  else{if(date&&(!Number.isFinite(scheduleTimestamp(date,time))||scheduleTimestamp(date,time)<=Date.now())){E('availabilityPast');return;}onChange(time);}
  O(false);
 };
 const chooseMonth=m=>{M(m);J('');E('');};
 const shift=n=>{const m=shiftMonth(month,n);if(monthAllowed(m,min,max))chooseMonth(m);};
 const selectDay=d=>{S(d);E('');};
 const dayLabels=Array.from({length:7},(_,i)=>new Date(2024,0,7+i).toLocaleDateString(locale,{weekday:'short'}));
 const years=Array.from({length:parseDate(max).getFullYear()-parseDate(min).getFullYear()+1},(_,i)=>parseDate(min).getFullYear()+i);
 const display=isDate?displayDate(value,lang):normalizeAvailabilityTime(value)||value;
 const arrow=(n,key,icon)=>{const enabled=monthAllowed(shiftMonth(month,n),min,max);return <Pressable accessibilityRole="button" accessibilityLabel={L(key)} disabled={!enabled} onPress={()=>shift(n)} style={[s.arrow,!enabled&&s.dim]}><Ionicons name={icon} size={23} color={colors.navy}/></Pressable>;};
 const column=(title,count,current,set)=><View style={{flex:1,gap:8}}><Text style={s.label}>{title}</Text><ScrollView style={{height:190}} nestedScrollEnabled contentOffset={{x:0,y:Math.max(0,current-2)*44}}>{Array.from({length:count},(_,i)=><Pressable key={i} accessibilityRole="button" accessibilityState={{selected:current===i}} onPress={()=>{set(i);E('');}} style={[s.timeRow,current===i&&s.selected]}><Text style={[s.cellText,current===i&&s.selectedText]}>{pad(i)}</Text></Pressable>)}</ScrollView></View>;
 return <View style={{gap:6}}>
  {!hideLabel&&<Text style={s.label}>{title}</Text>}
  <Pressable accessibilityRole="button" accessibilityLabel={`${title}: ${display||L(isDate?'pickDate':'pickTime')}`} accessibilityState={{disabled:readOnly}} disabled={readOnly} onPress={start} style={[s.input,readOnly&&s.locked]}><Ionicons name={isDate?'calendar-outline':'time-outline'} size={22} color={colors.navy}/><Text style={{flex:1,color:value?colors.navy:colors.muted,fontSize:15}}>{display||L(isDate?'pickDate':'pickTime')}</Text><Ionicons name={readOnly?'lock-closed-outline':'chevron-down'} color={colors.navy} size={18}/></Pressable>
  <Modal visible={open} transparent animationType="fade" onRequestClose={()=>O(false)}>
   <View style={s.overlay}><View accessibilityViewIsModal style={s.card}><ScrollView style={{flexGrow:0}} contentContainerStyle={s.cardContent} nestedScrollEnabled keyboardShouldPersistTaps="handled">
    <Text style={s.title}>{title}</Text>
    {isDate?<>
     <View style={s.month}>{arrow(-1,'pickerPrevious','chevron-back')}<View style={s.monthControls}><Pressable accessibilityRole="button" accessibilityLabel={L('pickerMonth')} onPress={()=>J(jump==='month'?'':'month')} style={s.pill}><Text style={s.label}>{month.toLocaleDateString(locale,{month:'long'})}</Text><Ionicons name="chevron-down" size={15} color={colors.navy}/></Pressable><Pressable accessibilityRole="button" accessibilityLabel={L('pickerYear')} onPress={()=>J(jump==='year'?'':'year')} style={s.pill}><Text style={s.label}>{month.getFullYear()}</Text><Ionicons name="chevron-down" size={15} color={colors.navy}/></Pressable></View>{arrow(1,'pickerNext','chevron-forward')}</View>
     {jump==='year'?<ScrollView style={{maxHeight:270}} nestedScrollEnabled contentOffset={{x:0,y:Math.max(0,years.indexOf(month.getFullYear())-2)*44}}>{years.map(y=><Pressable key={y} accessibilityRole="button" accessibilityState={{selected:y===month.getFullYear()}} onPress={()=>chooseMonth(monthForYear(month,y,min,max))} style={[s.timeRow,y===month.getFullYear()&&s.selected]}><Text style={[s.cellText,y===month.getFullYear()&&s.selectedText]}>{y}</Text></Pressable>)}</ScrollView>:jump==='month'?<View style={s.grid}>{Array.from({length:12},(_,i)=>{const m=new Date(month.getFullYear(),i,1,12),disabled=!monthAllowed(m,min,max);return <Pressable key={i} accessibilityRole="button" accessibilityState={{disabled,selected:i===month.getMonth()}} disabled={disabled} onPress={()=>chooseMonth(m)} style={[s.monthCell,i===month.getMonth()&&s.selected,disabled&&s.dim]}><Text style={[s.cellText,i===month.getMonth()&&s.selectedText]}>{m.toLocaleDateString(locale,{month:'short'})}</Text></Pressable>;})}</View>:<View style={s.grid}>
      {dayLabels.map((d,i)=><View key={'w'+i} style={s.cell}><Text numberOfLines={1} style={s.weekday}>{d}</Text></View>)}
      {calendarCells(month).map((d,i)=>{if(!d)return <View key={'blank'+i} style={s.cell}/>;const disabled=!inRange(d,min,max),active=d===selected;return <Pressable key={d} accessibilityRole="button" accessibilityLabel={displayDate(d,lang)} accessibilityState={{selected:active,disabled}} disabled={disabled} onPress={()=>selectDay(d)} style={s.cell}><View style={[s.day,d===today&&s.today,active&&s.selected]}><Text style={[s.cellText,disabled&&s.dim,active&&s.selectedText]}>{parseDate(d).getDate()}</Text></View></Pressable>;})}
     </View>}
     <Text style={s.selection}>{selected?displayDate(selected,lang):L('pickDate')}</Text>
     {inRange(today,min,max)&&<Pressable accessibilityRole="button" onPress={()=>{chooseMonth(monthStart(new Date()));selectDay(today);}} style={s.todayLink}><Text style={s.link}>{L('pickerToday')}</Text></Pressable>}
    </>:<><Text style={s.clock}>{time}</Text><View style={{flexDirection:'row',gap:14}}>{column(L('pickerHour'),24,hour,H)}{column(L('pickerMinute'),60,minute,N)}</View></>}
    {!!error&&<Text accessibilityRole="alert" style={{color:colors.error}}>{L(error)}</Text>}
    <View style={s.footer}>{allowClear&&<Button tone="secondary" onPress={()=>{onChange('');O(false);}}>{L('pickerClear')}</Button>}<Button tone="secondary" onPress={()=>O(false)}>{L('back')}</Button><Button disabled={isDate&&(!visibleSelection||!!jump)} onPress={confirm}>{L('pickerConfirm')}</Button></View>
   </ScrollView></View></View>
  </Modal>
 </View>;
}
const s=StyleSheet.create({label:{fontSize:14,fontWeight:'700',color:colors.navy},input:{minHeight:50,padding:12,borderWidth:1,borderColor:colors.border,borderRadius:10,flexDirection:'row',alignItems:'center',gap:10,backgroundColor:'white'},locked:{backgroundColor:'#eef2f7'},overlay:{flex:1,backgroundColor:'#0008',justifyContent:'center',alignItems:'center',padding:14},card:{width:'100%',maxWidth:430,maxHeight:'94%',backgroundColor:'white',borderRadius:20,overflow:'hidden'},cardContent:{padding:16,gap:12},title:{fontSize:20,fontWeight:'800',color:colors.navy},month:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:4},monthControls:{flex:1,flexDirection:'row',justifyContent:'center',flexWrap:'wrap',gap:4},pill:{minHeight:40,flexDirection:'row',alignItems:'center',gap:4,paddingHorizontal:8,borderRadius:8,backgroundColor:'#eef3f8'},arrow:{minWidth:34,minHeight:40,alignItems:'center',justifyContent:'center'},grid:{flexDirection:'row',flexWrap:'wrap'},cell:{width:'14.285%',height:42,alignItems:'center',justifyContent:'center'},day:{width:36,height:36,alignItems:'center',justifyContent:'center',borderRadius:18},monthCell:{width:'33.333%',height:44,alignItems:'center',justifyContent:'center',borderRadius:8},weekday:{fontSize:11,color:colors.muted},cellText:{fontSize:15,color:colors.navy,fontWeight:'600'},dim:{opacity:0.3},today:{borderWidth:1,borderColor:'#d6a000'},selected:{backgroundColor:'#ffc51e'},selectedText:{color:colors.navy,fontWeight:'800'},selection:{textAlign:'center',color:colors.navy,fontWeight:'700',fontSize:14},todayLink:{alignSelf:'center',padding:8},link:{color:colors.blue,fontWeight:'700'},clock:{textAlign:'center',fontSize:32,fontWeight:'800',color:colors.navy},timeRow:{height:44,borderRadius:8,alignItems:'center',justifyContent:'center'},footer:{flexDirection:'row',flexWrap:'wrap',justifyContent:'flex-end',gap:8}});
