import {getSelfieDraft} from './selfieVerification.mock.js';
import {mockStorage as S} from '../storage/mockStorage.js';
import {mockConfig as C} from '../config/mockConfig.js';
import {getSessionUser,loadUsers,isMockAdmin} from './session.mock.js';
import {ok,fail} from '../utils/mockResponse.js';
export const manualMock={
 async getDraft(){await S.ready();const u=getSessionUser();if(!u)return fail('NO_SESSION','No active session.');if(isMockAdmin(u))return fail('ACCESS_DENIED','Reviewer accounts cannot submit identity applications.');return ok('Draft',{draft:await getSelfieDraft()});},
 async clearDraft(){await S.ready();const u=getSessionUser();if(!u)return fail('NO_SESSION','No active session.');if(isMockAdmin(u))return fail('ACCESS_DENIED','Reviewer accounts cannot submit identity applications.');if(['PENDING_REVIEW','ACTION_REQUIRED','VERIFIED'].includes(u.profileVerificationStatus))return fail('VALIDATION_FAILED','Draft cannot be discarded.');const all=S.get(C.keys.manualDrafts,{});if(all[u.id]?.manualMode==='SELFIE_VIDEO_ONLY'){const {[u.id]:ignored,...rest}=all;await S.persist(C.keys.manualDrafts,rest);if(u.profileVerificationStatus==='IN_PROGRESS')await S.persist(C.keys.users,loadUsers().map(x=>x.id===u.id?{...x,profileVerificationStatus:'NOT_VERIFIED'}:x));}return ok('Draft cleared');}
};
