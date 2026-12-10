import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Instagram, Phone, X } from 'lucide-react';
import { SALON, SERVICE_NAMES } from '../data/salon';
import logo from '../assets/images/kaichii-logo.jpg';

interface SalonInquiryProps {
  service: string | null;
  onClose: () => void;
}

export function SalonInquiry({ service, onClose }: SalonInquiryProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const initiallyFocused = useRef<HTMLElement | null>(null);
  const copyFeedback = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [choice, setChoice] = useState('');
  const [preference, setPreference] = useState('');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const open = service !== null;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open) {
      if (!element.open) {
        initiallyFocused.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        element.showModal();
      }
      setChoice(service);
      setPreference('');
      setCopyStatus('idle');
    } else if (element.open) {
      element.close();
      initiallyFocused.current?.focus({ preventScroll: true });
    }
  }, [open, service]);

  useEffect(() => () => clearTimeout(copyFeedback.current), []);

  const message = [
    'Hi Kaichii! I’d like to ask about an appointment at your Byculla East salon.',
    choice && `Service: ${choice}`,
    preference.trim() && `Preferred day or time: ${preference.trim()}`,
    'Could you share your availability and pricing?',
  ].filter(Boolean).join('\n');

  const copyMessage = async () => {
    clearTimeout(copyFeedback.current);
    try {
      await navigator.clipboard.writeText(message);
      setCopyStatus('copied');
      copyFeedback.current = setTimeout(() => setCopyStatus('idle'), 2200);
    } catch {
      setCopyStatus('error');
    }
  };

  return (
    <dialog
      ref={dialog}
      className="salon-drawer"
      aria-labelledby="inquiry-heading"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="inquiry-inner">
        <header className="inquiry-top">
          <img src={logo} width="66" height="66" alt="" />
          <button type="button" className="icon-button" aria-label="Close appointment inquiry" onClick={onClose}><X size={20} /></button>
        </header>
        <h2 id="inquiry-heading">Plan your visit.</h2>
        <p>Call the salon to check availability and pricing, or prepare a message to send on Instagram.</p>
        <div className="inquiry-fields">
          <label htmlFor="salon-service">Service</label>
          <select id="salon-service" value={choice} onChange={(event) => { setChoice(event.target.value); setCopyStatus('idle'); }}>
            <option value="">Help me choose</option>
            {choice && !SERVICE_NAMES.some((name) => name === choice) && <option>{choice}</option>}
            {SERVICE_NAMES.map((name) => <option key={name}>{name}</option>)}
          </select>
          <label htmlFor="salon-preference">Preferred day or time <span>(optional)</span></label>
          <input id="salon-preference" placeholder="e.g. Saturday afternoon" value={preference} maxLength={100} onChange={(event) => { setPreference(event.target.value); setCopyStatus('idle'); }} />
        </div>
        <div className="inquiry-message">
          <h3>Your inquiry</h3>
          <p>{message}</p>
          <button className="text-button" type="button" onClick={copyMessage}>
            {copyStatus === 'copied' ? <Check size={16} /> : <Copy size={16} />}
            {copyStatus === 'copied' ? 'Copied' : 'Copy message'}
          </button>
          <span className="sr-only" role="status">{copyStatus === 'copied' ? 'Inquiry copied.' : ''}</span>
          {copyStatus === 'error' && <p role="status">Select the message above to copy it manually.</p>}
        </div>
        <div className="inquiry-actions">
          <a href={SALON.telephone} className="pill pill-primary"><Phone size={17} /> Call {SALON.phone}</a>
          <a href={SALON.instagram} target="_blank" rel="noreferrer" className="pill pill-outline"><Instagram size={17} /> Open Instagram <ArrowUpRight size={16} /></a>
        </div>
      </div>
    </dialog>
  );
}
