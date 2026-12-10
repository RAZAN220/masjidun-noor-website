import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Copy, Check, MessageCircle, Landmark } from 'lucide-react';
import api from '../services/api';
import Loading from '../components/common/Loading';
import Reveal from '../components/common/Reveal';

const purposes = ['Masjid Maintenance','Electricity and Water Bills','Mosque Development','Religious and Educational Activities','Community Support'];

export default function Donate() {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  useEffect(() => { api.get('/donation-info').then((r) => setInfo(r.data.data)).catch(() => setInfo(null)).finally(() => setLoading(false)); }, []);
  const copyAccount = async () => {
    if (!info?.accountNumber) return;
    await navigator.clipboard.writeText(info.accountNumber);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  const whatsapp = info?.whatsappNumber ? `https://wa.me/${info.whatsappNumber.replace(/\D/g,'')}` : null;
  return (
    <>
      <Helmet><title>Donate | Masjidun Noor</title><meta name="description" content="Support Masjidun Noor through official manual bank transfer details." /></Helmet>
      <section className="page-header"><div className="container"><span className="eyebrow">Support Our Masjid</span><h1>Support Masjidun Noor</h1><p>Your generous contributions help maintain our Masjid and support our community.</p></div></section>
      <section className="section"><Reveal className="container donation-layout">
        <div><span className="eyebrow dark">Donation Purposes</span><h2>Where your support helps</h2><div className="purpose-list">{purposes.map((purpose) => <div key={purpose}><Check size={17} /><span>{purpose}</span></div>)}</div></div>
        <article className="bank-card">
          {loading ? <Loading /> : <>
            <div className="bank-heading"><Landmark /><div><span>Manual Bank Transfer</span><h2>Donation Details</h2></div></div>
            <dl>
              <div><dt>Bank Name</dt><dd>{info?.bankName || 'Not provided — please enquire before transfer'}</dd></div>
              <div><dt>Account Holder</dt><dd>{info?.accountHolder || 'Official details not published yet'}</dd></div>
              <div><dt>Account Number</dt><dd>{info?.accountNumber || 'Official account number not published yet'}{info?.accountNumber && <button onClick={copyAccount} aria-label="Copy account number">{copied ? <Check /> : <Copy />}<span>{copied ? 'Copied' : 'Copy'}</span></button>}</dd></div>
              <div><dt>Branch</dt><dd>{info?.branch || 'Not provided'}</dd></div>
            </dl>
            <div className="transfer-instructions"><strong>Donation Instructions</strong><p>{info?.instructions || 'Please confirm official account details with the Masjid committee before making a bank transfer.'}</p></div>
            {whatsapp ? <a className="button whatsapp" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle /> Enquire on WhatsApp</a> : <button className="button whatsapp" disabled><MessageCircle /> WhatsApp number not available</button>}
            <small>This website does not collect payments or process card information. A transfer is only acknowledged by the bank or the official Masjid committee.</small>
          </>}
        </article>
      </Reveal></section>
    </>
  );
}
