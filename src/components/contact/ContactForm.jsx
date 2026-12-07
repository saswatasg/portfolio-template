import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, ArrowRight } from 'lucide-react';
import { trackEvent, getUTM } from '@/utils/analytics';
import site from '@site';
import { sendContactMessage } from '@/lib/contact';
import { cn } from '@/lib/utils';

const ContactForm = () => {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailError, setEmailError] = useState('');
  const MAX_MESSAGE_LENGTH = 1000;

  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (value && !emailRegex.test(value)) {
      setEmailError('That email won’t deliver. Check the domain (e.g. ana@company.com).');
      trackEvent('contact_form', 'field_error', 'email');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleEmailBlur = (e) => { validateEmail(e.target.value); };
  const handlePhoneChange = (e) => {
    const val = e.target.value;
    if (val === '' || /^[0-9\s\+\-]+$/.test(val)) setPhone(val);
  };
  const handleMessageChange = (e) => {
    if (e.target.value.length <= MAX_MESSAGE_LENGTH) setMessage(e.target.value);
  };

  const isFormValid = name.trim() !== '' && email.trim() !== '' && !emailError && message.trim().length >= 10;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) {
      trackEvent('contact_form', 'validation_failed');
      if (!name.trim()) trackEvent('contact_form', 'field_error', 'name');
      if (!email.trim() || emailError) trackEvent('contact_form', 'field_error', 'email');
      if (message.trim().length < 10) trackEvent('contact_form', 'field_error', 'message');
      return;
    }
    const utm = getUTM();
    trackEvent('contact_form', 'submit', name, 1);
    setIsSubmitting(true);
    let error = null;
    try {
      await sendContactMessage({ name, email, phone, message }, utm);
    } catch (err) {
      error = err;
    }
    setIsSubmitting(false);
    if (error) {
      toast({ title: 'Couldn’t send that message.', description: `Please email me directly: ${site.email}`, variant: 'destructive', duration: 5000 });
    } else {
      trackEvent('contact_form', 'success', undefined, 1);
      toast({
        title: site.contactForm?.provider && site.contactForm.provider !== 'demo' ? 'Got it. I’ll reply within 24h.' : 'Demo mode: message not sent.',
        description: site.contactForm?.provider && site.contactForm.provider !== 'demo' ? 'If it’s urgent, book a call above.' : 'Set contactForm.provider in site.config.js to start receiving messages.',
        duration: 5000,
      });
      setName(''); setEmail(''); setPhone(''); setMessage(''); setEmailError('');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="bg-white border-2 border-black rounded-2xl p-8 md:p-12 lg:p-14 w-full max-w-2xl mx-auto">
        <h2 className="text-xl font-display font-black text-ink mb-1">Send me a message</h2>
        <p className="text-sm text-ink/70 font-medium mb-8">No newsletter, no spam. I reply within 24h.</p>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className="text-xs font-black tracking-widest text-ink/70">NAME *</label>
              <Input id="contact-name" type="text" placeholder="What should I call you?" value={name} onChange={(e) => setName(e.target.value)} required aria-required="true" className="mt-1 rounded-lg border-2 border-black" />
              <p className="text-[11px] font-bold text-ink/50 mt-1">What should I call you?</p>
            </div>
            <div>
              <label htmlFor="contact-email" className="text-xs font-black tracking-widest text-ink/70">EMAIL *</label>
              <Input id="contact-email" type="email" placeholder="ana@company.com" value={email} onChange={(e) => { setEmail(e.target.value); if (emailError) validateEmail(e.target.value); }} onBlur={handleEmailBlur} required aria-required="true" aria-invalid={!!emailError} aria-describedby={emailError ? "email-error" : "email-hint"} className={cn("mt-1 rounded-lg border-2 border-black", emailError && "border-red-500 focus-visible:ring-red-500")} />
              {emailError ? <p id="email-error" role="alert" className="text-red-600 text-xs font-bold mt-1">{emailError}</p> : <p id="email-hint" className="text-[11px] font-bold text-ink/50 mt-1">Work email is fine. I only reply, never market.</p>}
            </div>
          </div>
          <div>
            <label htmlFor="contact-phone" className="text-xs font-black tracking-widest text-ink/70">PHONE <span className="font-bold text-ink/40">(optional)</span></label>
            <Input id="contact-phone" type="tel" placeholder="+1 555 010 0000" value={phone} onChange={handlePhoneChange} aria-describedby="phone-hint" className="mt-1 rounded-lg border-2 border-black" />
            <p id="phone-hint" className="text-[11px] font-bold text-ink/50 mt-1">Digits, spaces, + and - only • Only if you want a callback.</p>
          </div>
          <div>
            <label htmlFor="contact-message" className="text-xs font-black tracking-widest text-ink/70">MESSAGE *</label>
            <Textarea id="contact-message" placeholder="What you're working on, and how I can help (min 10 chars)" rows={5} value={message} onChange={handleMessageChange} required aria-required="true" className="mt-1 rounded-xl border-2 border-black" />
            <div className="text-xs font-bold text-ink/60 text-right mt-1">{message.length} / {MAX_MESSAGE_LENGTH}</div>
          </div>

          <div className="flex justify-end pt-4">

            <div className="relative inline-flex group">
              <div className="absolute inset-0 rounded-lg border-2 border-black bg-coral translate-x-[3px] translate-y-[3px]" />
              <button type="submit" disabled={isSubmitting || !isFormValid} className="relative z-10 bg-ink text-white rounded-lg border-2 border-black px-5 py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center gap-2 transition-transform duration-150 group-hover:translate-x-[3px] group-hover:translate-y-[3px] disabled:opacity-50">
                {isSubmitting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</>
                ) : (
                  <>Send message <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default ContactForm;
