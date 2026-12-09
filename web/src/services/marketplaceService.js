// The only marketplace entry point for screens.
import {truckMock,subscribeMarketplace as subscribeMock} from '../mock/services/truckAvailability.mock.js';
import {appConfig} from './appConfig.js';
import {createApiClient} from './apiClient.js';
import {createBackendMarketplace} from './backendMarketplace.js';
let tokenProvider=()=>null;
export const setTokenProvider=fn=>{tokenProvider=fn;}; // wire to backend authentication when it exists
export const marketplace=appConfig.mode==='backend'?createBackendMarketplace(createApiClient({baseUrl:appConfig.baseUrl,timeoutMs:appConfig.timeoutMs,getToken:()=>tokenProvider()})):truckMock;
export const subscribeMarketplace=appConfig.mode==='backend'?()=>()=>{}:subscribeMock;
