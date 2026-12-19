import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, getApiErrorMessage } from '../lib/api';
import { useStore } from '../context/StoreContext';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: Record<string, string | number>
          ) => void;
        };
      };
    };
  }
}

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.google?.accounts?.id) return Promise.resolve();

  const existing = document.querySelector<HTMLScriptElement>(
    `script[src="${GSI_SCRIPT_SRC}"]`
  );
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google SDK')), {
        once: true,
      });
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Sign-In script'));
    document.head.appendChild(script);
  });
}

export function GoogleSignInButton() {
  const { loginUser, showToast } = useStore();
  const navigate = useNavigate();
  const buttonHostRef = useRef<HTMLDivElement>(null);

  const [clientId, setClientId] = useState<string>(
    () => (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
  );
  const [checkingConfig, setCheckingConfig] = useState<boolean>(!import.meta.env.VITE_GOOGLE_CLIENT_ID);
  const [sdkReady, setSdkReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (clientId) {
      setCheckingConfig(false);
      return;
    }

    let cancelled = false;
    api
      .get('/auth/google/status')
      .then((res) => {
        if (cancelled) return;
        if (res.data?.configured && typeof res.data.clientId === 'string') {
          setClientId(res.data.clientId);
        }
      })
      .catch(() => {
        // Ignore status check error; fallback UI will show setup notice on click
      })
      .finally(() => {
        if (!cancelled) setCheckingConfig(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clientId]);

  useEffect(() => {
    if (!clientId || !buttonHostRef.current) return;

    let cancelled = false;
    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled || !window.google?.accounts?.id || !buttonHostRef.current) return;
        buttonHostRef.current.innerHTML = '';
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (!response.credential) {
              setNotice('Google sign-in did not return an ID token. Please try again.');
              return;
            }
            setNotice('');
            setSubmitting(true);
            try {
              const res = await api.post('/auth/google', { credential: response.credential });
              await loginUser(res.data.user, res.data.token);
              showToast(`Welcome, ${res.data.user.name}`);
              navigate(res.data.user.role === 'CUSTOMER' ? '/account' : '/admin');
            } catch (err) {
              setNotice(getApiErrorMessage(err, 'Google Sign-In failed.'));
            } finally {
              setSubmitting(false);
            }
          },
        });
        window.google.accounts.id.renderButton(buttonHostRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          width: 360,
        });
        setSdkReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          setSdkReady(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, loginUser, navigate, showToast]);

  return (
    <div className="space-y-2.5">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#E3D9C8]" />
        <span className="shrink mx-3 text-[11px] uppercase tracking-wider text-[#8E8278] font-medium">
          or
        </span>
        <div className="flex-grow border-t border-[#E3D9C8]" />
      </div>

      {clientId ? (
        <div className="flex flex-col items-center">
          <div
            ref={buttonHostRef}
            className={`w-full flex justify-center min-h-[42px] ${submitting ? 'opacity-60 pointer-events-none' : ''}`}
          />
          {!sdkReady && !checkingConfig && (
            <p className="text-[11px] text-[#6E6259] text-center mt-1">
              Loading Google Sign-In...
            </p>
          )}
        </div>
      ) : (
        <button
          type="button"
          disabled={checkingConfig}
          onClick={() =>
            setNotice(
              'Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID (backend) and VITE_GOOGLE_CLIENT_ID (frontend) from Google Cloud Console.'
            )
          }
          className="w-full py-2.5 px-4 rounded-full bg-white border border-[#D8CDBE] hover:border-[#B5945B] hover:bg-[#FAF7F2] text-sm font-medium text-[#1F1A17] inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          Continue with Google
        </button>
      )}

      {notice && (
        <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E3D9C8] text-[11px] text-[#6E6259] text-center">
          {notice}
        </div>
      )}
    </div>
  );
}
