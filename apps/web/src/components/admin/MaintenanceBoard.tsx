'use client';

import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Printer, QrCode, Wrench } from 'lucide-react';
import { EquipmentStatus, TicketStatus, type UpdateTicketStatusDto } from '@vintage/shared';
import { apiPatch } from '@/lib/api';
import type { EquipmentAssetItem, MaintenanceTicketItem } from '@/lib/types';
import { useAction, type Notify } from '@/lib/use-action';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EquipmentStatusBadge } from '@/components/ui/StatusBadge';

const COLUMNS = [
  { status: TicketStatus.OPEN, label: 'Open', rule: 'border-access-denied/60' },
  { status: TicketStatus.IN_PROGRESS, label: 'In progress', rule: 'border-amber-500/60' },
  { status: TicketStatus.RESOLVED, label: 'Resolved', rule: 'border-emerald-500/60' },
] as const;

// Moving a ticket also sets the machine's status, so trainers see it on the floor.
const EQUIPMENT_FOR: Record<TicketStatus, EquipmentStatus> = {
  [TicketStatus.OPEN]: EquipmentStatus.OUT_OF_ORDER,
  [TicketStatus.IN_PROGRESS]: EquipmentStatus.UNDER_MAINTENANCE,
  [TicketStatus.RESOLVED]: EquipmentStatus.OPERATIONAL,
};

export function MaintenanceBoard({
  equipment,
  tickets,
  notify,
  onChanged,
}: {
  equipment: EquipmentAssetItem[];
  tickets: MaintenanceTicketItem[];
  notify: Notify;
  onChanged: () => void;
}) {
  const [qrAsset, setQrAsset] = useState<EquipmentAssetItem | null>(null);
  const { pending, run } = useAction(notify);

  const move = async (ticket: MaintenanceTicketItem, status: TicketStatus) => {
    const payload: UpdateTicketStatusDto = { status, equipmentStatus: EQUIPMENT_FOR[status] };
    const ok = await run(
      () => apiPatch(`/api/facility/tickets/${ticket.id}`, payload),
      `Ticket moved to ${status} and equipment status synced.`,
      'Failed to update ticket.',
    );
    if (ok !== null) onChanged();
  };

  return (
    <section id="maintenance" className="va-card scroll-mt-32 space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-steel pb-3">
        <h2 className="flex items-center gap-2.5 font-display text-2xl font-bold uppercase">
          <Wrench className="h-5 w-5 text-amber-600" strokeWidth={1.75} aria-hidden="true" />
          Equipment maintenance
        </h2>
        <div className="flex flex-wrap gap-2">
          {equipment.map((eq) => (
            <button
              key={eq.id}
              type="button"
              onClick={() => setQrAsset(eq)}
              className="flex min-h-12 items-center gap-2 rounded-xl border border-steel bg-obsidian px-3 text-xs font-bold text-silver hover:border-crimson"
            >
              <QrCode className="h-4 w-4 text-crimson" strokeWidth={1.75} aria-hidden="true" />
              QR: {eq.name}
              <EquipmentStatusBadge status={eq.status} />
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {COLUMNS.map((col) => {
          const colTickets = tickets.filter((t) => t.status === col.status);
          return (
            <div key={col.status} className={`border-t-2 pt-3 ${col.rule}`}>
              <h3 className="mb-3 flex items-center justify-between font-display text-lg font-bold uppercase">
                {col.label}
                <span className="rounded-full bg-steel px-2.5 py-0.5 font-sans text-xs tabular-nums">{colTickets.length}</span>
              </h3>
              {colTickets.length === 0 ? (
                <p className="text-xs text-chrome">Nothing here.</p>
              ) : (
                <ul className="space-y-2.5">
                  {colTickets.map((t) => (
                    <li key={t.id} className="rounded-xl border border-steel bg-obsidian p-3.5 text-xs">
                      <p className="font-bold">{t.equipmentName ?? t.equipmentId}</p>
                      <p className="mt-1 text-chrome">{t.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {col.status !== TicketStatus.IN_PROGRESS ? (
                          <button type="button" disabled={pending} onClick={() => void move(t, TicketStatus.IN_PROGRESS)} className="min-h-10 rounded-lg bg-amber-500/20 px-2.5 text-xs font-bold text-amber-700 hover:bg-amber-500/30 disabled:opacity-50">
                            {col.status === TicketStatus.RESOLVED ? 'Reopen' : 'Start work'}
                          </button>
                        ) : null}
                        {col.status !== TicketStatus.RESOLVED ? (
                          <button type="button" disabled={pending} onClick={() => void move(t, TicketStatus.RESOLVED)} className="min-h-10 rounded-lg bg-emerald-500/20 px-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-500/30 disabled:opacity-50">
                            Resolve
                          </button>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {qrAsset ? <QrStickerModal asset={qrAsset} onClose={() => setQrAsset(null)} /> : null}
    </section>
  );
}

function QrStickerModal({ asset, onClose }: { asset: EquipmentAssetItem; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, asset.qrCodeToken, { width: 200, margin: 1, color: { dark: '#0A0A0C', light: '#FAFAFA' } }, () => undefined);
  }, [asset]);

  return (
    <Modal open onClose={onClose} title="Equipment QR sticker" subtitle={`${asset.name} · ${asset.zoneName}`}>
      <div className="flex flex-col items-center space-y-4 text-center">
        <div className="rounded-2xl border-2 border-oxblood bg-white p-5 text-zinc-900">
          <p className="font-display text-lg font-extrabold tracking-wider text-oxblood uppercase">Vintage Aesthetics Gym</p>
          <p className="text-xs font-bold text-zinc-600">{asset.name}</p>
          <canvas ref={canvasRef} className="my-3 rounded-lg border border-zinc-200" />
          <p className="font-mono text-xs font-bold text-zinc-800">{asset.qrCodeToken}</p>
          <p className="mt-1 text-xs text-zinc-500">Scan in the member app to report a fault</p>
        </div>
        <Button onClick={() => window.print()} className="w-full">
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print sticker
        </Button>
      </div>
    </Modal>
  );
}
