import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import api from '../services/api';
import Loading from '../components/common/Loading';
import ImageLightbox from '../components/gallery/ImageLightbox';

export default function Gallery() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/gallery').then((r) => setItems(r.data.data || [])).catch(() => setItems([])).finally(() => setLoading(false)); }, []);
  useEffect(() => {
    const close = (event) => event.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  return (
    <>
      <Helmet><title>Gallery | Masjidun Noor</title><meta name="description" content="Photographs of Masjidun Noor and community activities." /></Helmet>
      <section className="page-header"><div className="container"><span className="eyebrow">Our Community</span><h1>Mosque Gallery</h1></div></section>
      <section className="section"><div className="container">
        {loading ? <Loading /> : items.length ? <div className="gallery-grid">{items.map((item) => <button className="gallery-item" key={item._id} onClick={() => setSelected(item)}><img src={item.imageUrl} alt={item.title} loading="lazy" /><span><strong>{item.title}</strong>{item.description && <small>{item.description}</small>}</span></button>)}</div> : <div className="empty-card"><h2>Gallery photographs coming soon</h2><p>Approved mosque photographs will appear here.</p></div>}
      </div></section>
      <ImageLightbox image={selected} onClose={() => setSelected(null)} />
    </>
  );
}
