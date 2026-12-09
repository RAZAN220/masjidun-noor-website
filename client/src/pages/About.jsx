import { Helmet } from 'react-helmet-async';

export default function About() {
  return (
    <>
      <Helmet><title>About Us | Masjidun Noor</title><meta name="description" content="Learn about Masjidun Noor Jumma Masjid and its mission." /></Helmet>
      <section className="page-header"><div className="container"><span className="eyebrow">Our Masjid</span><h1>About Masjidun Noor</h1></div></section>
      <section className="section"><div className="container about-layout">
        <div><span className="eyebrow dark">Introduction</span><h2>Serving faith, unity and community</h2><p>Masjidun Noor Jumma Masjid is a place of worship and gathering for the Muslim community of Poovarasankulam and surrounding areas. The Masjid provides a welcoming space for prayer, reflection and community connection.</p></div>
        <div className="pattern-panel"><strong>بِسْمِ الله</strong><span>In the name of Allah</span></div>
      </div></section>
      <section className="section cream"><div className="container two-column">
        <article><h2>Our History</h2><p className="placeholder-text">Official historical information is currently being prepared. Please contact the Masjid committee to contribute verified dates and milestones.</p></article>
        <article><h2>Mission & Vision</h2><h3>Mission</h3><p>To provide a peaceful place for worship and nurture a caring, knowledgeable and united community.</p><h3>Vision</h3><p>To remain an accessible centre for worship, Islamic learning and positive community service.</p></article>
      </div></section>
      <section className="section"><div className="container"><span className="eyebrow dark">Community Life</span><h2>Activities & Services</h2><div className="card-grid"><article className="feature-card"><h3>Daily & Jumma Prayers</h3><p>Congregational prayer and religious observance.</p></article><article className="feature-card"><h3>Islamic Education</h3><p>Religious learning and guidance for the community.</p></article><article className="feature-card"><h3>Community Support</h3><p>Shared care and support for people in need.</p></article></div></div></section>
    </>
  );
}
