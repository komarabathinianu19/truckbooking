/**
 * Homepage planning estimator (NOT live carrier pricing or navigated route kilometres).
 * Replace RATE_PER_KM and getApproximateRoadKm with approved server data before
 * displaying binding freight quotes or processing payments.
 */
import { TRUCK_TYPE_OPTIONS } from './serviceForms.js';

const CITY_ROWS = [
  ['Hyderabad','Telangana',17.385,78.487],['Secunderabad','Telangana',17.440,78.498],['Warangal','Telangana',17.969,79.594],
  ['Karimnagar','Telangana',18.439,79.128],['Nizamabad','Telangana',18.672,78.094],['Khammam','Telangana',17.247,80.151],
  ['Mahabubnagar','Telangana',16.748,77.986],['Sangareddy','Telangana',17.626,78.083],['Vikarabad','Telangana',17.337,77.904],
  ['Mominpet','Telangana',17.527,77.901],['Nalgonda','Telangana',17.054,79.266],['Suryapet','Telangana',17.140,79.623],
  ['Vijayawada','Andhra Pradesh',16.506,80.648],['Visakhapatnam','Andhra Pradesh',17.687,83.219],['Guntur','Andhra Pradesh',16.307,80.436],
  ['Tirupati','Andhra Pradesh',13.628,79.419],['Nellore','Andhra Pradesh',14.442,79.987],['Kurnool','Andhra Pradesh',15.828,78.037],
  ['Anantapur','Andhra Pradesh',14.682,77.601],['Kadapa','Andhra Pradesh',14.467,78.825],['Ongole','Andhra Pradesh',15.505,80.050],
  ['Rajahmundry','Andhra Pradesh',17.000,81.804],['Kakinada','Andhra Pradesh',16.989,82.248],['Eluru','Andhra Pradesh',16.711,81.095],
  ['Srikakulam','Andhra Pradesh',18.296,83.897],['Chennai','Tamil Nadu',13.083,80.271],['Coimbatore','Tamil Nadu',11.017,76.956],
  ['Madurai','Tamil Nadu',9.925,78.120],['Salem','Tamil Nadu',11.664,78.147],['Tiruchirappalli','Tamil Nadu',10.791,78.704],
  ['Hosur','Tamil Nadu',12.740,77.825],['Vellore','Tamil Nadu',12.917,79.132],['Tirunelveli','Tamil Nadu',8.713,77.756],
  ['Bengaluru','Karnataka',12.972,77.595],['Mysuru','Karnataka',12.296,76.639],['Mangaluru','Karnataka',12.914,74.856],
  ['Hubballi','Karnataka',15.364,75.125],['Belagavi','Karnataka',15.850,74.498],['Kalaburagi','Karnataka',17.329,76.834],
  ['Ballari','Karnataka',15.140,76.921],['Bidar','Karnataka',17.914,77.519],['Raichur','Karnataka',16.212,77.343],
  ['Mumbai','Maharashtra',19.076,72.878],['Navi Mumbai','Maharashtra',19.034,73.029],['Pune','Maharashtra',18.520,73.857],
  ['Nagpur','Maharashtra',21.146,79.089],['Nashik','Maharashtra',19.997,73.789],['Aurangabad','Maharashtra',19.877,75.343],
  ['Solapur','Maharashtra',17.659,75.906],['Kolhapur','Maharashtra',16.705,74.243],['Amravati','Maharashtra',20.937,77.779],
  ['Delhi','Delhi',28.704,77.103],['New Delhi','Delhi',28.614,77.209],['Noida','Uttar Pradesh',28.536,77.391],
  ['Ghaziabad','Uttar Pradesh',28.669,77.454],['Lucknow','Uttar Pradesh',26.847,80.946],['Kanpur','Uttar Pradesh',26.450,80.332],
  ['Agra','Uttar Pradesh',27.176,78.008],['Varanasi','Uttar Pradesh',25.317,82.974],['Prayagraj','Uttar Pradesh',25.435,81.846],
  ['Meerut','Uttar Pradesh',28.984,77.707],['Jaipur','Rajasthan',26.913,75.787],['Jodhpur','Rajasthan',26.238,73.025],
  ['Udaipur','Rajasthan',24.585,73.712],['Kota','Rajasthan',25.181,75.834],['Ahmedabad','Gujarat',23.023,72.572],
  ['Surat','Gujarat',21.170,72.831],['Vadodara','Gujarat',22.307,73.181],['Rajkot','Gujarat',22.304,70.802],
  ['Gandhinagar','Gujarat',23.215,72.636],['Bhopal','Madhya Pradesh',23.259,77.413],['Indore','Madhya Pradesh',22.719,75.857],
  ['Jabalpur','Madhya Pradesh',23.182,79.987],['Gwalior','Madhya Pradesh',26.218,78.183],['Raipur','Chhattisgarh',21.251,81.629],
  ['Bilaspur','Chhattisgarh',22.079,82.139],['Bhubaneswar','Odisha',20.296,85.825],['Cuttack','Odisha',20.463,85.883],
  ['Rourkela','Odisha',22.260,84.853],['Kolkata','West Bengal',22.573,88.364],['Siliguri','West Bengal',26.727,88.395],
  ['Patna','Bihar',25.594,85.138],['Gaya','Bihar',24.795,84.999],['Ranchi','Jharkhand',23.344,85.310],
  ['Jamshedpur','Jharkhand',22.806,86.203],['Kochi','Kerala',9.931,76.267],['Thiruvananthapuram','Kerala',8.524,76.937],
  ['Kozhikode','Kerala',11.258,75.780],['Thrissur','Kerala',10.527,76.215],['Goa','Goa',15.490,73.828],
  ['Chandigarh','Chandigarh',30.733,76.779],['Ludhiana','Punjab',30.901,75.858],['Amritsar','Punjab',31.635,74.872],
  ['Dehradun','Uttarakhand',30.316,78.032],['Guwahati','Assam',26.144,91.736]
];

