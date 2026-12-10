import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Check, FileDown, LockKeyhole, Send } from 'lucide-react';
import api from '../services/api';
import ErrorMessage from '../components/common/ErrorMessage';
import Loading from '../components/common/Loading';
import Reveal from '../components/common/Reveal';

const initialForm = { title: '', category: 'General', description: '', expiryDate: '' };
const getErrorMessage = (error, fallback) => error.response?.data?.message || fallback;

export default function Announcements() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(initialForm);
  const [attachment, setAttachment] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState('');
  const [submissionError, setSubmissionError] = useState('');
  const [adminUsernameInput, setAdminUsernameInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminToken, setAdminToken] = useState('');
  const [pendingItems, setPendingItems] = useState([]);
  const [adminItems, setAdminItems] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [approvingId, setApprovingId] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editForm, setEditForm] = useState(initialForm);
  const [editAttachment, setEditAttachment] = useState(null);
  const [removeCurrentAttachment, setRemoveCurrentAttachment] = useState(false);
  const [savingAnnouncementId, setSavingAnnouncementId] = useState('');
  const [showAdminPanel, setShowAdminPanel] = useState(() => window.location.hash === '#admin-review');
  const adminPanelRef = useRef(null);

  useEffect(() => {
    api.get('/announcements')
      .then((response) => setItems(response.data.data || []))
      .catch((error) => setLoadError(getErrorMessage(error, 'Announcements could not be loaded. Please try again later.')))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (showAdminPanel) {
      adminPanelRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [showAdminPanel]);

  const updateForm = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setSubmissionMessage('');
    setSubmissionError('');
  };

  const updateAttachment = (event) => {
    const file = event.target.files?.[0] || null;
    setSubmissionMessage('');
    setSubmissionError('');
    if (!file) {
      setAttachment(null);
      return;
    }
    const validExtension = /\.(pdf|jpe?g)$/i.test(file.name);
    const validType = ['application/pdf', 'image/jpeg'].includes(file.type);
    if (!validExtension || !validType || file.size > 5 * 1024 * 1024) {
      setAttachment(null);
      event.target.value = '';
      setSubmissionError('Choose a PDF, JPG, or JPEG file that is 5 MB or smaller.');
      return;
    }
    setAttachment(file);
  };

  const submitAnnouncement = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setSubmissionMessage('');
    setSubmissionError('');
    const formElement = event.currentTarget;
    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => payload.append(key, value));
    if (attachment) payload.append('attachment', attachment);
    try {
      const response = await api.post('/announcements', payload, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setSubmissionMessage(response.data.message || 'Announcement added and published.');
      setItems((current) => [response.data.data, ...current]);
      setAdminItems((current) => [response.data.data, ...current]);
      setForm(initialForm);
      setAttachment(null);
      formElement.reset();
    } catch (error) {
      setSubmissionError(getErrorMessage(error, 'Your announcement could not be submitted. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const loginAdmin = async (event) => {
    event.preventDefault();
    setAdminLoading(true);
    setAdminError('');
    setAdminToken('');
    setPendingItems([]);
    setAdminItems([]);
    try {
      const loginResponse = await api.post('/announcements/admin/login', {
        username: adminUsernameInput.trim(),
        password: adminPasswordInput
      });
      const token = loginResponse.data.data.token;
      setAdminToken(token);
      setAdminUsernameInput('');
      setAdminPasswordInput('');
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [pendingResponse, publishedResponse] = await Promise.all([
          api.get('/announcements/admin/pending', { headers }),
          api.get('/announcements/admin/published', { headers })
        ]);
        setPendingItems(pendingResponse.data.data || []);
        setAdminItems(publishedResponse.data.data || []);
      } catch (error) {
        setAdminError(getErrorMessage(error, 'You are signed in, but pending announcements could not be loaded.'));
      }
    } catch (error) {
      setAdminPasswordInput('');
      setAdminError(getErrorMessage(error, 'Administrator sign-in failed.'));
    } finally {
      setAdminLoading(false);
    }
  };

  const approveAnnouncement = async (id) => {
    setApprovingId(id);
    setAdminError('');
    try {
      const response = await api.patch(`/announcements/admin/${id}/approve`, {}, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setPendingItems((current) => current.filter((item) => item._id !== id));
      setItems((current) => [response.data.data, ...current]);
      setAdminItems((current) => [response.data.data, ...current]);
    } catch (error) {
      setAdminError(getErrorMessage(error, 'The announcement could not be approved.'));
    } finally {
      setApprovingId('');
    }
  };

  const updateEditAttachment = (event) => {
    const file = event.target.files?.[0] || null;
    setAdminError('');
    if (!file) {
      setEditAttachment(null);
      return;
    }
    const validExtension = /\.(pdf|jpe?g)$/i.test(file.name);
    const validType = ['application/pdf', 'image/jpeg'].includes(file.type);
    if (!validExtension || !validType || file.size > 5 * 1024 * 1024) {
      setEditAttachment(null);
      setRemoveCurrentAttachment(false);
      event.target.value = '';
      setAdminError('Choose a PDF, JPG, or JPEG file that is 5 MB or smaller.');
      return;
    }
    setEditAttachment(file);
    setRemoveCurrentAttachment(false);
  };

  const startEditingAnnouncement = (item) => {
    setEditingId(item._id);
    setEditForm({
      title: item.title,
      category: item.category,
      description: item.description,
      expiryDate: item.expiryDate || ''
    });
    setEditAttachment(null);
    setRemoveCurrentAttachment(false);
    setAdminError('');
  };

  const cancelEditingAnnouncement = () => {
    setEditingId('');
    setEditForm(initialForm);
    setEditAttachment(null);
    setRemoveCurrentAttachment(false);
    setAdminError('');
  };

  const saveAnnouncement = async (event, id) => {
    event.preventDefault();
    setSavingAnnouncementId(id);
    setAdminError('');
    const payload = new FormData();
    Object.entries(editForm).forEach(([key, value]) => payload.append(key, value));
    if (editAttachment) payload.append('attachment', editAttachment);
    if (removeCurrentAttachment) payload.append('removeAttachment', 'true');
    try {
      const response = await api.patch(`/announcements/admin/${id}`, payload, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      const updated = response.data.data;
      setAdminItems((current) => current.map((item) => item._id === id ? updated : item));
      const today = new Intl.DateTimeFormat('en', {
        timeZone: 'Asia/Colombo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(new Date()).reduce((values, part) => {
        values[part.type] = part.value;
        return values;
      }, {});
      const todayInColombo = `${today.year}-${today.month}-${today.day}`;
      setItems((current) => {
        const remaining = current.filter((item) => item._id !== id);
        if (updated.expiryDate && updated.expiryDate < todayInColombo) return remaining;
        return [updated, ...remaining].sort((first, second) => new Date(second.date) - new Date(first.date));
      });
      setEditingId('');
      setEditForm(initialForm);
      setEditAttachment(null);
      setRemoveCurrentAttachment(false);
    } catch (error) {
      setAdminError(getErrorMessage(error, 'The announcement could not be updated.'));
    } finally {
      setSavingAnnouncementId('');
    }
  };

  const deleteAnnouncement = async (id) => {
    if (!window.confirm('Delete this published announcement permanently?')) return;
    setSavingAnnouncementId(id);
    setAdminError('');
    try {
      await api.delete(`/announcements/admin/${id}`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setAdminItems((current) => current.filter((item) => item._id !== id));
      setItems((current) => current.filter((item) => item._id !== id));
      if (editingId === id) cancelEditingAnnouncement();
    } catch (error) {
      setAdminError(getErrorMessage(error, 'The announcement could not be deleted.'));
    } finally {
      setSavingAnnouncementId('');
    }
  };

  const signOutAdmin = () => {
    setAdminToken('');
    setShowAdminPanel(false);
    setAdminUsernameInput('');
    setAdminPasswordInput('');
    setPendingItems([]);
    setAdminItems([]);
    setAdminError('');
    setEditingId('');
    setEditForm(initialForm);
    setEditAttachment(null);
    setRemoveCurrentAttachment(false);
    setForm(initialForm);
    setAttachment(null);
    setSubmissionMessage('');
    setSubmissionError('');
  };

  return (
    <>
      <Helmet><title>Announcements | Masjidun Noor</title></Helmet>
      <section className="page-header">
        <div className="container announcement-page-header">
          <div>
            <span className="eyebrow">Community Noticeboard</span>
            <h1>Announcements</h1>
            <p>Updates and notices for the Masjidun Noor community.</p>
          </div>
          <button
            className="button gold announcement-admin-toggle"
            type="button"
            aria-expanded={showAdminPanel}
            onClick={() => setShowAdminPanel((visible) => !visible)}
          >
            <LockKeyhole size={17} /> {showAdminPanel ? 'Close Form' : 'Add Announcement'}
          </button>
        </div>
      </section>

      <section className="section">
        <Reveal className="container">
          <div className="section-heading announcement-list-heading">
            <div><span className="eyebrow dark">Community Updates</span><h2>Latest Announcements</h2></div>
          </div>
          {loading ? <Loading /> : loadError ? <ErrorMessage message={loadError} /> : items.length ? (
            <div className="announcement-list">
              {items.map((item) => <AnnouncementRow key={item._id} item={item} />)}
            </div>
          ) : (
            <div className="empty-card"><h2>No announcements</h2><p>There are no published announcements at this time.</p></div>
          )}
        </Reveal>
      </section>

      {showAdminPanel && (
        <section className="section announcement-admin-section" id="admin-review" ref={adminPanelRef}>
          <Reveal className="container announcement-form-wrap">
            <div className="committee-heading">
              <span className="eyebrow dark">Committee Only</span>
              <h2>Announcement Administration</h2>
            </div>
            {!adminToken ? (
              <form className="announcement-admin-form" onSubmit={loginAdmin}>
                <label htmlFor="announcement-admin-username">Administrator email</label>
                <input
                  id="announcement-admin-username"
                  type="email"
                  autoComplete="username"
                  value={adminUsernameInput}
                  onChange={(event) => setAdminUsernameInput(event.target.value)}
                  required
                />
                <label htmlFor="announcement-admin-password">Administrator password</label>
                <input
                  id="announcement-admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={adminPasswordInput}
                  onChange={(event) => setAdminPasswordInput(event.target.value)}
                  required
                />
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
                <div className="announcement-admin-create">
                  <h3>Add Announcement</h3>
                  <p>Announcements created here are published immediately.</p>
                  <form className="announcement-form" onSubmit={submitAnnouncement}>
                    <label>
                      Announcement title
                      <input name="title" value={form.title} onChange={updateForm} required minLength={3} maxLength={120} />
                    </label>
                    <label>
                      Category
                      <select name="category" value={form.category} onChange={updateForm} required>
                        <option>Prayer</option>
                        <option>Events</option>
                        <option>Community</option>
                        <option>General</option>
                      </select>
                    </label>
                    <label>
                      Expiry date <span className="form-optional">(optional; visible through this date)</span>
                      <input name="expiryDate" type="date" value={form.expiryDate} onChange={updateForm} />
                    </label>
                    <label className="announcement-form-wide">
                      Details
                      <textarea name="description" value={form.description} onChange={updateForm} required minLength={10} maxLength={3000} rows={6} />
                    </label>
                    <label className="announcement-form-wide">
                      Attachment <span className="form-optional">(optional, PDF, JPG, or JPEG; max 5 MB)</span>
                      <input name="attachment" type="file" accept=".pdf,.jpg,.jpeg,application/pdf,image/jpeg" onChange={updateAttachment} />
                      {attachment && <span className="selected-file">{attachment.name}</span>}
                    </label>
                    {submissionError && <p className="form-message error announcement-form-wide" role="alert">{submissionError}</p>}
                    {submissionMessage && <p className="form-message success announcement-form-wide" role="status"><Check size={18} />{submissionMessage}</p>}
                    <button className="button green announcement-form-wide" type="submit" disabled={submitting}>
                      <Send size={17} /> {submitting ? 'Publishing…' : 'Add and publish announcement'}
                    </button>
                  </form>
                </div>
              </>
            )}
            {adminError && <p className="form-message error" role="alert">{adminError}</p>}
            {adminToken && (
              <>
                {pendingItems.length > 0 && (
                  <div className="pending-announcement-list">
                    <h3>Pending submissions</h3>
                    {pendingItems.map((item) => (
                      <article className="pending-announcement" key={item._id}>
                        <div>
                          <span className="tag">{item.category}</span>
                          <h3>{item.title}</h3>
                          <p>{item.description}</p>
                          <AttachmentLink item={item} adminToken={adminToken} />
                        </div>
                        <button className="button green" type="button" disabled={approvingId === item._id} onClick={() => approveAnnouncement(item._id)}>
                          <Check size={17} /> {approvingId === item._id ? 'Approving…' : 'Approve'}
                        </button>
                      </article>
                    ))}
                  </div>
                )}

                <div className="published-announcement-list">
                  <h3>Published announcements</h3>
                  {adminItems.length ? adminItems.map((item) => (
                    <article className="published-announcement" key={item._id}>
                      {editingId === item._id ? (
                        <form className="announcement-form published-announcement-edit" onSubmit={(event) => saveAnnouncement(event, item._id)}>
                          <label>
                            Announcement title
                            <input value={editForm.title} onChange={(event) => setEditForm({ ...editForm, title: event.target.value })} required minLength={3} maxLength={120} />
                          </label>
                          <label>
                            Category
                            <select value={editForm.category} onChange={(event) => setEditForm({ ...editForm, category: event.target.value })} required>
                              <option>Prayer</option>
                              <option>Events</option>
                              <option>Community</option>
                              <option>General</option>
                            </select>
                          </label>
                          <label>
                            Expiry date <span className="form-optional">(optional; visible through this date)</span>
                            <input type="date" value={editForm.expiryDate} onChange={(event) => setEditForm({ ...editForm, expiryDate: event.target.value })} />
                          </label>
                          <label className="announcement-form-wide">
                            Details
                            <textarea value={editForm.description} onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} required minLength={10} maxLength={3000} rows={5} />
                          </label>
                          <label className="announcement-form-wide">
                            Attachment <span className="form-optional">(optional, PDF, JPG, or JPEG; max 5 MB)</span>
                            {item.attachment && <span className="selected-file">Current file: {item.attachment.filename}</span>}
                            <input type="file" accept=".pdf,.jpg,.jpeg,application/pdf,image/jpeg" onChange={updateEditAttachment} />
                            {editAttachment && <span className="selected-file">Replacement file: {editAttachment.name}</span>}
                          </label>
                          {item.attachment && (
                            <label className="remove-attachment-option announcement-form-wide">
                              <input
                                type="checkbox"
                                checked={removeCurrentAttachment}
                                disabled={Boolean(editAttachment)}
                                onChange={(event) => setRemoveCurrentAttachment(event.target.checked)}
                              />
                              Remove current attachment
                            </label>
                          )}
                          <div className="published-announcement-edit-actions announcement-form-wide">
                            <button className="button green" type="submit" disabled={savingAnnouncementId === item._id}>
                              <Check size={17} /> {savingAnnouncementId === item._id ? 'Saving…' : 'Save changes'}
                            </button>
                            <button className="button admin-signout" type="button" disabled={savingAnnouncementId === item._id} onClick={cancelEditingAnnouncement}>Cancel</button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="published-announcement-content">
                            <span className="tag">{item.category}</span>
                            <h4>{item.title}</h4>
                            <p>{item.description}</p>
                            <time dateTime={item.date}>{new Date(item.date).toLocaleDateString()}</time>
                            {item.expiryDate && <small className="published-announcement-expiry">Expires {item.expiryDate}</small>}
                            {item.attachment && <small className="published-announcement-attachment">Attachment: {item.attachment.filename}</small>}
                          </div>
                          <div className="published-announcement-actions">
                            <button className="button admin-signout" type="button" onClick={() => startEditingAnnouncement(item)}>Edit</button>
                            <button className="button announcement-delete-button" type="button" disabled={savingAnnouncementId === item._id} onClick={() => deleteAnnouncement(item._id)}>
                              {savingAnnouncementId === item._id ? 'Deleting…' : 'Delete'}
                            </button>
                          </div>
                        </>
                      )}
                    </article>
                  )) : <p className="admin-empty">No published announcements to manage.</p>}
                </div>
              </>
            )}
          </Reveal>
        </section>
      )}
    </>
  );
}

function AnnouncementRow({ item }) {
  const imageSrc = item.imageUrl || (
    item.attachment?.contentType === 'image/jpeg'
      ? api.getUri({ url: `/announcements/${item._id}/image` })
      : ''
  );
  return (
    <article className="announcement-row">
      {imageSrc && <img src={imageSrc} alt={`${item.title} announcement attachment`} loading="lazy" />}
      <div>
        <span className="tag">{item.category}</span>
        <h2>{item.title}</h2>
        <p>{item.description}</p>
        <time dateTime={item.date}>{new Date(item.date).toLocaleDateString()}</time>
        <AttachmentLink item={item} />
      </div>
    </article>
  );
}

function AttachmentLink({ item, adminToken }) {
  const [downloadError, setDownloadError] = useState('');
  if (!item.attachment) return null;
  const route = adminToken
    ? `/announcements/admin/${item._id}/attachment`
    : `/announcements/${item._id}/attachment`;
  const href = api.getUri({ url: route });
  const downloadAttachment = async (event) => {
    if (!adminToken) return;
    event.preventDefault();
    setDownloadError('');
    try {
      const response = await api.get(route, {
        headers: { Authorization: `Bearer ${adminToken}` },
        responseType: 'blob'
      });
      const objectUrl = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = item.attachment.filename;
      link.click();
      window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      setDownloadError(getErrorMessage(error, 'The attachment could not be downloaded.'));
    }
  };
  return (
    <>
      <a className="announcement-attachment" href={href} onClick={downloadAttachment} download>
        <FileDown size={17} aria-hidden="true" />
        <span>{item.attachment.contentType === 'image/jpeg' ? 'Download image' : item.attachment.filename}</span>
      </a>
      {downloadError && <span className="form-message error" role="alert">{downloadError}</span>}
    </>
  );
}
