import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Plus, Save, Trash2 } from 'lucide-react';
import api from '../services/api';
import Loading from '../components/common/Loading';
import { defaultCommitteeMembers } from '../components/committee/CommitteeMembers';
import Reveal from '../components/common/Reveal';

const initialMission = 'To provide a peaceful place for worship and nurture a caring community.';
const initialVision = 'To remain an accessible centre for worship, Islamic learning and community service.';
const initialAboutHeading = 'Serving faith, unity and community';
const initialDescription = 'Masjidun Noor Jumma Masjid is a place of worship and gathering for the Muslim community of Poovarasankulam and surrounding areas. The Masjid provides a welcoming space for prayer, reflection and community connection.';
const initialHistory = 'Official historical information is currently being prepared. Please contact the Masjid committee to contribute verified dates and milestones.';
const defaultServices = [
  { title: 'Daily & Jumma Prayers', description: 'Congregational prayer and religious observance.' },
  { title: 'Islamic Education', description: 'Religious learning and guidance for the community.' },
  { title: 'Community Support', description: 'Shared care and support for people in need.' }
];
const initialDonationInfo = {
  purpose: 'Masjid Donations',
  bankName: '',
  accountHolder: '',
  accountNumber: '',
  branch: '',
  instructions: '',
  whatsappNumber: ''
};
const getErrorMessage = (error, fallback) => error.response?.data?.message || fallback;

