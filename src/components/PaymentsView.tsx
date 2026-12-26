import React, { useState } from 'react';
import { AccountBalanceIcon, CheckCircleIcon } from './Icons';
import { AdMobRoute, PaymentProfile, PublisherDataState } from '../types';
import { usePublisher } from '../PublisherPreferences';
import { PAYOUT_THRESHOLD_USD } from '../utils/currency';

interface PaymentsViewProps {
  paymentProfile: PaymentProfile;
  publisherData: PublisherDataState;
  onSavePaymentProfile: (profile: PaymentProfile) => void;
  onNavigate: (route: AdMobRoute) => void;
}

export const PaymentsView: React.FC<PaymentsViewProps> = ({
  paymentProfile,
  publisherData,
  onSavePaymentProfile,
  onNavigate,
}) => {
  const [form, setForm] = useState<PaymentProfile>(paymentProfile);
  const [editingProfile, setEditingProfile] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const { money: { formatCurrency } } = usePublisher();
  const unpaidBalance = publisherData.totalEarnings.thisMonthSoFar;
  const lastPayout = publisherData.totalEarnings.lastMonth;
  const threshold = PAYOUT_THRESHOLD_USD;
  const pctReached = Math.min(100, Math.round((unpaidBalance / threshold) * 100));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.addressLine1.trim() || !form.city.trim()) {
      return;
    }
    onSavePaymentProfile({ ...form, completed: true });
    setEditingProfile(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f8f9fa]">
      <div className="sticky top-[60px] sm:top-[64px] z-30 bg-[#f8f9fa] px-5 sm:px-6 lg:px-8 pt-5 pb-4">
        <div className="max-w-[960px] mx-auto">
          <h1 className="font-google-sans text-[23px] sm:text-[24px] font-normal text-[#202124]">
            Payments
          </h1>
        </div>
      </div>

      <div className="px-2 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-[960px] mx-auto space-y-4">
          {/* Earnings Balance & Threshold Card */}
          <section className="admob-card p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <p className="text-[13px] text-[#5f6368]">Your earnings</p>
                <p className="metric-value mt-1 text-[clamp(23px,7vw,32px)] text-[#202124]">
                  {formatCurrency(unpaidBalance)}
                </p>
              </div>
              <p className="text-[13px] text-[#5f6368]">
                Paid monthly if total is at least {formatCurrency(threshold)} (your payout threshold)
              </p>
            </div>
            <div className="mt-4">
              <div className="w-full h-2 rounded-full bg-[#e8eaed] overflow-hidden">
                <div
                  className="h-full bg-[#1a73e8] transition-all duration-300"
                  style={{ width: `${pctReached}%` }}
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 items-center justify-between text-[12px] text-[#5f6368]">
                <span>{pctReached}% of payment threshold reached</span>
                <span>Threshold: {formatCurrency(threshold)}</span>
              </div>
            </div>
            <div className="mt-4 pt-3.5 border-t border-[#e8eaed] flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#5f6368]">
              <span>Last automatic payment (Last month)</span>
              <span className="font-medium text-[#202124] tabular-nums">
                {formatCurrency(lastPayout)}
              </span>
            </div>
          </section>

          {/* How You Get Paid — Added Payment Method Card */}
          <section className="admob-card overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-[#e8eaed] flex items-center justify-between gap-3">
              <h2 className="font-google-sans text-[18px] font-normal text-[#202124]">
                How you get paid
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e6f4ea] text-[#137333] text-[12px] font-medium">
                <CheckCircleIcon className="w-3.5 h-3.5" />
                Verified
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-lg bg-[#e8f0fe] text-[#1a73e8] flex items-center justify-center shrink-0">
                  <AccountBalanceIcon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[15px] font-medium text-[#202124]">
                      {paymentProfile.paymentMethodLabel} •••• {paymentProfile.paymentMethodLast4}
                    </p>
                    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#e8f0fe] text-[#1967d2]">
                      Primary
                    </span>
                  </div>
                  <p className="text-[13px] text-[#5f6368] mt-1 wrap-anywhere">
                    {paymentProfile.fullName} · {paymentProfile.email}
                  </p>
                  <p className="text-[12px] text-[#5f6368] mt-1">
                    Automatic monthly payments active
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Payment Profile & Settings Card */}
          <section className="admob-card overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-[#e8eaed] flex items-center justify-between gap-3">
              <div>
                <h2 className="font-google-sans text-[18px] font-normal text-[#202124]">
                  Settings
                </h2>
                <p className="text-[13px] text-[#5f6368] mt-0.5 wrap-anywhere">
                  Payment profile linked to {paymentProfile.email}
                </p>
              </div>
              {!editingProfile && (
                <button
                  type="button"
                  onClick={() => setEditingProfile(true)}
                  className="text-[14px] font-medium text-[#1a73e8] hover:bg-[#f1f6fe] px-3 py-1.5 rounded transition-colors cursor-pointer"
                >
                  Manage settings
                </button>
              )}
            </div>

            {!editingProfile ? (
              <div className="divide-y divide-[#e8eaed] text-[14px]">
                <div className="px-5 sm:px-6 py-3.5 flex flex-wrap justify-between gap-2">
                  <span className="text-[#5f6368]">Account type</span>
                  <span className="text-[#202124] font-medium">
                    {paymentProfile.accountType}
                  </span>
                </div>
                <div className="px-5 sm:px-6 py-3.5 flex flex-wrap justify-between gap-2">
                  <span className="text-[#5f6368]">Name and address</span>
                  <span className="text-[#202124] text-right wrap-anywhere">
                    {paymentProfile.fullName}, {paymentProfile.addressLine1}
                    {paymentProfile.addressLine2 ? `, ${paymentProfile.addressLine2}` : ''},{' '}
                    {paymentProfile.city}, {paymentProfile.state} {paymentProfile.postalCode},{' '}
                    {paymentProfile.country}
                  </span>
                </div>
                <div className="px-5 sm:px-6 py-3.5 flex flex-wrap justify-between gap-2">
                  <span className="text-[#5f6368]">Payments contact</span>
                  <span className="text-[#202124] font-medium wrap-anywhere">{paymentProfile.email}</span>
                </div>
                {savedNotice && (
                  <div className="px-5 sm:px-6 py-3 bg-[#e6f4ea] text-[#137333] text-[13px] font-medium">
                    Payment settings updated.
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                      Account type
                    </label>
                    <select
                      value={form.accountType}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          accountType: e.target.value as 'Individual' | 'Business',
                        })
                      }
                      className="w-full h-11 px-3 rounded-[4px] border border-[#80868b] bg-white text-[14px] text-[#202124] focus:outline-none focus:border-[#1a73e8]"
                    >
                      <option value="Individual">Individual</option>
                      <option value="Business">Business</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                      Country / Territory
                    </label>
                    <select
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                      className="w-full h-11 px-3 rounded-[4px] border border-[#80868b] bg-white text-[14px] text-[#202124] focus:outline-none focus:border-[#1a73e8]"
                    >
                      <option value="United States">United States</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Canada">Canada</option>
                      <option value="Germany">Germany</option>
                      <option value="India">India</option>
                      <option value="Australia">Australia</option>
                      <option value="Japan">Japan</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] focus:outline-none focus:border-[#1a73e8]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                      Address line 1 *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.addressLine1}
                      onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
                      className="w-full h-11 px-3.5 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] focus:outline-none focus:border-[#1a73e8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                      Address line 2
                    </label>
                    <input
                      type="text"
                      value={form.addressLine2}
                      onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
                      className="w-full h-11 px-3.5 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] focus:outline-none focus:border-[#1a73e8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full h-11 px-3.5 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] focus:outline-none focus:border-[#1a73e8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                      State / Province
                    </label>
                    <input
                      type="text"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      className="w-full h-11 px-3.5 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] focus:outline-none focus:border-[#1a73e8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                      Postal code
                    </label>
                    <input
                      type="text"
                      value={form.postalCode}
                      onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                      className="w-full h-11 px-3.5 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] focus:outline-none focus:border-[#1a73e8]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-[4px] bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[14px] font-medium transition-colors cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setForm(paymentProfile);
                      setEditingProfile(false);
                    }}
                    className="px-4 py-2.5 rounded-[4px] text-[#5f6368] hover:bg-[#f1f3f4] text-[14px] font-medium transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="px-4 py-2.5 rounded-[4px] text-[#1a73e8] hover:bg-[#f1f6fe] text-[14px] font-medium transition-colors cursor-pointer"
                  >
                    Back to Home
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
