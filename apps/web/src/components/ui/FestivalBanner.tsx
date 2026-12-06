import { Tag } from 'lucide-react';

/** Member-home festival offer; the admin campaign builder previews this same component. */
export function FestivalBanner({
  title,
  code,
  discount,
  onClaim,
}: {
  title: string;
  code: string;
  discount?: string;
  onClaim?: () => void;
}) {
  return (
    <section data-theme="dark" className="flex items-start justify-between gap-3 rounded-2xl border border-crimson/60 bg-oxblood-deep p-5 text-chalk">
      <div className="min-w-0">
        <h2 className="flex items-start gap-2 font-display text-2xl leading-tight font-extrabold uppercase">
          <Tag className="mt-1 h-5 w-5 shrink-0 text-crimson" strokeWidth={1.75} aria-hidden="true" />
          {title}
        </h2>
        <p className="mt-1.5 text-sm text-silver">
          Use code <strong className="font-mono text-amber-400">{code}</strong> at checkout
          {discount ? <> for <strong className="text-chalk">{discount}</strong></> : null}.
        </p>
      </div>
      {onClaim ? (
        <button
          type="button"
          onClick={onClaim}
          className="min-h-12 shrink-0 rounded-xl bg-crimson px-4 text-xs font-bold tracking-wider text-white uppercase hover:bg-crimson-hover"
        >
          Claim
        </button>
      ) : null}
    </section>
  );
}
