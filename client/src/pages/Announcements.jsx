import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import api from '../services/api';
import Loading from '../components/common/Loading';

export default function Announcements() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/announcements').then((r) => setItems(r.data.data || [])).catch(() => setItems([])).finally(() => setLoading(false)); }, []);
  return (
    <>
      <Helmet><title>Announcements | Masjidun Noor</title></Helmet>
      <section className="page-header"><div className="container"><span className="eyebrow">Community Noticeboard</span><h1>Announcements</h1></div></section>
      <section className="section"><div className="container">
        {loading ? <Loading /> : items.length ? <div className="announcement-list">{items.map((item) => <article className="announcement-row" key={item._id}>{item.imageUrl && <img src={item.imageUrl} alt="" loading="lazy" />}<div><span className="tag">{item.category}</span><h2>{item.title}</h2><p>{item.description}</p><time>{new Date(item.date).toLocaleDateString()}</time></div></article>)}</div> : <div className="empty-card"><h2>No announcements</h2><p>There are no published announcements at this time.</p></div>}
      </div></section>
    </>
  );
}
