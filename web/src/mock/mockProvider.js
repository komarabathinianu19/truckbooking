import {notificationMock} from './services/notifications.mock.js';
import {authMock} from './services/auth.mock.js';
import {sessionMock} from './services/session.mock.js';
import {profileMock} from './services/profile.mock.js';
import {aadhaarMock} from './services/aadhaarVerification.mock.js';
import {manualMock} from './services/manualVerification.mock.js';
import {mockStorage} from './storage/mockStorage.js';
export const mockProvider={notifications:notificationMock,auth:authMock,session:sessionMock,profile:profileMock,aadhaar:aadhaarMock,manual:manualMock,clearAllMockData:confirmation=>mockStorage.clearAll(confirmation)};
