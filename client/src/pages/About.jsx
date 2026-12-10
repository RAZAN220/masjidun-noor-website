import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import api from '../services/api';
import Reveal from '../components/common/Reveal';

const defaultServices = [
  { title: 'Daily & Jumma Prayers', description: 'Congregational prayer and religious observance.' },
  { title: 'Islamic Education', description: 'Religious learning and guidance for the community.' },
  { title: 'Community Support', description: 'Shared care and support for people in need.' }
];

export default function About() {
  const [masjidInfo, setMasjidInfo] = useState(null);
  const services = Array.isArray(masjidInfo?.services) && masjidInfo.services.length
    ? masjidInfo.services
    : defaultServices;

  useEffect(() => {
    api.get('/masjid')
      .then(({ data }) => setMasjidInfo(data.data))
      .catch(() => {});
  }, []);

  return (
    <>
      <Helmet><title>About Us | Masjidun Noor</title><meta name="description" content="Learn about Masjidun Noor Jumma Masjid and its mission." /></Helmet>
      <section className="page-header"><div className="container"><span className="eyebrow">Our Masjid</span><h1>About Masjidun Noor</h1></div></section>
      <section className="section"><Reveal className="container about-layout">
        <div><span className="eyebrow dark">Introduction</span><h2>{masjidInfo?.aboutHeading || 'Serving faith, unity and community'}</h2><p>{masjidInfo?.aboutDescription || 'Masjidun Noor Jumma Masjid is a place of worship and gathering for the Muslim community of Poovarasankulam and surrounding areas. The Masjid provides a welcoming space for prayer, reflection and community connection.'}</p></div>
        <div className="pattern-panel"><strong>بِسْمِ الله</strong><span>In the name of Allah</span></div>
      </Reveal></section>
      <section className="section cream"><Reveal className="container two-column">
        <article><h2>Our History</h2><p className="placeholder-text">{masjidInfo?.aboutHistory || 'Official historical information is currently being prepared. Please contact the Masjid committee to contribute verified dates and milestones.'}</p></article>
        <article><h2>Mission & Vision</h2><h3>Mission</h3><p>{masjidInfo?.mission || 'To provide a peaceful place for worship and nurture a caring, knowledgeable and united community.'}</p><h3>Vision</h3><p>{masjidInfo?.vision || 'To remain an accessible centre for worship, Islamic learning and positive community service.'}</p></article>
      </Reveal></section>
      <section className="section"><Reveal className="container"><span className="eyebrow dark">Community Life</span><h2>Activities & Services</h2><div className="card-grid">{services.map((service) => <article className="feature-card" key={service._id || service.title}><h3>{service.title}</h3><p>{service.description}</p></article>)}</div></Reveal></section>
    </>
  );
}
