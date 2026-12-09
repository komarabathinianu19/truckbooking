import { useCallback, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import TruckSplash from './components/layout/TruckSplash.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Services from './pages/Services.jsx';
import Contact from './pages/Contact.jsx';

export default function PublicWebsite() {
  const [showSplash, setShowSplash] = useState(() => { try { return sessionStorage.getItem('trucklink:splash-seen') !== '1'; } catch { return true; } });
  const done = useCallback(() => { try { sessionStorage.setItem('trucklink:splash-seen', '1'); } catch {} setShowSplash(false); }, []);
  return <>{showSplash && <TruckSplash onDone={done}/>}<Routes><Route element={<Layout/>}><Route index element={<Home heroReady={!showSplash}/>}/><Route path="about" element={<About/>}/><Route path="services" element={<Services/>}/><Route path="contact" element={<Contact/>}/></Route></Routes></>;
}
