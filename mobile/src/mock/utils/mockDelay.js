import { mockConfig } from '../config/mockConfig.js';
import { mockStorage } from '../storage/mockStorage.js';
export const mockDelay = async () => { await mockStorage.ready(); await new Promise(r => setTimeout(r, mockConfig.delayMinMs + Math.random()*(mockConfig.delayMaxMs-mockConfig.delayMinMs))); };
