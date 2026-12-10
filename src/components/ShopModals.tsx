import { useState } from 'react';
import { Check, Minus, Plus, Trash2, X } from 'lucide-react';
import { BARBERS, SHELF_PRODUCTS, type ClubTier } from '../data/shopData';
import { formatPhoneInput } from '../utils/bookingLogic';

interface ClubModalProps {
  tier: ClubTier | null;
  onClose: () => void;
}

export function ClubModal({ tier, onClose }: ClubModalProps) {
  const [barberId, setBarberId] = useState('dre');
  const [standingDay, setStandingDay] = useState('Every other Friday');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  if (!tier) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || phone.replace(/\D/g, '').length < 10) {
      setError('Enter your name and 10-digit mobile number to reserve your standing chair.');
      return;
    }
    setError('');
    setConfirmed(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Join ${tier.name}`}>
      <div className="fixed inset-0 bg-black/75" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-[440px] rounded-[24px] bg-[#0B0B0B] text-white border border-white/12 p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">
              THE CLUB · ${tier.price}/MONTH
            </p>
            <h3 className="mt-1 text-[24px] font-bold tracking-[-0.02em]">{tier.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close membership modal"
            className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmed ? (
          <div className="mt-6 space-y-5">
            <div className="w-10 h-10 rounded-full bg-white text-[#0A0A0A] flex items-center justify-center">
              <Check className="w-5 h-5" />
            </div>
            <p className="text-[15px] leading-relaxed text-white/80">
              Welcome to <strong className="text-white">{tier.name}</strong>, {name.trim()}. Your
              standing chair with{' '}
              <strong className="text-white">
                {BARBERS.find((b) => b.id === barberId)?.name}
              </strong>{' '}
              ({standingDay}) is reserved. We texted your member link to {phone}.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="club-barber" className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2">
                YOUR BARBER
              </label>
              <select
                id="club-barber"
                value={barberId}
                onChange={(e) => setBarberId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#131313] border border-white/15 text-[14px] text-white focus:outline-none focus:border-white"
              >
                {BARBERS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} — {b.shortSpecialty}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="club-cadence" className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2">
                STANDING CHAIR PREFERENCE
              </label>
              <select
                id="club-cadence"
                value={standingDay}
                onChange={(e) => setStandingDay(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#131313] border border-white/15 text-[14px] text-white focus:outline-none focus:border-white"
              >
                <option>Every other Friday</option>
                <option>Every Saturday morning</option>
                <option>Thursday evenings</option>
              </select>
            </div>

            <div>
              <label htmlFor="club-name" className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2">
                FULL NAME
              </label>
              <input
                id="club-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Ellis"
                className="w-full h-11 px-3.5 rounded-xl bg-[#131313] border border-white/15 text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label htmlFor="club-phone" className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2">
                MOBILE
              </label>
              <input
                id="club-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                placeholder="(718) 555-0192"
                className="w-full h-11 px-3.5 rounded-xl bg-[#131313] border border-white/15 text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:border-white"
              />
            </div>

            {error && <p className="text-[12px] text-amber-300">{error}</p>}

            <button
              type="submit"
              className="w-full h-11 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              Start {tier.name} · ${tier.price}/mo
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface GiftCardModalProps {
  amount: number | null;
  onClose: () => void;
}

export function GiftCardModal({ amount, onClose }: GiftCardModalProps) {
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  if (amount === null) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (recipientName.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail.trim())) {
      setError('Enter the recipient name and a valid email address.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Send Hard Part gift card">
      <div className="fixed inset-0 bg-black/75" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-[440px] rounded-[24px] bg-[#0B0B0B] text-white border border-white/12 p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">
              DIGITAL GIFT CARD · NEVER EXPIRES
            </p>
            <h3 className="mt-1 text-[24px] font-bold tracking-[-0.02em] tabular-nums">
              ${amount} Gift Card
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gift card modal"
            className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {sent ? (
          <div className="mt-6 space-y-5">
            <div className="w-10 h-10 rounded-full bg-white text-[#0A0A0A] flex items-center justify-center">
              <Check className="w-5 h-5" />
            </div>
            <p className="text-[15px] leading-relaxed text-white/80">
              Your <strong className="text-white">${amount} HARD PART gift card</strong> is on its
              way to <strong className="text-white">{recipientName.trim()}</strong> (
              {recipientEmail.trim()}). Good for any cut, shave, or shelf item on Bedford Ave.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="mt-6 space-y-4">
            <div>
              <label htmlFor="gift-name" className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2">
                RECIPIENT NAME
              </label>
              <input
                id="gift-name"
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Alex Morales"
                className="w-full h-11 px-3.5 rounded-xl bg-[#131313] border border-white/15 text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label htmlFor="gift-email" className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2">
                RECIPIENT EMAIL
              </label>
              <input
                id="gift-email"
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="alex@brooklyn.co"
                className="w-full h-11 px-3.5 rounded-xl bg-[#131313] border border-white/15 text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label htmlFor="gift-note" className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2">
                PERSONAL NOTE (OPTIONAL)
              </label>
              <textarea
                id="gift-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Next fade is on me."
                className="w-full p-3.5 rounded-xl bg-[#131313] border border-white/15 text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:border-white resize-none"
              />
            </div>

            {error && <p className="text-[12px] text-amber-300">{error}</p>}

            <button
              type="submit"
              className="w-full h-11 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              Send ${amount} gift card
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface BagDrawerProps {
  open: boolean;
  quantities: Record<string, number>;
  onUpdateQty: (productId: string, delta: number) => void;
  onClearBag: () => void;
  onClose: () => void;
}

export function BagDrawer({
  open,
  quantities,
  onUpdateQty,
  onClearBag,
  onClose,
}: BagDrawerProps) {
  const [fulfillment, setFulfillment] = useState<'chair' | 'delivery'>('chair');
  const [checkedOut, setCheckedOut] = useState(false);

  if (!open) return null;

  const items = SHELF_PRODUCTS.filter((p) => (quantities[p.id] ?? 0) > 0);
  const subtotal = items.reduce((sum, p) => sum + p.price * (quantities[p.id] ?? 0), 0);

  const handleCheckout = () => {
    setCheckedOut(true);
    onClearBag();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shelf bag">
      <div className="fixed inset-0 bg-black/75" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-[420px] h-full bg-[#0A0A0A] text-white border-l border-white/10 p-6 flex flex-col">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">THE SHELF</p>
            <h3 className="mt-1 text-[22px] font-bold">Your bag</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-5 space-y-4">
          {checkedOut ? (
            <div className="py-10 space-y-4">
              <div className="w-10 h-10 rounded-full bg-white text-[#0A0A0A] flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <h4 className="text-[20px] font-bold">Order reserved</h4>
              <p className="text-[14px] text-white/65 leading-relaxed">
                {fulfillment === 'chair'
                  ? 'Your products are tagged behind the counter and ready at your next chair.'
                  : 'Scheduled for next-day courier delivery in Brooklyn.'}
              </p>
            </div>
          ) : items.length === 0 ? (
            <p className="text-[14px] text-white/50 py-10 text-center">Your shelf bag is empty.</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[#131313] border border-white/10">
                <button
                  type="button"
                  onClick={() => setFulfillment('chair')}
                  className={`h-9 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                    fulfillment === 'chair' ? 'bg-white text-[#0A0A0A]' : 'text-white/60 hover:text-white'
                  }`}
                >
                  Pick up at chair
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillment('delivery')}
                  className={`h-9 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                    fulfillment === 'delivery' ? 'bg-white text-[#0A0A0A]' : 'text-white/60 hover:text-white'
                  }`}
                >
                  Brooklyn delivery
                </button>
              </div>

              {items.map((item) => {
                const qty = quantities[item.id] ?? 0;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#111111] border border-white/10 p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-[14px] font-semibold text-white">{item.name}</p>
                      <p className="font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase">
                        {item.size} · ${item.price}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="w-7 h-7 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
                      >
                        {qty === 1 ? <Trash2 className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                      </button>
                      <span className="w-5 text-center font-mono text-[12px] tabular-nums">{qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="w-7 h-7 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
          {checkedOut ? (
            <button
              type="button"
              onClick={() => {
                setCheckedOut(false);
                onClose();
              }}
              className="w-full h-11 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold cursor-pointer"
            >
              Done
            </button>
          ) : (
            <>
              <div>
                <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">TOTAL</p>
                <p className="text-[20px] font-bold tabular-nums">${subtotal}</p>
              </div>
              <button
                type="button"
                disabled={items.length === 0}
                onClick={handleCheckout}
                className="h-11 px-6 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold hover:bg-neutral-200 disabled:opacity-30 cursor-pointer"
              >
                Reserve order
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface HiringModalProps {
  open: boolean;
  onClose: () => void;
}

export function HiringModal({ open, onClose }: HiringModalProps) {
  const [name, setName] = useState('');
  const [instagram, setInstagram] = useState('');
  const [years, setYears] = useState('5+ years');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || phone.replace(/\D/g, '').length < 10) {
      setError('Enter your name and a 10-digit mobile number so Dre can reach out.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Apply for a chair at Hard Part">
      <div className="fixed inset-0 bg-black/75" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-[440px] rounded-[24px] bg-[#0B0B0B] text-white border border-white/12 p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">
              CHAIR RENTAL · BEDFORD AVE
            </p>
            <h3 className="mt-1 text-[24px] font-bold tracking-[-0.02em]">Rent a chair</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application modal"
            className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6 space-y-5">
            <div className="w-10 h-10 rounded-full bg-white text-[#0A0A0A] flex items-center justify-center">
              <Check className="w-5 h-5" />
            </div>
            <p className="text-[15px] text-white/80 leading-relaxed">
              Application received, <strong className="text-white">{name.trim()}</strong>. We&apos;ll
              text you at {phone} within 24 hours to set up a shop walkthrough.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="hire-name" className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2">
                YOUR NAME
              </label>
              <input
                id="hire-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Carlos Mendez"
                className="w-full h-11 px-3.5 rounded-xl bg-[#131313] border border-white/15 text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label htmlFor="hire-ig" className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2">
                INSTAGRAM / PORTFOLIO
              </label>
              <input
                id="hire-ig"
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="@cutsbycarlos"
                className="w-full h-11 px-3.5 rounded-xl bg-[#131313] border border-white/15 text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:border-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="hire-years" className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2">
                  EXPERIENCE
                </label>
                <select
                  id="hire-years"
                  value={years}
                  onChange={(e) => setYears(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#131313] border border-white/15 text-[14px] text-white focus:outline-none focus:border-white"
                >
                  <option>2–4 years</option>
                  <option>5+ years</option>
                  <option>8+ years</option>
                </select>
              </div>
              <div>
                <label htmlFor="hire-phone" className="block font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase mb-2">
                  MOBILE
                </label>
                <input
                  id="hire-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                  placeholder="(718) 555-0188"
                  className="w-full h-11 px-3 rounded-xl bg-[#131313] border border-white/15 text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:border-white"
                />
              </div>
            </div>

            {error && <p className="text-[12px] text-amber-300">{error}</p>}

            <button
              type="submit"
              className="w-full h-11 rounded-full bg-white text-[#0A0A0A] text-[13px] font-semibold hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              Send application
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
