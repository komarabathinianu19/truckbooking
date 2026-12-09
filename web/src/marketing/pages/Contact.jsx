import { useState } from 'react';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import Faq from '@/components/home/Faq';
import { SUPPORT_TOPICS, FAQS } from '@/config/siteContent';
import PageHeader from '@/components/ui/PageHeader';
import { BRAND } from '@/config/brand';

export default function Contact() {
  const [f, setF] = useState({ name: '', phone: '', topic: SUPPORT_TOPICS[0], message: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  // No server for contact messages yet, so this opens the visitor's email app with the message filled in.
  const send = (e) => {
    e.preventDefault();
    const body = `${f.message}\n\nName: ${f.name}\nMobile: ${f.phone}\nTopic: ${f.topic}`;
    window.location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent(`${f.topic}: enquiry from ${f.name}`)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="container page">
      <PageHeader title="Contact us">Questions about booking, listing or joining? Write to us.</PageHeader>
      <div className="contact-grid">
        <form className="card form" onSubmit={send}>
          <div className="field"><label htmlFor="c-name">Your name</label><input id="c-name" required value={f.name} onChange={set('name')} autoComplete="name" /></div>
          <div className="field"><label htmlFor="c-phone">Mobile number</label><input id="c-phone" required inputMode="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" /></div>
          <div className="field field-wide"><label htmlFor="c-topic">What is it about?</label>
            <select id="c-topic" value={f.topic} onChange={set('topic')}>{SUPPORT_TOPICS.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div className="field field-wide"><label htmlFor="c-msg">Message</label><textarea id="c-msg" rows={5} required value={f.message} onChange={set('message')} /></div>
          <div className="form-actions"><button className="btn btn-primary btn-lg" type="submit">Send by email</button></div>
        </form>
        <aside className="contact-info">
          <p><Mail size={20} aria-hidden="true" /><a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></p>
          <p><Phone size={20} aria-hidden="true" />{BRAND.phone}</p>
          <p><MapPin size={20} aria-hidden="true" />{BRAND.address}</p>
          <p><Clock size={20} aria-hidden="true" /><span>{BRAND.hours}<br /><small>{BRAND.replyTime}</small></span></p>
          <div className="contact-help">
            <h2>Quick help</h2>
            <ul>
              <li>Login: enter your mobile number and the one-time code.</li>
              <li>Identity verification: manage your profile in the TruckHive application.</li>
              <li>Status: Submitted, Pending, Approved or Rejected shows on your application page.</li>
            </ul>
          </div>
        </aside>
      </div>
      <section className="section-block faq-wrap">
        <div className="section-head"><h2>Common questions</h2></div>
        <Faq items={FAQS.slice(0, 6)} />
      </section>
    </div>
  );
}
