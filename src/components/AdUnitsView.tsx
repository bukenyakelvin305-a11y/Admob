import { useRef, useState, type FormEvent } from 'react';
import type { AdMobAdUnit, AdMobApp } from '../types';
import { PUBLISHER_ID } from '../utils/publisherData';
import { AddIcon, CheckCircleIcon, ContentCopyIcon, FootballAppIcon } from './Icons';

interface AdUnitsViewProps {
  apps: AdMobApp[];
  onAddUnit: (appId: string, unit: AdMobAdUnit) => void;
}

const formats: AdMobAdUnit['format'][] = ['Banner', 'Interstitial', 'Rewarded', 'Native advanced', 'App open'];

function AdUnitId({ value }: { value: string }) {
  const text = useRef<HTMLElement>(null);
  const [notice, setNotice] = useState('');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setNotice('Copied');
    } catch {
      if (text.current) window.getSelection()?.selectAllChildren(text.current);
      setNotice('Select Copy to copy the ID');
    }
    window.setTimeout(() => setNotice(''), 2000);
  };

  return (
    <div className="relative flex min-w-0 items-center gap-1.5 text-[#5f6368]">
      <code ref={text} className="select-all break-all text-[11px] sm:text-[12px]">{value}</code>
      <button type="button" title="Copy ad unit ID" aria-label="Copy ad unit ID" onClick={copy}
        className="shrink-0 cursor-pointer rounded-full p-1.5 hover:bg-[#e8f0fe] hover:text-[#1a73e8]">
        <ContentCopyIcon />
      </button>
      {notice && (
        <span role="status" className="absolute bottom-full right-0 rounded bg-[#3c4043] px-2 py-1 text-[12px] text-white">
          {notice}
        </span>
      )}
    </div>
  );
}

