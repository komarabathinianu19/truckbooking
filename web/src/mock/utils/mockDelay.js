import { mockConfig } from '../config/mockConfig.js';
export const mockDelay = () => new Promise(r => setTimeout(r, mockConfig.delayMinMs + Math.random()*(mockConfig.delayMaxMs-mockConfig.delayMinMs)));
