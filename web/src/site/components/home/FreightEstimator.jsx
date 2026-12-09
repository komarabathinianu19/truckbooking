import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownUp, ArrowRight, Calculator, Check, Info, MapPin, Navigation, Route, Truck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { ESTIMATE_CITIES, ESTIMATE_TRUCK_TYPES, findEstimateCity, getIllustrativeEstimate } from '@/config/freightEstimate';
import { AUTH_ROUTES } from '@/config/authRoutes';

const rupees = (amount) => `₹${amount.toLocaleString('en-IN', { maximumFractionDigits:0 })}`;

export default function FreightEstimator() {
  const { isVerified, isAdmin } = useAuth();
  const bookingRoute = isAdmin ? '/admin' : isVerified ? '/truck-booking' : AUTH_ROUTES.login;
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [truckType, setTruckType] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const change = (setter) => (event) => { setter(event.target.value); setError(''); setResult(null); };
  const swap = () => { setPickup(drop); setDrop(pickup); setError(''); setResult(null); };

  function submit(event) {
    event.preventDefault();
    setError('');
    setResult(null);
    const origin = findEstimateCity(pickup);
    const destination = findEstimateCity(drop);
    if (!origin) { setError('Select a valid pickup city from the suggestions.'); return; }
    if (!destination) { setError('Select a valid drop city from the suggestions.'); return; }
    if (origin.label === destination.label) { setError('For local trips within one city, exact pickup and drop addresses are needed. Choose different cities here.'); return; }
    if (!truckType) { setError('Select a vehicle type to calculate the estimate.'); return; }
    const estimate = getIllustrativeEstimate(origin, destination, truckType);
    if (!estimate) { setError('This route could not be estimated. Check your locations.'); return; }
    setResult(estimate);
  }

  return (
    <div className="tl-estimator" aria-labelledby="tl-estimator-title">
      <div className="tl-estimator__inner">
        <div className="tl-estimator__topline"><span className="tl-estimator__live"/> TRUCKLINK FREIGHT ESTIMATOR <span className="tl-estimator__toprule" /></div>
        <div className="tl-estimator__intro">
          <p className="tl-estimator__tag"><Calculator size={16} /> PLAN YOUR SHIPMENT</p>
          <h3 id="tl-estimator-title">Estimate your <span>freight cost.</span></h3>
          <p>Enter your route and truck type to get a quick, indicative freight estimate.</p>
        </div>

        <form className="tl-estimator__form" onSubmit={submit} noValidate>
          <div className="tl-estimator__route-box">
            <div className="tl-estimator__route-marker" aria-hidden="true"><span className="tl-estimator__pin tl-estimator__pin--start" /><i /><span className="tl-estimator__pin tl-estimator__pin--end" /></div>
            <div className="tl-estimator__route-fields">
              <label className="tl-estimator__field" htmlFor="tl-estimate-pickup">
                <span>Pickup city</span>
                <input id="tl-estimate-pickup" name="pickup" type="text" list="tl-estimate-cities" placeholder="Enter your loading city" value={pickup} onChange={change(setPickup)} autoComplete="off" required maxLength={100} />
              </label>
              <label className="tl-estimator__field" htmlFor="tl-estimate-drop">
                <span>Drop city</span>
                <input id="tl-estimate-drop" name="drop" type="text" list="tl-estimate-cities" placeholder="Enter your unloading city" value={drop} onChange={change(setDrop)} autoComplete="off" required maxLength={100} />
              </label>
              <datalist id="tl-estimate-cities">
                {ESTIMATE_CITIES.map((city) => <option key={city.label} value={city.label}/>) }
              </datalist>
            </div>
            <button type="button" className="tl-estimator__swap" aria-label="Swap pickup and drop cities" title="Swap pickup and drop" onClick={swap}><ArrowDownUp size={17}/></button>
          </div>

          <label className="tl-estimator__vehicle" htmlFor="tl-estimate-truck">
            <span><Truck size={16} /> Vehicle type</span>
            <select id="tl-estimate-truck" name="truckType" value={truckType} onChange={change(setTruckType)} required>
              <option value="">Select your vehicle type</option>
              {ESTIMATE_TRUCK_TYPES.map((name) => <option value={name} key={name}>{name}</option>)}
            </select>
          </label>

          {error && <p className="tl-estimator__error" role="alert"><Info size={17} /> {error}</p>}
          <button type="submit" className="tl-estimator__calculate">GET PRICE ESTIMATE <ArrowRight size={19} /></button>
        </form>

        {result ? (
          <div className="tl-estimator__result" role="status" aria-live="polite">
            <div className="tl-estimator__result-head"><span><Check size={15}/> CALCULATION COMPLETE</span><span>Indicative only</span></div>
            <p className="tl-estimator__result-caption">Estimated freight cost</p>
            <strong className="tl-estimator__amount">{rupees(result.amount)}</strong>
            <div className="tl-estimator__result-route"><Navigation size={15}/><span>{result.origin} <ArrowRight size={13}/> {result.destination}</span></div>
            <dl className="tl-estimator__summary">
              <div><dt><Truck size={15}/> Vehicle</dt><dd>{result.truckType}</dd></div>
              <div><dt><Route size={15}/> Approx. road distance</dt><dd>{result.distanceKm.toLocaleString('en-IN')} km</dd></div>
              <div><dt><Calculator size={15}/> Example vehicle rate</dt><dd>₹{result.perKm}/km</dd></div>
            </dl>
            <Link to={bookingRoute} className="tl-estimator__booking-link">Explore available trucks <ArrowRight size={16}/></Link>
            <p className="tl-estimator__disclaimer">Distance is approximated from city coordinates, not live road routing. Sample rates are for planning only; final price depends on actual truck-owner rates, route, tolls, taxes and other charges.</p>
          </div>
        ) : (
          <div className="tl-estimator__footnote" role="note"><Info size={16} /><span>No payment needed. This tool provides a <strong>rough estimate</strong>, not a confirmed booking quote.</span></div>
        )}
        <div className="tl-estimator__bottom"><MapPin size={13}/> INDIA-WIDE PLANNING ESTIMATES <span>•</span> TRUCKLINK</div>
      </div>
    </div>
  );
}