export const ESTIMATE_CITIES = CITY_ROWS.map(([name,state,lat,lng]) => ({
  name, state, lat, lng, label: `${name}, ${state}`
}));

const alias = { bangalore: 'Bengaluru', vizag: 'Visakhapatnam', bombay: 'Mumbai', madras: 'Chennai', poona: 'Pune',
  'trivandrum': 'Thiruvananthapuram', 'mysore': 'Mysuru', 'calcutta': 'Kolkata' };
const clean = (str) => String(str || '').trim().toLocaleLowerCase('en-IN').replace(/\s+/g,' ');

export function findEstimateCity(input) {
  const query = clean(input);
  if (!query) return null;
  const aliasCity = alias[query];
  const matches = ESTIMATE_CITIES.filter((city) => clean(city.label) === query || clean(city.name) === query || (aliasCity && city.name === aliasCity));
  return matches.length === 1 ? matches[0] : null;
}

// Example, manually configurable rates to demonstrate the estimator UI only.
// These are NOT provided by owners, not promises of availability and NOT booked rates.
export const SAMPLE_RATE_PER_KM = Object.freeze({
  'Mini truck (up to 1.5 t)': 22,
  'Open body': 36,
  'Closed container': 44,
  'Flatbed / trailer': 65,
  'Tipper': 48,
  'Tanker': 64,
  'Refrigerated': 78,
});
export const ESTIMATE_TRUCK_TYPES = TRUCK_TYPE_OPTIONS.filter((type) => SAMPLE_RATE_PER_KM[type] > 0);

export function getIllustrativeEstimate(origin, destination, truckType) {
  if (!origin || !destination || !SAMPLE_RATE_PER_KM[truckType]) return null;
  if (clean(origin.label) === clean(destination.label)) return null;
  const rad = (n) => n * Math.PI / 180;
  const deltaLat = rad(destination.lat-origin.lat);
  const deltaLon = rad(destination.lng-origin.lng);
  const h = Math.sin(deltaLat/2)**2 + Math.cos(rad(origin.lat))*Math.cos(rad(destination.lat))*Math.sin(deltaLon/2)**2;
  const crowKm = 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
  // Estimate, not road routing. 22% uplift is only a rough planning convention.
  const distanceKm = Math.ceil((crowKm * 1.22) / 5) * 5;
  const perKm = SAMPLE_RATE_PER_KM[truckType];
  const amount = distanceKm * perKm;
  return { distanceKm, perKm, amount, origin:origin.label, destination:destination.label, truckType };
}