export function AdUnitsPanel({ app, standalone = false }: { app: AdMobApp; standalone?: boolean }) {
  const count = app.adUnits.length;
  return (
    <section aria-label={`Ad units for ${app.name}`} className="admob-card overflow-hidden">
      <div className="flex items-center gap-3 border-b border-[#e8eaed] px-4 py-4 sm:px-6">
        {standalone && app.id === 'app-football-live-scores' && <FootballAppIcon className="size-9 shrink-0" />}
        <div className="min-w-0 flex-1">
          <h2 className="font-google-sans break-words text-[18px]">
            {!standalone && 'Ad units for '}{app.name}
          </h2>
          <p className="mt-0.5 break-all text-[12px] text-[#5f6368]">{app.packageName || app.appId}</p>
        </div>
        <span className="text-[13px] text-[#5f6368]">{count} {count === 1 ? 'ad unit' : 'ad units'}</span>
      </div>
      <div className="admob-table-scroll">
        <table className="w-full text-left text-[13px] sm:min-w-[690px]">
          <thead className="border-b border-[#dadce0] text-[#3c4043] max-sm:hidden">
            <tr>
              <th className="py-3 pl-6 font-medium">Ad unit</th>
              <th className="w-[18%] py-3 font-medium">Ad format</th>
              <th className="w-[42%] min-w-[318px] py-3 font-medium">Ad unit ID</th>
              <th className="w-[15%] py-3 pr-6 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e8eaed] max-sm:block">
            {app.adUnits.map(unit => (
              <tr key={unit.id} className="hover:bg-[#f8f9fa] max-sm:grid max-sm:grid-cols-[1fr_auto_auto] max-sm:items-center max-sm:gap-2 max-sm:p-4">
                <td className="break-all font-medium sm:py-4 sm:pl-6 sm:pr-3">{unit.name}</td>
                <td>
                  <span className="rounded bg-[#e8f0fe] px-2.5 py-0.5 text-[12px] font-medium text-[#1967d2]">
                    {unit.format}
                  </span>
                </td>
                <td className="max-sm:col-span-full max-sm:row-start-2"><AdUnitId value={unit.adUnitId} /></td>
                <td>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
                    unit.status === 'Active' ? 'bg-[#e6f4ea] text-[#137333]' : 'bg-[#f1f3f4] text-[#5f6368]'
                  }`}>
                    {unit.status === 'Active' && <CheckCircleIcon className="size-3.5" />}
                    {unit.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!count && <p className="py-8 text-center text-[13px] text-[#5f6368]">No ad units created for this app yet.</p>}
      </div>
    </section>
  );
}

export function AdUnitsView({ apps, onAddUnit }: AdUnitsViewProps) {
  const [selectedId, setSelectedId] = useState(apps[0].id);
  const app = apps.find(item => item.id === selectedId) ?? apps[0];
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState('');

  const createUnit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get('name')).trim();
    if (!name) return setError('Enter an ad unit name.');
    if (app.adUnits.some(unit => unit.name.toLowerCase() === name.toLowerCase())) {
      return setError('This app already has an ad unit with that name.');
    }
    const suffix = Math.floor(1_000_000_000 + Math.random() * 9_000_000_000);
    onAddUnit(app.id, {
      id: `adunit-${suffix}`,
      adUnitId: `ca-app-${PUBLISHER_ID}/${suffix}`,
      name,
      format: fields.get('format') as AdMobAdUnit['format'],
      status: 'Active',
      createdAt: new Date().toLocaleDateString('en-US', { dateStyle: 'medium' }),
    });
    dialog.current?.close();
  };

  return (
    <div className="px-2 pb-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1120px]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-4 pt-5 sm:px-0">
          <h1 className="font-google-sans text-[23px] sm:text-[24px]">Ad units</h1>
          <button type="button" onClick={() => dialog.current?.showModal()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[#1a73e8] px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#1765cc]">
            <AddIcon className="size-4" /> Add ad unit
          </button>
        </div>
        {apps.length > 1 && (
          <select value={app.id} onChange={event => setSelectedId(event.target.value)} aria-label="App"
            className="mb-4 h-10 max-w-full cursor-pointer rounded border border-[#80868b] bg-white px-3 text-[14px]">
            {apps.map(item => <option key={item.id} value={item.id}>{item.name} ({item.platform})</option>)}
          </select>
        )}
        <AdUnitsPanel app={app} standalone />
      </div>

      <dialog ref={dialog} aria-labelledby="unit-title" className="m-auto w-[calc(100%-32px)] max-w-[440px] rounded-lg bg-white text-[#202124] shadow-2xl backdrop:bg-black/40"
        onClose={event => {
          event.currentTarget.querySelector('form')?.reset();
          setError('');
        }}>
        <form onSubmit={createUnit} className="space-y-5 p-6 text-[14px]">
          <div>
            <h2 id="unit-title" className="font-google-sans text-xl">Add ad unit</h2>
            <p className="mt-1 break-words text-[#5f6368]">{app.name} ({app.platform})</p>
          </div>
          <label className="block">Ad format
            <select name="format" className="mt-1.5 block h-11 w-full cursor-pointer rounded border border-[#80868b] px-3 focus:outline-[#1a73e8]">
              {formats.map(format => <option key={format}>{format}</option>)}
            </select>
          </label>
          <label className="block">Ad unit name
            <input required name="name" maxLength={80} onChange={() => setError('')} autoComplete="off"
              className="mt-1.5 block h-11 w-full rounded border border-[#80868b] px-3 focus:outline-[#1a73e8]" />
            {error && <span role="alert" className="mt-1 block text-[12px] text-[#c5221f]">{error}</span>}
          </label>
          <div className="flex justify-end gap-2 font-medium">
            <button type="button" onClick={() => dialog.current?.close()} className="cursor-pointer rounded px-4 py-2 text-[#1a73e8] hover:bg-[#f1f6fe]">Cancel</button>
            <button type="submit" className="cursor-pointer rounded bg-[#1a73e8] px-4 py-2 text-white hover:bg-[#1765cc]">Create ad unit</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}