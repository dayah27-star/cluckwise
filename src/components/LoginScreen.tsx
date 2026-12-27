import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { CheckCircle2, Eye, History, Stethoscope } from 'lucide-react';
import { APP_BRANDING } from '../config/branding';
import { signInWithGoogle } from '../lib/firebase';
import { BrandMark } from './BrandMark';

interface LoginScreenProps {
  largeText: boolean;
  onToggleLargeText: () => void;
  externalError?: string | null;
  onClearExternalError?: () => void;
  onSignedIn?: (user: User) => Promise<void>;
}

function formatSignInError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const codeMatch = raw.match(/auth\/[a-z0-9-]+/i);
  const code = codeMatch ? codeMatch[0].toLowerCase() : '';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  if (code === 'auth/popup-closed-by-user') {
    return 'Sign-in window was closed before finishing. Tap the green button again when ready.';
  }
  if (code === 'auth/cancelled-popup-request') {
    return 'Another sign-in window is already open or was interrupted. Please tap the green button once and wait.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Pop-up was blocked by your phone browser. Please allow pop-ups, or open this link directly in Safari or Chrome instead of WhatsApp/social app browsers. (auth/popup-blocked)';
  }
  if (code === 'auth/unauthorized-domain') {
    return `This domain (${host || 'current site'}) is not authorized in Firebase yet. Add "${host || 'your Vercel domain'}" under Firebase Console -> Authentication -> Settings -> Authorized domains. (auth/unauthorized-domain)`;
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Google sign-in is not enabled in Firebase Console -> Authentication -> Sign-in method. (auth/operation-not-allowed)';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while connecting to Google Sign-In. Check your mobile internet, VPN, or ad-blocker and try again. (auth/network-request-failed)';
  }

  return code
    ? `Could not sign in right now (${code}). Please try again or open the link in Chrome/Safari.`
    : 'Could not sign in right now. Please try again in a moment.';
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  largeText,
  onToggleLargeText,
  externalError,
  onClearExternalError,
  onSignedIn,
}) => {
  const [signingIn, setSigningIn] = useState(false);
  const [slowSignIn, setSlowSignIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const displayError = externalError || errorMsg;

  useEffect(() => {
    if (externalError) {
      setSigningIn(false);
      setSlowSignIn(false);
    }
  }, [externalError]);

  useEffect(() => {
    if (!signingIn) {
      setSlowSignIn(false);
      return;
    }
    const timer = window.setTimeout(() => setSlowSignIn(true), 10000);
    return () => window.clearTimeout(timer);
  }, [signingIn]);

  const handleLogin = async () => {
    setSigningIn(true);
    setSlowSignIn(false);
    setErrorMsg(null);
    onClearExternalError?.();
    try {
      const user = await signInWithGoogle();
      if (onSignedIn) {
        await onSignedIn(user);
      }
    } catch (err) {
      setErrorMsg(formatSignInError(err));
    } finally {
      setSigningIn(false);
      setSlowSignIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col">
      {/* Minimal Header */}
      <header className="bg-white border-b border-[#DCE4DE] px-6 py-4 flex items-center justify-between gap-8">
        <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
          <div className="w-9 h-9 rounded-xl bg-[#133F29] flex items-center justify-center p-1">
            <BrandMark className="w-7 h-7" />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#14231B] font-display">
            {APP_BRANDING.appName}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleLargeText}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            largeText
              ? 'bg-[#195E3B] text-white border-[#195E3B]'
              : 'bg-white text-[#14231B] border-[#CBD6CE] hover:bg-[#F2F6F3]'
          }`}
          aria-pressed={largeText}
        >
          <Eye className="w-4 h-4" />
          <span>{largeText ? 'Large Text: On' : 'Make Text Larger'}</span>
        </button>
      </header>

      {/* Main Split Content */}
      <main className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="max-w-5xl w-full bg-white border border-[#DCE4DE] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Login Column */}
          <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#195E3B] mb-3">
              {APP_BRANDING.tagline}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#14231B] tracking-tight mb-4 [text-wrap:balance]">
              Log In or Sign Up with Google
            </h1>
            <p className="text-base sm:text-lg text-[#43564B] leading-relaxed mb-7">
              New farmers can sign up in one tap, and returning users can log straight in to view their saved diagnosis history.
            </p>

            <div className="space-y-3.5 mb-8">
              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-6 h-6 text-[#195E3B] shrink-0 mt-0.5" />
                <p className="text-base text-[#23372C]">
                  <strong>Picture-based symptom guide</strong> — easy to match eyes, comb, droppings, and posture.
                </p>
              </div>
              <div className="flex items-start gap-3.5">
                <Stethoscope className="w-6 h-6 text-[#195E3B] shrink-0 mt-0.5" />
                <p className="text-base text-[#23372C]">
                  <strong>Clear care instructions</strong> — plain advice for 12 common poultry diseases.
                </p>
              </div>
              <div className="flex items-start gap-3.5">
                <History className="w-6 h-6 text-[#195E3B] shrink-0 mt-0.5" />
                <p className="text-base text-[#23372C]">
                  <strong>Personal diagnosis history</strong> — automatically saved to your account.
                </p>
              </div>
            </div>

            {displayError && (
              <div
                role="alert"
                className="mb-5 p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-base font-medium"
              >
                {displayError}
              </div>
            )}

            <button
              type="button"
              onClick={handleLogin}
              disabled={signingIn}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-7 py-4 bg-[#195E3B] hover:bg-[#134A2E] disabled:opacity-60 text-white text-lg font-semibold rounded-xl transition-colors cursor-pointer min-h-[56px]"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#FFFFFF"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span>{signingIn ? 'Signing in...' : 'Continue with Google (Login / Sign Up)'}</span>
            </button>

            {signingIn && slowSignIn && (
              <p className="mt-3 text-sm text-[#43564B]">
                Taking a while? Check if a Google pop-up window opened or was blocked, or{' '}
                <button
                  type="button"
                  onClick={() => {
                    setSigningIn(false);
                    setSlowSignIn(false);
                  }}
                  className="font-semibold text-[#195E3B] underline hover:no-underline cursor-pointer"
                >
                  tap here to reset
                </button>
                .
              </p>
            )}
          </div>

          {/* Right Photo Column */}
          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#E9EFEA]">
            {!imgError ? (
              <img
                src={APP_BRANDING.heroImage}
                alt="Healthy brown laying hen in morning farm light"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8 text-center bg-[#133F29] text-white">
                <div>
                  <BrandMark className="w-16 h-16 mx-auto mb-3" />
                  <p className="text-lg font-semibold">{APP_BRANDING.appName}</p>
                </div>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D2E1D]/75 via-[#0D2E1D]/15 to-transparent flex items-end p-6">
              <div className="text-white">
                <p className="text-sm font-semibold opacity-90">Easy to Read · Picture Guided</p>
                <p className="text-lg font-bold mt-0.5">Designed for Everyday Poultry Care</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
