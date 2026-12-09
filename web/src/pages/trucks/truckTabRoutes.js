// The two services deliberately retain the requested, different tab orders.
export const serviceTabs=booking=>[
  {id:'home',label:'tabHome',mode:booking?'bookingHome':'home'},
  booking?{id:'explore',label:'tabExplore',mode:'market'}:{id:'myTrucks',label:'tabMyTrucks',mode:'myTrucks'},
  {id:'bookings',label:booking?'tabBookings':'tabBooking',mode:'requests'},
  {id:'profile',label:'tabProfile',mode:'profile'},
];
export const isTransactionScreen=mode=>['form','detail','post','postReview','order','review','bookingDetail','marketDetail'].includes(mode);
export function activeServiceTab(booking,mode){
  if(mode==='bookingDetail')return 'bookings';
  if(booking&&['marketDetail','order'].includes(mode))return 'explore';
  if(!booking&&mode==='listings')return 'myTrucks';
  return serviceTabs(booking).find(tab=>tab.mode===mode)?.id||'home';
}
export function transactionBack(mode){
  if(mode==='bookingDetail')return 'requests';
  if(mode==='postReview')return 'post';
  if(mode==='order'||mode==='marketDetail')return 'market';
  return 'myTrucks';
}
