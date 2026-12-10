import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Check, ImagePlus, LockKeyhole, Pencil, Send, Trash2 } from 'lucide-react';
import api from '../services/api';
import ErrorMessage from '../components/common/ErrorMessage';
import Loading from '../components/common/Loading';
import ImageLightbox from '../components/gallery/ImageLightbox';
import Reveal from '../components/common/Reveal';

const initialSubmission = { title: '', description: '' };
const getErrorMessage = (error, fallback) => error.response?.data?.message || fallback;

const getGalleryPhotoUrl = (item) => item.photo
  ? api.getUri({ url: `/gallery/${item._id}/photo` })
  : item.imageUrl;

export default function Gallery() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submission, setSubmission] = useState(initialSubmission);
  const [photo, setPhoto] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [adminUsernameInput, setAdminUsernameInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminToken, setAdminToken] = useState('');
  const [pendingItems, setPendingItems] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [reviewingId, setReviewingId] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editForm, setEditForm] = useState({ title: '', description: '' });
  const adminPanelRef = useRef(null);
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);
  const submissionFormRef = useRef(null);

  useEffect(() => {
    api.get('/gallery')
      .then((response) => setItems(response.data.data || []))
      .catch((error) => setLoadError(getErrorMessage(error, 'Gallery photographs could not be loaded. Please try again later.')))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const close = (event) => event.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  useEffect(() => {
    if (showAdminPanel) {
      adminPanelRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [showAdminPanel]);

  useEffect(() => {
    if (showSubmissionForm) {
      submissionFormRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [showSubmissionForm]);

  const updateSubmission = (event) => {
    setSubmission({ ...submission, [event.target.name]: event.target.value });
    setUploadMessage('');
    setUploadError('');
  };

  const updatePhoto = (event) => {
    const file = event.target.files?.[0] || null;
    setUploadMessage('');
    setUploadError('');
    if (!file) {
      setPhoto(null);
      return;
    }
    const validExtension = /\.(png|jpe?g)$/i.test(file.name);
    const validType = ['image/jpeg', 'image/png'].includes(file.type);
    if (!validExtension || !validType || file.size > 5 * 1024 * 1024) {
      setPhoto(null);
      event.target.value = '';
      setUploadError('Choose a JPG, JPEG, or PNG image that is 5 MB or smaller.');
      return;
    }
    setPhoto(file);
  };

  const submitPhoto = async (event) => {
    event.preventDefault();
    setUploading(true);
    setUploadMessage('');
    setUploadError('');
    const formElement = event.currentTarget;
    const payload = new FormData();
    payload.append('title', submission.title);
    payload.append('description', submission.description);
    if (photo) payload.append('photo', photo);
    try {
      const response = await api.post('/gallery', payload);
      setUploadMessage(response.data.message || 'Photograph submitted for committee approval.');
      setSubmission(initialSubmission);
      setPhoto(null);
      formElement.reset();
    } catch (error) {
      setUploadError(getErrorMessage(error, 'The photograph could not be submitted. Please try again.'));
    } finally {
      setUploading(false);
    }
  };

  const loginAdmin = async (event) => {
    event.preventDefault();
    setAdminLoading(true);
    setAdminError('');
    setAdminToken('');
    setPendingItems([]);
    try {
      const response = await api.post('/announcements/admin/login', {
        username: adminUsernameInput.trim(),
        password: adminPasswordInput
      });
      const token = response.data.data.token;
      setAdminToken(token);
      setAdminUsernameInput('');
      setAdminPasswordInput('');
      try {
        const pendingResponse = await api.get('/gallery/admin/pending', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPendingItems(pendingResponse.data.data || []);
      } catch (error) {
        setAdminError(getErrorMessage(error, 'You are signed in, but pending photographs could not be loaded.'));
      }
    } catch (error) {
      setAdminPasswordInput('');
      setAdminError(getErrorMessage(error, 'Administrator sign-in failed.'));
    } finally {
      setAdminLoading(false);
    }
  };

  const approvePhoto = async (id) => {
    setReviewingId(id);
    setAdminError('');
    try {
      const response = await api.patch(`/gallery/admin/${id}/approve`, {}, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setPendingItems((current) => current.filter((item) => item._id !== id));
      setItems((current) => [response.data.data, ...current]);
    } catch (error) {
      setAdminError(getErrorMessage(error, 'The photograph could not be approved.'));
    } finally {
      setReviewingId('');
    }
  };

  const rejectPhoto = async (id) => {
    if (!window.confirm('Reject and permanently remove this photo submission?')) return;
    setReviewingId(id);
    setAdminError('');
    try {
      await api.delete(`/gallery/admin/${id}`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setPendingItems((current) => current.filter((item) => item._id !== id));
    } catch (error) {
      setAdminError(getErrorMessage(error, 'The photograph could not be rejected.'));
    } finally {
      setReviewingId('');
    }
  };

  const deleteApprovedPhoto = async (id) => {
    if (!window.confirm('Delete this published Gallery photo? This cannot be undone.')) return;
    setReviewingId(id);
    setAdminError('');
    try {
      await api.delete(`/gallery/admin/${id}/approved`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setItems((current) => current.filter((item) => item._id !== id));
      setSelected((current) => current?._id === id ? null : current);
    } catch (error) {
      setAdminError(getErrorMessage(error, 'The published photo could not be deleted.'));
    } finally {
      setReviewingId('');
    }
  };

  const editApprovedPhoto = (item) => {
    setEditingId(item._id);
    setEditForm({ title: item.title, description: item.description || '' });
    setAdminError('');
  };

  const updateApprovedPhoto = async (event, id) => {
    event.preventDefault();
    setReviewingId(id);
    setAdminError('');
    try {
      const response = await api.patch(`/gallery/admin/${id}/approved`, editForm, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setItems((current) => current.map((item) => item._id === id ? response.data.data : item));
      setSelected((current) => (
        current?._id === id
          ? { ...response.data.data, imageUrl: current.imageUrl }
          : current
      ));
      setEditingId('');
      setEditForm({ title: '', description: '' });
    } catch (error) {
      setAdminError(getErrorMessage(error, 'The photo details could not be updated.'));
    } finally {
      setReviewingId('');
    }
  };

  const signOutAdmin = () => {
    setAdminToken('');
    setShowAdminPanel(false);
    setAdminUsernameInput('');
    setAdminPasswordInput('');
    setPendingItems([]);
    setAdminError('');
    setEditingId('');
    setEditForm(initialSubmission);
  };

  return (
    <>
      <Helmet><title>Gallery | Masjidun Noor</title><meta name="description" content="Photographs of Masjidun Noor and community activities." /></Helmet>
      <section className="page-header">
        <div className="container gallery-page-header">
          <div><span className="eyebrow">Our Community</span><h1>Mosque Gallery</h1></div>
          <div className="gallery-header-actions">
            <button
              className="button gold"
              type="button"
              aria-expanded={showSubmissionForm}
              onClick={() => setShowSubmissionForm((visible) => !visible)}
            >
              <ImagePlus size={17} /> {showSubmissionForm ? 'Close Form' : 'Add Photo'}
            </button>
            <button
              className="button ghost"
              type="button"
              aria-expanded={showAdminPanel}
              onClick={() => setShowAdminPanel((visible) => !visible)}
            >
              <LockKeyhole size={17} /> {showAdminPanel ? 'Close Review' : 'Committee photo review'}
            </button>
          </div>
        </div>
      </section>

      {showSubmissionForm && (
        <section className="section cream" id="gallery-upload" ref={submissionFormRef}>
          <Reveal className="container gallery-submit-wrap">
            <div className="committee-heading">
              <span className="eyebrow dark">Share With The Community</span>
              <h2>Submit a Masjid photograph</h2>
              <p>Add a title, public description, and JPG, JPEG, or PNG photo. The committee reviews submissions before they appear in the Gallery.</p>
            </div>
            <form className="gallery-upload-form" onSubmit={submitPhoto}>
              <label>
                Photo title
                <input name="title" value={submission.title} onChange={updateSubmission} required minLength={3} maxLength={120} />
              </label>
              <label className="gallery-upload-wide">
                Public description
                <textarea name="description" value={submission.description} onChange={updateSubmission} required minLength={10} maxLength={1500} rows={4} />
              </label>
              <label className="gallery-upload-wide">
                Attach photograph <span className="form-optional">(JPG, JPEG, or PNG; max 5 MB)</span>
                <input name="photo" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={updatePhoto} required />
                {photo && <span className="selected-file">{photo.name}</span>}
              </label>
              {uploadError && <p className="form-message error gallery-upload-wide" role="alert">{uploadError}</p>}
              {uploadMessage && <p className="form-message success gallery-upload-wide" role="status"><Check size={18} />{uploadMessage}</p>}
              <button className="button green gallery-upload-wide" type="submit" disabled={uploading}>
                <Send size={17} /> {uploading ? 'Submitting…' : 'Submit photograph'}
              </button>
            </form>
          </Reveal>
        </section>
      )}

      <section className="section">
        <Reveal className="container">
          {loading ? <Loading /> : loadError ? <ErrorMessage message={loadError} /> : items.length ? (
            <div className="gallery-grid">
              {items.map((item) => (
                <button className="gallery-item" key={item._id} onClick={() => setSelected({ ...item, imageUrl: getGalleryPhotoUrl(item) })}>
                  <img src={getGalleryPhotoUrl(item)} alt={item.title} loading="lazy" />
                  <span><strong>{item.title}</strong>{item.description && <small>{item.description}</small>}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-card"><h2>Gallery photographs coming soon</h2><p>Approved mosque photographs will appear here.</p></div>
          )}
        </Reveal>
      </section>

      {showAdminPanel && (
        <section className="section gallery-admin-section">
          <Reveal className="container gallery-admin-wrap">
            <div className="gallery-admin-panel" ref={adminPanelRef}>
              <div className="committee-heading">
                <span className="eyebrow dark">Committee Only</span>
                <h2>Photo submissions</h2>
              </div>
              {!adminToken ? (
                <form className="announcement-admin-form" onSubmit={loginAdmin}>
                  <label>
                    Administrator email
                    <input type="email" autoComplete="username" value={adminUsernameInput} onChange={(event) => setAdminUsernameInput(event.target.value)} required />
                  </label>
                  <label>
                    Administrator password
                    <input type="password" autoComplete="current-password" value={adminPasswordInput} onChange={(event) => setAdminPasswordInput(event.target.value)} required />
                  </label>
                  <button className="button green" type="submit" disabled={adminLoading}>
                    <LockKeyhole size={17} /> {adminLoading ? 'Signing in…' : 'Log in'}
                  </button>
                </form>
              ) : (
                <>
                  <div className="announcement-admin-session">
                    <p>Signed in as committee administrator.</p>
                    <button className="button admin-signout" type="button" onClick={signOutAdmin}>Sign out</button>
                  </div>
                  <div className="pending-gallery-list">
                    <h3>Pending photo submissions</h3>
                    {pendingItems.length ? pendingItems.map((item) => (
                      <article className="pending-gallery-item" key={item._id}>
                        <PendingGalleryPreview item={item} adminToken={adminToken} />
                        <div className="pending-gallery-copy">
                          <h4>{item.title}</h4>
                          <p>{item.description}</p>
                        </div>
                        <div className="pending-gallery-actions">
                          <button className="button green" type="button" disabled={reviewingId === item._id} onClick={() => approvePhoto(item._id)}>
                            <Check size={17} /> {reviewingId === item._id ? 'Saving…' : 'Approve'}
                          </button>
                          <button className="button gallery-reject-button" type="button" disabled={reviewingId === item._id} onClick={() => rejectPhoto(item._id)}>
                            <Trash2 size={17} /> Reject
                          </button>
                        </div>
                      </article>
                    )) : <p className="admin-empty">No photographs are waiting for approval.</p>}
                  </div>
                  <div className="pending-gallery-list">
                    <h3>Published Gallery photos</h3>
                    {items.length ? items.map((item) => (
                      <article className={`pending-gallery-item approved-gallery-item${editingId === item._id ? ' is-editing' : ''}`} key={item._id}>
                        <img className="pending-gallery-preview" src={getGalleryPhotoUrl(item)} alt={item.title} />
                        <div className="pending-gallery-copy">
                          {editingId === item._id ? (
                            <form className="approved-gallery-edit-form" onSubmit={(event) => updateApprovedPhoto(event, item._id)}>
                              <label>
                                Photo title
                                <input
                                  value={editForm.title}
                                  onChange={(event) => setEditForm({ ...editForm, title: event.target.value })}
                                  required
                                  minLength={3}
                                  maxLength={120}
                                />
                              </label>
                              <label>
                                Public description
                                <textarea
                                  value={editForm.description}
                                  onChange={(event) => setEditForm({ ...editForm, description: event.target.value })}
                                  required
                                  minLength={10}
                                  maxLength={1500}
                                  rows={3}
                                />
                              </label>
                              <div className="approved-gallery-edit-actions">
                                <button className="button green" type="submit" disabled={reviewingId === item._id}>
                                  <Check size={17} /> {reviewingId === item._id ? 'Saving…' : 'Save'}
                                </button>
                                <button className="button admin-signout" type="button" onClick={() => setEditingId('')}>Cancel</button>
                              </div>
                            </form>
                          ) : (
                            <>
                              <h4>{item.title}</h4>
                              <p>{item.description}</p>
                            </>
                          )}
                        </div>
                        {editingId !== item._id && (
                          <div className="pending-gallery-actions">
                            <button
                              className="button gallery-edit-button"
                              type="button"
                              onClick={() => editApprovedPhoto(item)}
                            >
                              <Pencil size={17} /> Edit
                            </button>
                            <button
                              className="button gallery-reject-button"
                              type="button"
                              aria-label={`Delete ${item.title}`}
                              disabled={reviewingId === item._id}
                              onClick={() => deleteApprovedPhoto(item._id)}
                            >
                              <Trash2 size={17} /> {reviewingId === item._id ? 'Deleting…' : 'Delete'}
                            </button>
                          </div>
                        )}
                      </article>
                    )) : <p className="admin-empty">No published photos to manage.</p>}
                  </div>
                </>
              )}
              {adminError && <p className="form-message error" role="alert">{adminError}</p>}
            </div>
          </Reveal>
        </section>
      )}
      <ImageLightbox image={selected} onClose={() => setSelected(null)} />
    </>
  );
}

function PendingGalleryPreview({ item, adminToken }) {
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let objectUrl;
    api.get(`/gallery/admin/${item._id}/photo`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      responseType: 'blob'
    }).then((response) => {
      if (!active) return;
      objectUrl = window.URL.createObjectURL(response.data);
      setImageUrl(objectUrl);
    }).catch((requestError) => {
      if (active) setError(getErrorMessage(requestError, 'Preview could not be loaded.'));
    });
    return () => {
      active = false;
      if (objectUrl) window.URL.revokeObjectURL(objectUrl);
    };
  }, [item._id, adminToken]);

  if (error) return <p className="gallery-preview-error" role="alert">{error}</p>;
  if (!imageUrl) return <div className="gallery-preview-placeholder">Loading preview…</div>;
  return <img className="pending-gallery-preview" src={imageUrl} alt={`Preview of ${item.title}`} />;
}
