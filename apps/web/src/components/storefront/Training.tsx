import Image from 'next/image';

const BLOCKS = [
  {
    title: 'One card, every door',
    body: 'Your RFID card or a QR pass that refreshes every 60 seconds opens the turnstile. Pay on time and you just walk in. On the 3-Branch Roaming plan it opens all three clubs, lockers included.',
    image: { src: '/images/red-led-rack.jpg', alt: 'Squat racks under crimson LED light' },
  },
  {
    title: 'Coached, or on your own',
    body: 'Book 1-on-1 strength coaching, group conditioning, or the quiet 1 PM–3 PM off-peak window at a lower rate, all from the member app, with an automatic waitlist when a class is full.',
    image: { src: '/images/strength-station.jpg', alt: 'Pull-up and conditioning tower' },
  },
] as const;

export function Training() {
  return (
    <section id="training" className="scroll-mt-20 border-y border-steel bg-iron">
      {BLOCKS.map((block, i) => (
        <div
          key={block.title}
          data-reveal
          className={`mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:gap-16 md:px-6 md:py-24 ${
            i % 2 ? 'md:grid-cols-[1fr_minmax(0,22rem)]' : 'md:grid-cols-[minmax(0,22rem)_1fr]'
          }`}
        >
          {/* shortcut: 22rem cap keeps the 172px source photos at ~2x; give them a column of their own once originals arrive. */}
          <div className={`va-grain relative aspect-4/3 w-full max-w-[22rem] overflow-hidden rounded-2xl border border-white/10 ${i % 2 ? 'md:order-2' : ''}`}>
            <Image src={block.image.src} alt={block.image.alt} fill sizes="352px" className="object-cover" />
          </div>
          <div>
            <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.02em] text-chalk uppercase md:text-6xl">
              {block.title}
            </h2>
            <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-silver">{block.body}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
