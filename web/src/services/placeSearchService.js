import {createPlaceSearch} from './placeSearch.core.js';
import {GOOGLE_PLACES_API_KEY} from '../config/googleMaps.js';
// With a Google key (src/config/googleMaps.js or VITE_GOOGLE_PLACES_KEY) places come from Google Maps.
// Without one, the app falls back to free OpenStreetMap search.
export const placeSearch=createPlaceSearch({googleKey:GOOGLE_PLACES_API_KEY||import.meta.env?.VITE_GOOGLE_PLACES_KEY||''});
