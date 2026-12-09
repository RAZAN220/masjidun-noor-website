import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import api from '../services/api';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';

export default function PrayerTimes() {
  const [times, setTimes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get('/prayer-times').then((r) => setTimes(r.data.data)).catch(() => setError('Prayer times could not be loaded.')).finally(() => setLoading(false));
  }, []);
  const prayers = [['Fajr','fajr'],['Dhuhr','dhuhr'],['Asr','asr'],['Maghrib','maghrib'],['Isha','isha']];
  return (
    <>
      <Helmet><title>Prayer Times | Masjidun Noor</title><meta name="description" content="Daily local mosque-provided prayer times for Masjidun Noor." /></Helmet>
      <section className="page-header"><div className="container"><span className="eyebrow">Daily Schedule</span><h1>Prayer Times</h1></div></section>
      <section className="section"><div className="container">
        {loading && <Loading label="Loading local prayer times" />}
        {!loading && error && <ErrorMessage message={error} />}
        {!loading && !error && !times && <div className="empty-card"><h2>Timings unavailable</h2><p>Mosque-provided prayer timings have not been published yet. Please contact the Masjid committee for the latest schedule.</p></div>}
        {!loading && times && <>
          <div className="schedule-note">Local mosque-provided timings · Last updated {times.updatedAt ? new Date(times.updatedAt).toLocaleDateString() : 'Not available'}</div>
          <div className="prayer-grid">{prayers.map(([label,key]) => <article className="prayer-card" key={key}><span>{label}</span><strong>{times[key] || '—'}</strong></article>)}</div>
          <article className="jumma-card"><div><span>Jumma Prayer</span><h2>{times.jumma || 'Time not available'}</h2></div><p>Friday congregational prayer</p></article>
        </>}
      </div></section>
    </>
  );
}
