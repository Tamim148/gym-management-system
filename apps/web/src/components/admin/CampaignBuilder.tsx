'use client';

import { useState, type FormEvent } from 'react';
import { Megaphone } from 'lucide-react';
import { CampaignDiscountType, type CreateCampaignDto } from '@vintage/shared';
import { apiPost } from '@/lib/api';
import type { BranchItem, CampaignItem } from '@/lib/types';
import { useAction, type Notify } from '@/lib/use-action';
import { Button } from '@/components/ui/Button';
import { FestivalBanner } from '@/components/ui/FestivalBanner';

const DAY_MS = 24 * 60 * 60 * 1000;

const discountLabel = (value: string | number, type: CampaignDiscountType) =>
  `${value}${type === CampaignDiscountType.PERCENTAGE ? '% off' : ' BDT off'}`;

export function CampaignBuilder({
  branches,
  campaigns,
  notify,
  onCreated,
}: {
  branches: BranchItem[];
  campaigns: CampaignItem[];
  notify: Notify;
  onCreated: () => void;
}) {
  const [name, setName] = useState('Pohela Boishakh Iron Offer');
  const [code, setCode] = useState('BOISHAKH15');
  const [type, setType] = useState<CampaignDiscountType>(CampaignDiscountType.PERCENTAGE);
  const [value, setValue] = useState('15');
  const [branchId, setBranchId] = useState('');
  const { pending, run } = useAction(notify);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: CreateCampaignDto = {
      name: name.trim(),
      promoCode: code.trim().toUpperCase(),
      discountType: type,
      discountValue: Number(value),
      branchId: branchId || null,
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * DAY_MS).toISOString(),
      maxRedemptions: 200,
    };
    const ok = await run(
      () => apiPost('/api/billing/campaigns', payload),
      `Campaign ${payload.promoCode} published.`,
      'Unable to create campaign.',
    );
    if (ok !== null) onCreated();
  };

  return (
    <section id="campaigns" className="grid scroll-mt-32 gap-5 lg:grid-cols-12">
      <form onSubmit={submit} className="va-card space-y-4 p-5 lg:col-span-7">
        <h2 className="flex items-center gap-2.5 border-b border-steel pb-3 font-display text-2xl font-bold uppercase">
          <Megaphone className="h-5 w-5 text-crimson" aria-hidden="true" />
          Festival campaigns
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>
            <span className="va-label">Campaign title</span>
            <input className="va-field" required value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            <span className="va-label">Promo code</span>
            <input className="va-field font-mono uppercase" required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
          </label>
          <label>
            <span className="va-label">Discount type</span>
            <select className="va-field" value={type} onChange={(e) => setType(e.target.value as CampaignDiscountType)}>
              <option value={CampaignDiscountType.PERCENTAGE}>Percentage (%)</option>
              <option value={CampaignDiscountType.FIXED_BDT}>Fixed amount (BDT)</option>
            </select>
          </label>
          <label>
            <span className="va-label">Discount value</span>
            <input className="va-field font-bold" type="number" required min={1} value={value} onChange={(e) => setValue(e.target.value)} />
          </label>
        </div>
        <label className="block">
          <span className="va-label">Branch</span>
          <select className="va-field" value={branchId} onChange={(e) => setBranchId(e.target.value)}>
            <option value="">All Dhaka branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.code} · {b.name}</option>
            ))}
          </select>
        </label>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? 'Publishing…' : 'Launch offer'}
        </Button>
        {campaigns.length > 0 ? (
          <ul className="flex flex-wrap gap-2 pt-1">
            {campaigns.map((c) => (
              <li key={c.id} className="rounded-lg border border-oxblood/50 bg-oxblood/15 px-2.5 py-1 text-xs font-semibold">
                <strong>{c.promoCode}</strong> ({discountLabel(c.discountValue, c.discountType)})
              </li>
            ))}
          </ul>
        ) : null}
      </form>

      <div className="va-card flex flex-col gap-4 p-5 lg:col-span-5">
        <p className="text-xs font-bold text-chrome">Preview on member home</p>
        <FestivalBanner title={name || 'Festival offer'} code={code || 'PROMO'} discount={discountLabel(value || 0, type)} />
        <p className="text-xs text-chrome">Shows at the top of the member app in the selected branches.</p>
      </div>
    </section>
  );
}
