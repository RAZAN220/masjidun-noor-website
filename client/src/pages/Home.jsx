import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Bell, HeartHandshake } from 'lucide-react';
import api from '../services/api';
import Loading from '../components/common/Loading';

export default function Home() {
  const [prayer, setPrayer] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([api.get('/prayer-times'), api.get('/announcements')]).then(([p, a]) => {
      if (p.status === 'fulfilled') setPrayer(p.value.data.data);
      if (a.status === 'fulfilled') setAnnouncements(a.value.data.data?.slice(0, 3) || []);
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
    ['Asr (Hanafi)', todayEntry.asr_hanafi],
    ['Maghrib', todayEntry.magrib],
    ['Isha', todayEntry.isha]
  ] : null;

  return (
    <>
      <Helmet><title>Masjidun Noor | Official Mosque Website</title><meta name="description" content="Official website of Masjidun Noor Jumma Masjid in Poovarasankulam, Murunkan, Sri Lanka." /></Helmet>
      <section className="hero">
        <div className="hero-overlay" />
        <div className="container hero-content">
          <span className="eyebrow">Poovarasankulam · Murunkan</span>
          <h1>Welcome to Masjidun Noor</h1>
          <p>A Place of Worship, Unity and Peace</p>
          <div className="hero-actions"><Link className="button gold" to="/prayer-times">View Prayer Times</Link><Link className="button ghost" to="/about">Discover Our Masjid</Link></div>
        </div>
      </section>

      <section className="section">
        <div className="container home-grid">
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
        </div>
      </section>

      <section className="section cream">
        <div className="container">
          <div className="section-heading"><div><span className="eyebrow dark">Community Updates</span><h2>Latest Announcements</h2></div><Link className="text-link" to="/announcements">All announcements <ArrowRight size={17} /></Link></div>
          {announcements.length ? <div className="card-grid">{announcements.map((item) => <AnnouncementCard key={item._id} item={item} />)}</div> : <div className="empty-card"><Bell /><p>No announcements have been published yet.</p></div>}
        </div>
      </section>

      <section className="support-band"><div className="container support-inner"><div><span className="eyebrow">Community Support</span><h2>Support Masjidun Noor</h2><p>Your contributions help maintain the Masjid and support community activities.</p></div><Link className="button gold" to="/donate">Donate securely via bank transfer</Link></div></section>
    </>
  );
}

function AnnouncementCard({ item }) {
  return <article className="announcement-card">{item.imageUrl && <img src={item.imageUrl} alt="" loading="lazy" />}<div><span className="tag">{item.category}</span><h3>{item.title}</h3><p>{item.description}</p><time>{new Date(item.date).toLocaleDateString()}</time></div></article>;
}
