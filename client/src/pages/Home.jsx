import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, Clock, Bell, HeartHandshake } from 'lucide-react';
import api from '../services/api';
import Loading from '../components/common/Loading';
import CommitteeMembers from '../components/committee/CommitteeMembers';
import Reveal from '../components/common/Reveal';

export default function Home() {
  const [prayer, setPrayer] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [heroImage, setHeroImage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      api.get('/prayer-times'),
      api.get('/announcements'),
      api.get('/masjid')
    ]).then(([p, a, masjid]) => {
      if (p.status === 'fulfilled') setPrayer(p.value.data.data);
      if (a.status === 'fulfilled') setAnnouncements(a.value.data.data?.slice(0, 3) || []);
      if (masjid.status === 'fulfilled' && masjid.value.data.data?.heroBackground) {
        setHeroImage(api.getUri({ url: '/masjid/hero-background' }));
      }
      setLoading(false);
    });
  }, []);

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const now = new Date();
  const monthName = monthNames[now.getMonth()];
  const todayEntry = prayer?.monthlyPrayerTimes?.[monthName]?.find(
    (item) => Number(item.date.split('-')[0]) === now.getDate()
  );
  const todayTimes = todayEntry ? [
    ['Fajr', todayEntry.fajr],
    ['Sunrise', todayEntry.sunrise],
    ['Dhuhr', todayEntry.luhr],
    ['Asr (Shafi)', todayEntry.asr_shafie],
    ['Maghrib', todayEntry.magrib],
    ['Isha', todayEntry.isha]
  ] : null;

  return (
    <>
      <Helmet><title>Masjidun Noor | Official Mosque Website</title><meta name="description" content="Official website of Masjidun Noor Jumma Masjid in Poovarasankulam, Murunkan, Sri Lanka." /></Helmet>
      <section
        className="hero"
        style={heroImage ? {
          backgroundImage: `url("${heroImage}")`
        } : undefined}
      >
        <div className="hero-overlay" />
        <Reveal className="container hero-content">
          <span className="eyebrow">Poovarasankulam · Murunkan</span>
          <h1>Welcome to Masjidun Noor</h1>
          <p>A Place of Worship, Unity and Peace</p>
          <div className="hero-actions"><Link className="button gold" to="/prayer-times">View Prayer Times</Link><Link className="button ghost" to="/about">Discover Our Masjid</Link></div>
          <a className="hero-scroll-link" href="#welcome"><span>Explore the Masjid</span><ArrowDown size={16} aria-hidden="true" /></a>
        </Reveal>
      </section>

      <section className="section" id="welcome">
        <Reveal className="container home-grid">
          <article className="welcome-card">
            <span className="section-icon"><HeartHandshake /></span>
            <span className="eyebrow dark">Our Masjid</span>
            <h2>A welcoming place for prayer and community</h2>
            <p>Masjidun Noor Jumma Masjid serves the Muslim community in Poovarasankulam, Murunkan, through worship, learning and compassionate community support.</p>
            <Link className="text-link" to="/about">Learn about us <ArrowRight size={17} /></Link>
          </article>
          <article className="preview-card">
            <div className="card-heading"><div><Clock /><span>Local Prayer Times</span></div><Link to="/prayer-times">View all</Link></div>
            {loading ? <Loading label="Loading prayer times" /> : prayer ? (
              <div className="mini-prayers">
                {todayTimes ? todayTimes.map(([name, time]) => <div key={name}><span>{name}</span><strong>{time}</strong></div>) : <p className="muted">Today's timetable is not available.</p>}
              </div>
            ) : <p className="muted">Mosque-provided timings are not available yet.</p>}
          </article>
        </Reveal>
      </section>

      <CommitteeMembers />

      <section className="section cream">
        <Reveal className="container">
          <div className="section-heading"><div><span className="eyebrow dark">Community Updates</span><h2>Latest Announcements</h2></div><div className="announcement-heading-actions"><Link className="text-link" to="/announcements#admin-review">Add Announcement <ArrowRight size={17} /></Link><Link className="text-link" to="/announcements">All announcements <ArrowRight size={17} /></Link></div></div>
          {announcements.length ? <div className="card-grid">{announcements.map((item) => <AnnouncementCard key={item._id} item={item} />)}</div> : <div className="empty-card"><Bell /><p>No announcements have been published yet.</p></div>}
        </Reveal>
      </section>

      <section className="support-band"><Reveal className="container support-inner"><div><span className="eyebrow">Community Support</span><h2>Support Masjidun Noor</h2><p>Your contributions help maintain the Masjid and support community activities.</p></div><Link className="button gold" to="/donate">Donate securely via bank transfer</Link></Reveal></section>
    </>
  );
}

function AnnouncementCard({ item }) {
  const imageSrc = item.imageUrl || (
    item.attachment?.contentType === 'image/jpeg'
      ? api.getUri({ url: `/announcements/${item._id}/image` })
      : ''
  );
  return <article className="announcement-card">{imageSrc && <img src={imageSrc} alt={`${item.title} announcement attachment`} loading="lazy" />}<div><span className="tag">{item.category}</span><h3>{item.title}</h3><p>{item.description}</p><time>{new Date(item.date).toLocaleDateString()}</time>{item.attachment && <a className="announcement-attachment" href={api.getUri({ url: `/announcements/${item._id}/attachment` })} download><span>{item.attachment.contentType === 'image/jpeg' ? 'Download image' : item.attachment.filename}</span></a>}</div></article>;
}
