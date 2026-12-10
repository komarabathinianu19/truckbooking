
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, FlaskConical } from 'lucide-react';

import BackButton from '../../components/common/BackButton.jsx';
import VerificationProgress from '../../components/profile/VerificationProgress.jsx';

import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

import {
  saveVerificationConsent
} from '../../services/verificationService.js';

const SECTIONS = [
  'consentWhy',
  'consentData',
  'consentUse'
];

export default function AadhaarConsentPage() {
  const { t, err } = useLanguage();
  const { user } = useAuth();
  const nav = useNavigate();

  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.profileVerificationStatus === 'VERIFIED') {
      nav('/profile', { replace: true });
    }
  }, [user, nav]);

  const next = async () => {
    if (busy) return;

    if (!ok) {
      setError(err('CONSENT_REQUIRED'));
      return;
    }

    setBusy(true);
    setError('');

    try {
      const response = await saveVerificationConsent({
        accepted: true
      });

      if (response.success) {
        nav('/profile/verify/aadhaar');
      } else {
        setError(err(response.code, response.message));
      }
    } catch (e) {
      setError(
        err(
          'SERVICE_FAILURE',
          'Unable to continue verification. Please try again.'
        )
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">

      <BackButton fallback="/profile" />

      <VerificationProgress step={1} />

      <div className="rounded-2xl border border-line bg-white p-6 shadow-card">

        {/* Header */}
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-navy p-3 text-gold">
            <ShieldCheck size={26} />
          </span>

          <h1 className="text-xl font-extrabold text-navy">
            {t('aadhaar.consentTitle')}
          </h1>
        </div>

        {/* Consent information */}
        <div className="mt-5 space-y-4">
          {SECTIONS.map((k) => (
            <section key={k}>
              <h2 className="text-sm font-bold text-navy">
                {t('aadhaar.' + k + 'Title')}
              </h2>

              <p className="mt-1 text-sm text-muted">
                {t('aadhaar.' + k)}
              </p>
            </section>
          ))}
        </div>

        {/* Demo verification notice */}
        <div className="mt-4 flex gap-3 rounded-xl bg-gold/15 p-3 text-sm text-navy">

          <FlaskConical
            size={20}
            className="mt-0.5 shrink-0"
          />

          <div>
            <b>
              {t('aadhaar.consentDemoTitle')}
            </b>

            <p className="mt-0.5">
              {t('aadhaar.consentDemo')}
            </p>
          </div>

        </div>

        {/* Mandatory consent checkbox */}
        <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm text-ink">

          <input
            type="checkbox"
            checked={ok}
            disabled={busy}
            onChange={(e) => {
              setOk(e.target.checked);
              setError('');
            }}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[#082F59]"
          />

          <span>
            {t('aadhaar.consentCheckbox')}
          </span>

        </label>

        {/* Error message */}
        {error && (
          <p
            role="alert"
            className="mt-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        {/* Continue button */}
        <button
          type="button"
          className="btn mt-5"
          disabled={!ok || busy}
          onClick={next}
        >
          {busy
            ? t('common.loading')
            : t('common.continue')}
        </button>

        {/* Cancel verification */}
        <button
          type="button"
          disabled={busy}
          onClick={() => nav('/profile')}
          className="th-action th-secondary mt-3 w-full"
        >
          {t('aadhaar.cancelVerification')}
        </button>

      </div>
    </div>
  );
}
