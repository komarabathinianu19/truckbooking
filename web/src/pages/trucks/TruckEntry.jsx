import React from 'react';import {useNavigate} from 'react-router-dom';import TruckFlow from './TruckFlow.jsx';
export default function TruckEntry({booking=false}){const nav=useNavigate();return <TruckFlow booking={booking} onProfile={()=>nav('/profile')} onExit={()=>nav('/home')}/>;}
