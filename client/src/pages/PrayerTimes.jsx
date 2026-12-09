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
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const now = new Date();
  const monthName = monthNames[now.getMonth()];
  const todayEntry = times?.monthlyPrayerTimes?.[monthName]?.find(
    (item) => Number(item.date.split('-')[0]) === now.getDate()
  );
  const todayTimes = todayEntry ? {
    fajr: todayEntry.fajr,
    sunrise: todayEntry.sunrise,
    dhuhr: todayEntry.luhr,
    asr: todayEntry.asr_shafie,
    asrHanafi: todayEntry.asr_hanafi,
    maghrib: todayEntry.magrib,
    isha: todayEntry.isha
  } : null;
  const prayers = [['Fajr','fajr'],['Sunrise','sunrise'],['Dhuhr','dhuhr'],['Asr (Shafi)','asr'],['Asr (Hanafi)','asrHanafi'],['Maghrib','maghrib'],['Isha','isha']];
  return (
    <>
      <Helmet><title>Prayer Times | Masjidun Noor</title><meta name="description" content="Daily local mosque-provided prayer times for Masjidun Noor." /></Helmet>
      <section className="page-header"><div className="container"><span className="eyebrow">Daily Schedule</span><h1>Prayer Times</h1></div></section>
      <section className="section"><div className="container">
        {loading && <Loading label="Loading local prayer times" />}
        {!loading && error && <ErrorMessage message={error} />}
        {!loading && !error && !times && <div className="empty-card"><h2>Timings unavailable</h2><p>Mosque-provided prayer timings have not been published yet. Please contact the Masjid committee for the latest schedule.</p></div>}
        {!loading && times && <>
          <div className="schedule-note">{times.location} · {times.zone}</div>
          {todayTimes && <div className="schedule-note">Today: {now.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</div>}
          <div className="prayer-grid">{prayers.map(([label,key]) => <article className="prayer-card" key={key}><span>{label}</span><strong>{todayTimes?.[key] || '—'}</strong></article>)}</div>
          {times.importantNote && <article className="jumma-card"><div><span>Important Note</span><h2>{times.importantNote}</h2></div><p>Published timetable guidance</p></article>}
          {times.apartmentPrayerTimeDifferences && <article className="timing-note"><h2>Apartment prayer-time differences</h2><div>{Object.entries(times.apartmentPrayerTimeDifferences).map(([level, values]) => <p key={level}><strong>{level.replaceAll('_',' ')}</strong>: Fajr {values.Fajr}, Sunrise {values.Sunrise}, Maghrib {values.Magrib}, Isha {values.Isha}</p>)}</div></article>}
        </>}
      </div></section>
    </>
  );
}
