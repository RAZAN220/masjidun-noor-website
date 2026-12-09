import { X } from 'lucide-react';

export default function ImageLightbox({ image, onClose }) {
  if (!image) return null;
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={image.title} onClick={onClose}>
      <button className="lightbox-close" aria-label="Close image preview" onClick={onClose}><X /></button>
      <figure onClick={(event) => event.stopPropagation()}><img src={image.imageUrl} alt={image.title} /><figcaption><strong>{image.title}</strong>{image.description && <span>{image.description}</span>}</figcaption></figure>
    </div>
  );
}
