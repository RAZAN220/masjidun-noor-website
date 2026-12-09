import { Helmet } from 'react-helmet-async';
import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react';

export default function Contact() {
  return (
    <>
      <Helmet><title>Contact | Masjidun Noor</title><meta name="description" content="Contact Masjidun Noor Jumma Masjid in Poovarasankulam, Murunkan." /></Helmet>
      <section className="page-header"><div className="container"><span className="eyebrow">Get in Touch</span><h1>Contact Us</h1></div></section>
      <section className="section"><div className="container contact-layout">
        <div className="contact-details"><h2>Masjidun Noor Jumma Masjid</h2><p><MapPin /><span><strong>Address</strong>Poovarasankulam, Murunkan, Sri Lanka</span></p><p><Phone /><span><strong>Phone</strong>Official phone number not published yet</span></p><p><Mail /><span><strong>Email</strong><a href="mailto:masjudunnoorjummamasjid@gmail.com">masjudunnoorjummamasjid@gmail.com</a></span></p><button className="button whatsapp" disabled><MessageCircle /> WhatsApp details not available</button></div>
        <div className="map-placeholder"><MapPin /><h2>Google Maps location</h2><p>The official Masjid map link will be published once confirmed.</p></div>
      </div></section>
    </>
  );
}
