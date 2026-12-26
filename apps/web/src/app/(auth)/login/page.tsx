'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, ChevronDown, Eye, EyeOff, LogIn } from 'lucide-react';
import type { AuthSessionResponse, LoginDto } from '@vintage/shared';
import { apiPost, errorMessage } from '@/lib/api';
import { DEMO_ACCOUNTS, getRoleLandingRoute } from '@/lib/dal';
import { BrandCrest } from '@/components/ui/BrandCrest';
import { Button, buttonClass } from '@/components/ui/Button';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isSharedTablet, setIsSharedTablet] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (payload: LoginDto) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiPost<AuthSessionResponse>('/api/auth/login', payload);
      router.push(getRoleLandingRoute(res.user.role));
    } catch (err) {
      setError(errorMessage(err, 'Unable to sign in. Check that the API is running.'));
    } finally {
      setSubmitting(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void login({ identifier: identifier.trim(), password, isSharedTablet });
  };

  return (
    <main className="min-h-screen bg-obsidian px-4 pt-6 pb-24 text-chalk md:px-6 md:py-10">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
        <section className="va-card p-6 md:p-8">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-xs font-bold text-chrome uppercase hover:text-chalk">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to site
          </Link>

          <div className="mt-4 flex items-center gap-4">
            <BrandCrest size={56} priority />
            <h1 className="font-display text-4xl leading-none font-extrabold uppercase">Sign in</h1>
          </div>
          <p className="mt-3 text-sm text-chrome">Members, coaches and staff all sign in here.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {error ? (
              <p role="alert" className="flex items-start gap-2.5 rounded-xl border border-access-denied/60 bg-access-denied/15 p-3.5 text-sm font-semibold text-access-denied">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {error}
              </p>
            ) : null}

            <label className="block">
              <span className="va-label">Email or phone</span>
              <input className="va-field" required autoComplete="username" placeholder="you@example.com or +8801…" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
            </label>

            <label className="block">
              <span className="va-label">Password</span>
              <span className="relative block">
                <input
                  className="va-field pr-12"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-0 right-0 flex h-12 w-12 items-center justify-center text-chrome hover:text-chalk"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>

            <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border border-steel bg-obsidian px-4 py-2.5">
              <span>
                <span className="block text-sm font-bold">Shared front-desk tablet</span>
                <span className="block text-xs text-chrome">Signs out after 24 hours instead of 7 days</span>
              </span>
              <input type="checkbox" className="h-5 w-5 shrink-0" checked={isSharedTablet} onChange={(e) => setIsSharedTablet(e.target.checked)} />
            </label>

            <Button type="submit" size="lg" disabled={submitting} className="w-full">
              <LogIn className="h-5 w-5" aria-hidden="true" />
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-6 border-t border-steel pt-5 text-sm text-chrome">
            New here?{' '}
            <Link href="/onboard" className="font-bold text-crimson hover:underline">
              Become a member
            </Link>
          </p>
        </section>

        <section className="flex flex-col overflow-hidden rounded-2xl border border-steel bg-iron">
          <div className="relative h-64 lg:h-80">
            <Image src="/images/red-led-rack.jpg" alt="Squat racks under red light at a Vintage Aesthetics club" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-top" />
            <div className="absolute inset-0 bg-linear-to-t from-black via-black/50 to-transparent" />
            <p data-theme="dark" className="absolute inset-x-0 bottom-0 p-6 font-display text-3xl leading-none font-extrabold text-chalk uppercase">
              Gulshan · Dhanmondi · Uttara
            </p>
          </div>

          {/* Demo personas from prisma seed: local development only, stripped from production builds. */}
          {process.env.NODE_ENV !== 'production' ? (
            <details className="group flex-1 p-6">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-xl border border-steel bg-obsidian px-4 hover:border-crimson">
                <span>
                  <span className="block text-sm font-bold">Demo accounts</span>
                  <span className="block text-xs text-chrome">Fill a seeded member, coach, desk or admin login</span>
                </span>
                <ChevronDown className="h-4 w-4 text-chrome transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {DEMO_ACCOUNTS.map((p) => {
                  const filled = identifier === p.identifier;
                  return (
                    <li key={p.identifier}>
                      <button
                        type="button"
                        onClick={() => {
                          setIdentifier(p.identifier);
                          setPassword(p.password);
                          setError(null);
                        }}
                        className={`w-full rounded-xl border p-3 text-left transition-colors ${
                          filled ? 'border-crimson bg-oxblood/40' : 'border-steel bg-obsidian hover:border-chrome'
                        }`}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold">{p.label}</span>
                          <span className="text-xs text-chrome">{p.role.replace('_', ' ')}</span>
                        </span>
                        <span className="mt-1 block truncate text-xs text-chrome">{p.note}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {DEMO_ACCOUNTS.some((p) => p.identifier === identifier) ? (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void login({ identifier, password, isSharedTablet })}
                  className={buttonClass('success', 'md', 'mt-3 w-full')}
                >
                  Sign in as this persona
                </button>
              ) : null}
            </details>
          ) : null}
        </section>
      </div>
    </main>
  );
}
