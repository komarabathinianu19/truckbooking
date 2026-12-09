import { ShieldCheck, ShieldAlert, Clock, XCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
// Status -> translation key + style. PENDING_REVIEW / REJECTED / ACTION_REQUIRED are reserved for Stage 03 (manual verification).
const MAP = {
  VERIFIED:{ key:'profile.demoVerified', cls:'bg-green-50 text-green-700', Icon:ShieldCheck },
  NOT_VERIFIED:{ key:'profile.statusNotVerified', cls:'bg-amber-50 text-amber-700', Icon:ShieldAlert },
  IN_PROGRESS:{ key:'profile.statusInProgress', cls:'bg-blue-50 text-brand', Icon:Clock },
  FAILED:{ key:'profile.statusFailed', cls:'bg-red-50 text-red-700', Icon:XCircle },
  PENDING_REVIEW:{ key:'profile.statusPendingReview', cls:'bg-blue-50 text-brand', Icon:Clock },
  REJECTED:{ key:'profile.statusRejected', cls:'bg-red-50 text-red-700', Icon:XCircle },
  ACTION_REQUIRED:{ key:'profile.statusActionRequired', cls:'bg-amber-50 text-amber-700', Icon:ShieldAlert },
};
export default function VerificationBadge({ status }){ const { t } = useLanguage(); const m = MAP[status] || MAP.NOT_VERIFIED; const Icon = m.Icon;
  return <span className={'inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold '+m.cls}><Icon size={16} className="shrink-0"/><span className="break-words">{t(m.key)}</span></span>; }
