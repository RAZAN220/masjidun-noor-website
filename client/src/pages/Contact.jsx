import { Helmet } from 'react-helmet-async';
import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react';
import CommitteeMembers from '../components/committee/CommitteeMembers';
import Reveal from '../components/common/Reveal';

export default function Contact() {
  return (
    <>
      <Helmet><title>Contact | Masjidun Noor</title><meta name="description" content="Contact Masjidun Noor Jumma Masjid in Poovarasankulam, Murunkan." /></Helmet>
      <section className="page-header"><div className="container"><span className="eyebrow">Get in Touch</span><h1>Contact Us</h1></div></section>
      <section className="section"><Reveal className="container contact-layout">
        <div className="contact-details"><h2>Masjidun Noor Jumma Masjid</h2><p><MapPin /><span><strong>Address</strong>Poovarasankulam, Murunkan, Sri Lanka</span></p><p><Phone /><span><strong>Phone</strong>Official phone number not published yet</span></p><p><Mail /><span><strong>Email</strong><a href="mailto:masjudunnoorjummamasjid@gmail.com">masjudunnoorjummamasjid@gmail.com</a></span></p><button className="button whatsapp" disabled><MessageCircle /> WhatsApp details not available</button></div>
        <div className="contact-location-card">
          <img
            className="contact-location-image"
            src="/images/masjid-interior.jpeg"
            alt="Interior of Masjidun Noor Jumma Masjid"
            loading="lazy"
          />
          <div className="contact-location-overlay" aria-hidden="true" />
          <div className="contact-location-content">
            <MapPin aria-hidden="true" />
            <span className="contact-location-eyebrow">Visit the Masjid</span>
            <h2>Google Maps location</h2>
            <p>Poovarasankulam, Murunkan, Sri Lanka</p>
            <a className="button gold" href="https://maps.app.goo.gl/uXddXaFVGZBzEr7a7" target="_blank" rel="noopener noreferrer">
              Open in Google Maps
            </a>
          </div>
        </div>
      </Reveal></section>
      <CommitteeMembers id="committee" />
    </>
  );
}
