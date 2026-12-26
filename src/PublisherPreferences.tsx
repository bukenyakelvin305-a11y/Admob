import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { currencies, type CurrencyCode } from './utils/currency';

interface Preferences {
  displayName: string;
  email: string;
  photo: string | null;
  currency: CurrencyCode;
  compareReports: boolean;
  compactTables: boolean;
}

const defaults: Preferences = {
  displayName: 'AdMob Giants',
  email: 'admobgiants@gmail.com',
  photo: null,
  currency: 'USD',
  compareReports: false,
  compactTables: false,
};

// Separate from metrics so zeroing or restoring a report never resets the profile.
const storageKey = 'admob_v2_preferences_v1';

function loadPreferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (!saved) return defaults;
    return {
      displayName: typeof saved.displayName === 'string' && saved.displayName.trim() ? saved.displayName.trim() : defaults.displayName,
      email: typeof saved.email === 'string' && saved.email.trim() ? saved.email.trim() : defaults.email,
      photo: typeof saved.photo === 'string' && /^data:image\/(png|jpeg|webp);base64,/.test(saved.photo) ? saved.photo : null,
      currency: saved.currency === 'UGX' ? 'UGX' : 'USD',
      compareReports: saved.compareReports === true,
      compactTables: saved.compactTables === true,
    };
  } catch {
    return defaults;
  }
}

const PublisherContext = createContext<{
  preferences: Preferences;
  updatePreferences: (changes: Partial<Preferences>) => void;
  storageError: boolean;
} | null>(null);

export function PublisherProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(loadPreferences);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [preferences]);

  const updatePreferences = (changes: Partial<Preferences>) => {
    setPreferences(current => ({ ...current, ...changes }));
  };

  return (
    <PublisherContext.Provider value={{ preferences, updatePreferences, storageError }}>
      {children}
    </PublisherContext.Provider>
  );
}

export function usePublisher() {
  const context = useContext(PublisherContext);
  if (!context) throw new Error('PublisherProvider is missing');
  return { ...context, money: currencies[context.preferences.currency] };
}