export default function Admin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [adminToken, setAdminToken] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [aboutHeading, setAboutHeading] = useState(initialAboutHeading);
  const [aboutDescription, setAboutDescription] = useState(initialDescription);
  const [aboutHistory, setAboutHistory] = useState(initialHistory);
  const [mission, setMission] = useState(initialMission);
  const [vision, setVision] = useState(initialVision);
  const [services, setServices] = useState(defaultServices);
  const [committeeMembers, setCommitteeMembers] = useState(defaultCommitteeMembers);
  const [heroFilename, setHeroFilename] = useState('');
  const [heroImage, setHeroImage] = useState(null);
  const [siteSaving, setSiteSaving] = useState(false);
  const [siteError, setSiteError] = useState('');
  const [siteMessage, setSiteMessage] = useState('');
  const [donationInfo, setDonationInfo] = useState(initialDonationInfo);
  const [donationSaving, setDonationSaving] = useState(false);
  const [donationError, setDonationError] = useState('');
  const [donationMessage, setDonationMessage] = useState('');

  const loadSettings = async (token) => {
    setSettingsLoading(true);
    setAdminError('');
    setSettingsLoaded(false);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [masjidResponse, donationResponse] = await Promise.all([
        api.get('/masjid', { headers }),
        api.get('/donation-info', { headers })
      ]);
      const masjidInfo = masjidResponse.data.data || {};
      const savedMembers = masjidInfo.committeeMembers;
      const savedServices = masjidInfo.services;
      setAboutHeading(masjidInfo.aboutHeading || initialAboutHeading);
      setAboutDescription(masjidInfo.aboutDescription || initialDescription);
      setAboutHistory(masjidInfo.aboutHistory || initialHistory);
      setMission(masjidInfo.mission || initialMission);
      setVision(masjidInfo.vision || initialVision);
      setServices(Array.isArray(savedServices) && savedServices.length ? savedServices : defaultServices);
      setCommitteeMembers(Array.isArray(savedMembers) && savedMembers.length ? savedMembers : defaultCommitteeMembers);
      setHeroFilename(masjidInfo.heroBackground?.filename || '');
      setHeroImage(null);
      setDonationInfo({ ...initialDonationInfo, ...(donationResponse.data.data || {}) });
      setSettingsLoaded(true);
    } catch (error) {
      setAdminError(getErrorMessage(error, 'Site settings could not be loaded.'));
    } finally {
      setSettingsLoading(false);
    }
  };

  const loginAdmin = async (event) => {
    event.preventDefault();
    setLoginLoading(true);
    setAdminError('');
    try {
      const response = await api.post('/announcements/admin/login', {
        username: username.trim(),
        password
      });
      const token = response.data.data.token;
      setAdminToken(token);
      setUsername('');
      setPassword('');
      await loadSettings(token);
    } catch (error) {
      setAdminError(getErrorMessage(error, 'Administrator sign-in failed.'));
      setPassword('');
    } finally {
      setLoginLoading(false);
    }
  };

  const signOut = () => {
    setAdminToken('');
    setSettingsLoaded(false);
    setAdminError('');
    setSiteError('');
    setSiteMessage('');
    setDonationError('');
    setDonationMessage('');
    setHeroImage(null);
  };

  const updateMember = (index, field, value) => {
    setCommitteeMembers((current) => current.map((member, memberIndex) => (
      memberIndex === index ? { ...member, [field]: value } : member
    )));
  };

  const addMember = () => {
    if (committeeMembers.length < 12) {
      setCommitteeMembers((current) => [...current, { position: '', name: '', phone: '' }]);
    }
  };

  const updateService = (index, field, value) => {
    setServices((current) => current.map((service, serviceIndex) => (
      serviceIndex === index ? { ...service, [field]: value } : service
    )));
  };

  const addService = () => {
    if (services.length < 8) {
      setServices((current) => [...current, { title: '', description: '' }]);
    }
  };

  const removeService = (index) => {
    if (services.length > 1) {
      setServices((current) => current.filter((_, serviceIndex) => serviceIndex !== index));
    }
  };

  const removeMember = (index) => {
    if (committeeMembers.length > 1) {
      setCommitteeMembers((current) => current.filter((_, memberIndex) => memberIndex !== index));
    }
  };

  const selectHeroImage = (event) => {
    const file = event.target.files?.[0] || null;
    setSiteError('');
    setSiteMessage('');
    if (!file) {
      setHeroImage(null);
      return;
    }
    const validType = ['image/jpeg', 'image/png'].includes(file.type);
    if (!validType || file.size > 5 * 1024 * 1024) {
      setHeroImage(null);
      event.target.value = '';
      setSiteError('Choose a JPG, JPEG, or PNG background image that is 5 MB or smaller.');
      return;
    }
    setHeroImage(file);
  };

  const saveSiteContent = async (event) => {
    event.preventDefault();
    setSiteSaving(true);
    setSiteError('');
    setSiteMessage('');
    const payload = new FormData();
    payload.append('aboutHeading', aboutHeading);
    payload.append('aboutDescription', aboutDescription);
    payload.append('aboutHistory', aboutHistory);
    payload.append('mission', mission);
    payload.append('vision', vision);
    payload.append('services', JSON.stringify(services));
    payload.append('committeeMembers', JSON.stringify(committeeMembers));
    if (heroImage) payload.append('heroImage', heroImage);
    try {
      const response = await api.patch('/masjid/admin/content', payload, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      const savedInfo = response.data.data;
      setServices(savedInfo.services);
      setCommitteeMembers(savedInfo.committeeMembers);
      setHeroFilename(savedInfo.heroBackground?.filename || '');
      setHeroImage(null);
      setSiteMessage('Homepage, About Us, committee, mission, and vision details saved.');
    } catch (error) {
      setSiteError(getErrorMessage(error, 'Site content could not be saved.'));
    } finally {
      setSiteSaving(false);
    }
  };

  const saveDonationInfo = async (event) => {
    event.preventDefault();
    setDonationSaving(true);
    setDonationError('');
    setDonationMessage('');
    try {
      const response = await api.patch('/donation-info/admin', donationInfo, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setDonationInfo({ ...initialDonationInfo, ...response.data.data });
      setDonationMessage('Donation and bank details saved.');
    } catch (error) {
      setDonationError(getErrorMessage(error, 'Donation details could not be saved.'));
    } finally {
      setDonationSaving(false);
    }
  };

  return (
    <>
      <Helmet><title>Website Admin | Masjidun Noor</title></Helmet>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Committee Only</span>
          <h1>Website Admin</h1>
          <p>Manage the public Masjid website information.</p>
        </div>
      </section>
      <section className="section site-admin-section">
        <Reveal className="container site-admin-container">
          {adminError && <p className="form-message error" role="alert">{adminError}</p>}
          {!adminToken ? (
            <form className="announcement-form site-admin-login" onSubmit={loginAdmin}>
              <h2>Administrator sign in</h2>
              <label>
                Administrator email
                <input type="email" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required />
              </label>
              <label>
                Password
                <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
              </label>
              <button className="button green announcement-form-wide" type="submit" disabled={loginLoading}>
                {loginLoading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
          ) : settingsLoading ? <Loading label="Loading website settings" /> : !settingsLoaded ? (
            <button className="button green" type="button" onClick={() => loadSettings(adminToken)}>Retry loading settings</button>
          ) : (
            <>
              <div className="announcement-admin-session">
                <p>Signed in as committee administrator.</p>
                <button className="button admin-signout" type="button" onClick={signOut}>Sign out</button>
              </div>

              <form className="announcement-form site-admin-form" onSubmit={saveSiteContent}>
                <h2 className="announcement-form-wide">Homepage, About Us, Committee, Mission &amp; Vision</h2>
                <label className="announcement-form-wide">
                  Homepage background image <span className="form-optional">(JPG, JPEG, or PNG; max 5 MB)</span>
                  {heroFilename && <span className="selected-file">Current background: {heroFilename}</span>}
                  {!heroFilename && <span className="selected-file">Using the website default background.</span>}
                  <input type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={selectHeroImage} />
                  {heroImage && <span className="selected-file">Selected background: {heroImage.name}</span>}
                  {heroFilename && !heroImage && (
                    <img className="site-admin-hero-preview" src={api.getUri({ url: '/masjid/hero-background' })} alt="Current homepage background" />
                  )}
                </label>
                <label className="announcement-form-wide">
                  About Us introduction heading
                  <input value={aboutHeading} onChange={(event) => setAboutHeading(event.target.value)} required minLength={3} maxLength={120} />
                </label>
                <label className="announcement-form-wide">
                  About Us introduction
                  <textarea value={aboutDescription} onChange={(event) => setAboutDescription(event.target.value)} required minLength={10} maxLength={2000} rows={5} />
                </label>
                <label className="announcement-form-wide">
                  Masjid history
                  <textarea value={aboutHistory} onChange={(event) => setAboutHistory(event.target.value)} required minLength={10} maxLength={3000} rows={5} />
                </label>
                <label>
                  Mission
                  <textarea value={mission} onChange={(event) => setMission(event.target.value)} required maxLength={2000} rows={5} />
                </label>
                <label>
                  Vision
                  <textarea value={vision} onChange={(event) => setVision(event.target.value)} required maxLength={2000} rows={5} />
                </label>
                <div className="site-admin-members announcement-form-wide">
                  <div className="site-admin-members-heading">
                    <h3>Activities &amp; services</h3>
                    <button className="button admin-signout" type="button" onClick={addService} disabled={services.length >= 8}>
                      <Plus size={17} /> Add activity
                    </button>
                  </div>
                  {services.map((service, index) => (
                    <fieldset className="site-admin-service" key={service._id || `new-service-${index}`}>
                      <legend>Activity {index + 1}</legend>
                      <label>
                        Title
                        <input value={service.title} onChange={(event) => updateService(index, 'title', event.target.value)} required minLength={3} maxLength={100} />
                      </label>
                      <label>
                        Description
                        <textarea value={service.description} onChange={(event) => updateService(index, 'description', event.target.value)} required minLength={5} maxLength={500} rows={3} />
                      </label>
                      <button className="button announcement-delete-button site-admin-remove-member" type="button" onClick={() => removeService(index)} disabled={services.length <= 1}>
                        <Trash2 size={16} /> Remove
                      </button>
                    </fieldset>
                  ))}
                </div>
                <div className="site-admin-members announcement-form-wide">
                  <div className="site-admin-members-heading">
                    <h3>Committee members</h3>
                    <button className="button admin-signout" type="button" onClick={addMember} disabled={committeeMembers.length >= 12}>
                      <Plus size={17} /> Add member
                    </button>
                  </div>
                  {committeeMembers.map((member, index) => (
                    <fieldset className="site-admin-member" key={member._id || `new-${index}`}>
                      <legend>Member {index + 1}</legend>
                      <label>
                        Position
                        <input value={member.position} onChange={(event) => updateMember(index, 'position', event.target.value)} required maxLength={60} />
                      </label>
                      <label>
                        Name
                        <input value={member.name} onChange={(event) => updateMember(index, 'name', event.target.value)} required maxLength={100} />
                      </label>
                      <label>
                        Phone number <span className="form-optional">(include country code)</span>
                        <input type="tel" value={member.phone} onChange={(event) => updateMember(index, 'phone', event.target.value)} required maxLength={30} />
                      </label>
                      <button className="button announcement-delete-button site-admin-remove-member" type="button" onClick={() => removeMember(index)} disabled={committeeMembers.length <= 1}>
                        <Trash2 size={16} /> Remove
                      </button>
                    </fieldset>
                  ))}
                </div>
                {siteError && <p className="form-message error announcement-form-wide" role="alert">{siteError}</p>}
                {siteMessage && <p className="form-message success announcement-form-wide" role="status">{siteMessage}</p>}
                <button className="button green announcement-form-wide" type="submit" disabled={siteSaving}>
                  <Save size={17} /> {siteSaving ? 'Saving…' : 'Save website content'}
                </button>
              </form>

              <form className="announcement-form site-admin-form" onSubmit={saveDonationInfo}>
                <h2 className="announcement-form-wide">Donation &amp; Bank Details</h2>
                <label>
                  Donation purpose
                  <input value={donationInfo.purpose} onChange={(event) => setDonationInfo({ ...donationInfo, purpose: event.target.value })} required maxLength={80} />
                </label>
                <label>
                  Bank name
                  <input value={donationInfo.bankName} onChange={(event) => setDonationInfo({ ...donationInfo, bankName: event.target.value })} maxLength={120} />
                </label>
                <label>
                  Account holder
                  <input value={donationInfo.accountHolder} onChange={(event) => setDonationInfo({ ...donationInfo, accountHolder: event.target.value })} maxLength={120} />
                </label>
                <label>
                  Account number
                  <input value={donationInfo.accountNumber} onChange={(event) => setDonationInfo({ ...donationInfo, accountNumber: event.target.value })} maxLength={80} />
                </label>
                <label>
                  Branch
                  <input value={donationInfo.branch} onChange={(event) => setDonationInfo({ ...donationInfo, branch: event.target.value })} maxLength={120} />
                </label>
                <label>
                  WhatsApp number
                  <input type="tel" value={donationInfo.whatsappNumber} onChange={(event) => setDonationInfo({ ...donationInfo, whatsappNumber: event.target.value })} maxLength={30} />
                </label>
                <label className="announcement-form-wide">
                  Transfer instructions
                  <textarea value={donationInfo.instructions} onChange={(event) => setDonationInfo({ ...donationInfo, instructions: event.target.value })} maxLength={2000} rows={4} />
                </label>
                {donationError && <p className="form-message error announcement-form-wide" role="alert">{donationError}</p>}
                {donationMessage && <p className="form-message success announcement-form-wide" role="status">{donationMessage}</p>}
                <button className="button green announcement-form-wide" type="submit" disabled={donationSaving}>
                  <Save size={17} /> {donationSaving ? 'Saving…' : 'Save donation details'}
                </button>
              </form>
            </>
          )}
        </Reveal>
      </section>
    </>
  );
}
