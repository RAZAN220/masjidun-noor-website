import { useEffect, useState } from 'react';
import { Crown, FileText, MessageCircle, Phone, Wallet } from 'lucide-react';
import api from '../../services/api';
import Reveal from '../common/Reveal';

export const defaultCommitteeMembers = [
  { position: 'President', name: 'A.H. RAHEEM', phone: '+94 77 977 8185' },
  { position: 'Secretary', name: 'S.M.M. HARIS', phone: '+94 77 408 4687' },
  { position: 'Treasurer', name: 'A.H. RAFI', phone: '+94 77 113 0808' },
];

export default function CommitteeMembers({ id }) {
  const [members, setMembers] = useState(defaultCommitteeMembers);

  useEffect(() => {
    api.get('/masjid')
      .then(({ data }) => {
        const configuredMembers = data.data?.committeeMembers;
        if (Array.isArray(configuredMembers) && configuredMembers.length) {
          setMembers(configuredMembers);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section className="section committee-section" id={id}>
      <div className="container">
        <Reveal className="committee-heading">
          <span className="eyebrow dark">Serving Our Community</span>
          <h2>Masjid Committee Members</h2>
          <p>Meet the dedicated members serving our Masjid and community.</p>
        </Reveal>
        <Reveal className="committee-grid">
          {members.map(({ position, name, phone }, index) => {
            const normalizedPosition = position.toLowerCase();
            const Icon = normalizedPosition.includes('secretary')
              ? FileText
              : normalizedPosition.includes('treasurer') ? Wallet : Crown;
            const telNumber = phone.replace(/[^\d+]/g, '');
            const digits = phone.replace(/\D/g, '');
            const whatsappNumber = digits.startsWith('0') ? `94${digits.slice(1)}` : digits;
            return (
              <article className="committee-card" key={`${position}-${index}`}>
                <div className="committee-icon"><Icon aria-hidden="true" /></div>
                <span className="committee-position">{position}</span>
                <h3>{name}</h3>
                <a className="committee-phone" href={`tel:${telNumber}`}>
                  <Phone size={17} aria-hidden="true" />
                  <span>{phone}</span>
                </a>
                <div className="committee-actions">
                  <a className="button whatsapp" href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${name}`}>
                    <MessageCircle size={18} aria-hidden="true" /> WhatsApp
                  </a>
                  <a className="button green" href={`tel:${telNumber}`} aria-label={`Call ${name}`}>
                    <Phone size={18} aria-hidden="true" /> Call
                  </a>
                </div>
              </article>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
