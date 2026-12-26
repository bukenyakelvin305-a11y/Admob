import React, { useState } from 'react';
import { CloseIcon, CheckCircleIcon } from './Icons';
import { AdMobRoute } from '../types';
import { usePublisher } from '../PublisherPreferences';
import { PAYOUT_THRESHOLD_USD } from '../utils/currency';

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ open, onClose }) => {
  const [message, setMessage] = useState('');
  const [includeScreenshot, setIncludeScreenshot] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setMessage('');
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/45" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-[440px] bg-white rounded-lg shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-[#5f6368] text-white flex items-center justify-between">
          <h2 className="font-google-sans text-[17px] font-medium">
            Send feedback to Google
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15 cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 flex flex-col items-center text-center">
            <CheckCircleIcon className="w-10 h-10 text-[#188038]" />
            <p className="mt-3 font-google-sans text-[16px] text-[#202124]">
              Thank you for your feedback!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div>
              <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                Describe your feedback
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what prompted this feedback..."
                className="w-full p-3 rounded border border-[#dadce0] text-[14px] text-[#202124] focus:outline-none focus:border-[#1a73e8] resize-none"
              />
            </div>

            <label className="flex items-center gap-2.5 text-[13px] text-[#3c4043] cursor-pointer">
              <input
                type="checkbox"
                checked={includeScreenshot}
                onChange={(e) => setIncludeScreenshot(e.target.checked)}
                className="accent-[#1a73e8]"
              />
              <span>Include current page screenshot and account info</span>
            </label>

            <p className="text-[11px] leading-relaxed text-[#5f6368]">
              Please don&apos;t include sensitive personal information. Feedback helps improve Google AdMob.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded text-[14px] font-medium text-[#5f6368] hover:bg-[#f1f3f4] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[14px] font-medium cursor-pointer"
              >
                Send
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

interface LearnMoreModalProps {
  open: boolean;
  onClose: () => void;
  onGoToPayments: (route: AdMobRoute) => void;
}

export const LearnMoreModal: React.FC<LearnMoreModalProps> = ({
  open,
  onClose,
  onGoToPayments,
}) => {
  const { preferences, money } = usePublisher();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/45" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-[520px] bg-white rounded-lg shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#e8eaed] flex items-center justify-between">
          <h2 className="font-google-sans text-[18px] text-[#202124]">
            Google AdMob Help Center
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#f1f3f4] cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-3.5 text-[14px] leading-relaxed text-[#3c4043]">
          <p>
            Your Google AdMob account (<strong className="text-[#202124] font-medium wrap-anywhere">{preferences.email}</strong>) is approved and actively serving ads.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-[#5f6368]">
            <li>
              <strong className="text-[#202124] font-medium">Football live scores</strong> is approved and serving its active <strong className="text-[#202124] font-medium">Banner</strong> ad unit.
            </li>
            <li>
              Automatic monthly payouts are sent to your primary verified bank account once finalized earnings reach {money.formatCurrency(PAYOUT_THRESHOLD_USD)}.
            </li>
            <li>
              Monitor daily earnings, requests, impressions, match rate, and eCPM in <strong className="text-[#202124] font-medium">Reports</strong>.
            </li>
          </ul>
        </div>

        <div className="px-6 py-3.5 border-t border-[#e8eaed] flex items-center justify-end gap-3 bg-[#f8f9fa]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded text-[14px] font-medium text-[#5f6368] hover:bg-[#e8eaed] cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToPayments('payments');
            }}
            className="px-5 py-2 rounded bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[14px] font-medium cursor-pointer"
          >
            View payments
          </button>
        </div>
      </div>
    </div>
  );
};

interface LegalModalProps {
  type: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ type, onClose }) => {
  if (!type) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/45" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-[500px] bg-white rounded-lg shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#e8eaed] flex items-center justify-between">
          <h2 className="font-google-sans text-[18px] text-[#202124]">
            {type === 'privacy' ? 'Google Privacy Policy' : 'Google AdMob Terms of Service'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#f1f3f4] cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="px-6 py-5 text-[14px] leading-relaxed text-[#5f6368] space-y-3">
          {type === 'privacy' ? (
            <>
              <p>
                This static Google AdMob v2 dashboard replica runs entirely in your browser with no external login or data transmission.
              </p>
              <p>
                Your profile picture, account details, preferences, demo apps, ad units, and publisher metrics are saved in this browser. Payment profile edits only last for the current session.
              </p>
            </>
          ) : (
            <>
              <p>
                Google AdMob publishers agree to comply with the Google AdSense Online Terms of Service and AdMob Program Policies when monetizing mobile applications.
              </p>
              <p>
                © 2026 Google — Static interface recreation starting from /v2/home.
              </p>
            </>
          )}
        </div>
        <div className="px-6 py-3.5 border-t border-[#e8eaed] flex justify-end bg-[#f8f9fa]">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[14px] font-medium cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
