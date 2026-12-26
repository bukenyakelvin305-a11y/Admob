import { useRef, useState, type ChangeEvent } from 'react';
import { usePublisher } from '../PublisherPreferences';
import { currencies, type CurrencyCode } from '../utils/currency';
import { AccountAvatar } from './Icons';

// Store a small, square copy in the browser, not the original file or its metadata.
async function preparePhoto(file: File) {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Choose an image smaller than 10 MB.');

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    const side = Math.min(width, height);
    const size = Math.min(480, side);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d');
    if (!context || !side) throw new Error();
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, (width - side) / 2, (height - side) / 2, side, side, 0, 0, size, size);
    return canvas.toDataURL('image/webp', 0.95);
  } catch {
    throw new Error('This image could not be opened. Try a JPG, PNG or WebP file.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

const fieldClass = 'mt-1.5 block h-10 w-full scroll-mt-[230px] rounded border border-[#80868b] bg-white px-3 text-[14px] font-normal text-[#202124] outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8] aria-invalid:border-[#c5221f]';

export function PublisherProfile() {
  const { preferences, updatePreferences, storageError } = usePublisher();
  const [name, setName] = useState(preferences.displayName);
  const [emailError, setEmailError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const changePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    event.currentTarget.value = '';
    setPhotoError('');
    setBusy(true);
    try {
      const photo = await preparePhoto(file);
      updatePreferences({ photo });
    } catch (error) {
      setPhotoError((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="admob-card" aria-labelledby="account-heading">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-[#e8eaed] px-4 py-4 sm:px-6">
        <h2 id="account-heading" className="font-google-sans text-[18px]">Account and currency</h2>
        <p role="status" className={`text-[13px] ${storageError ? 'text-[#c5221f]' : 'text-[#5f6368]'}`}>
          {storageError ? 'Browser storage unavailable. Changes will only last for this session.' : 'Changes are saved automatically in this browser.'}
        </p>
      </div>
      <div className="grid items-start gap-5 p-4 text-[13px] font-medium text-[#3c4043] sm:grid-cols-2 sm:p-6 xl:grid-cols-[auto_1fr_1.25fr_1fr]">
        <div className="flex items-center gap-3 xl:pr-2">
          <label htmlFor="profile-picture" className="cursor-pointer rounded-full transition-shadow hover:ring-4 hover:ring-[#e8f0fe]">
            <AccountAvatar photo={preferences.photo} className="size-[68px]" />
          </label>
          <div className="flex flex-col items-start">
            <input id="profile-picture" ref={fileInput} type="file" accept="image/*" aria-label="Profile picture" disabled={busy} hidden onChange={changePhoto} />
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInput.current?.click()}
              className="cursor-pointer py-1 text-[14px] text-[#1a73e8] hover:underline disabled:opacity-60"
            >
              {busy ? 'Loading...' : 'Change picture'}
            </button>
            {preferences.photo ? (
              <button type="button" disabled={busy} onClick={() => { setPhotoError(''); updatePreferences({ photo: null }); }}
                className="cursor-pointer py-1 text-[#5f6368] hover:underline">Restore default</button>
            ) : <span className="text-[12px] font-normal text-[#5f6368]">Up to 10 MB</span>}
          </div>
        </div>
        <div className="min-w-0">
          <label htmlFor="account-name">Account name</label>
          <input id="account-name" type="text" required maxLength={80} value={name} autoComplete="off" className={fieldClass}
            aria-invalid={!name.trim()}
            aria-describedby={!name.trim() ? 'name-error' : undefined}
            onChange={event => {
              const value = event.target.value;
              setName(value);
              if (value.trim()) updatePreferences({ displayName: value.trim() });
            }}
            onBlur={() => setName(name.trim())}
          />
          {!name.trim() && <span id="name-error" className="mt-1 block text-[12px] text-[#c5221f]">Enter an account name.</span>}
        </div>
        <div className="min-w-0">
          <label htmlFor="account-email">Account email</label>
          <input id="account-email" type="email" required pattern=".+@.+[.].+" maxLength={254}
            defaultValue={preferences.email} autoComplete="off" spellCheck={false} className={fieldClass}
            aria-invalid={emailError}
            aria-describedby={emailError ? 'email-error' : undefined}
            onChange={event => {
              const { validity, value } = event.currentTarget;
              setEmailError(!validity.valid);
              if (validity.valid) updatePreferences({ email: value.trim() });
            }}
          />
          {emailError && <span id="email-error" className="mt-1 block text-[12px] text-[#c5221f]">Enter a valid email address.</span>}
        </div>
        <div className="min-w-0">
          <label htmlFor="publisher-currency">Reporting currency</label>
          <select id="publisher-currency" className={`${fieldClass} cursor-pointer`} value={preferences.currency}
            onChange={event => updatePreferences({ currency: event.target.value as CurrencyCode })}>
            {Object.values(currencies).map(currency => (
              <option key={currency.code} value={currency.code}>{currency.code} - {currency.name}</option>
            ))}
          </select>
          <p className="mt-1.5 text-[12px] font-normal text-[#5f6368]">$1 = {currencies.UGX.formatCurrency(1)}</p>
        </div>
      </div>
      {photoError && <p role="alert" className="px-4 pb-4 text-[13px] text-[#c5221f] sm:px-6">{photoError}</p>}
    </section>
  );
}