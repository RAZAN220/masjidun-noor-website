import { useEffect, useState } from 'react';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import api from '../../services/api';

function PasswordInput({ id, label, value, onChange, autoComplete, minLength }) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="admin-password-field" htmlFor={id}>
      {label}
      <span className="admin-password-control">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          minLength={minLength}
          maxLength={256}
          required
        />
        <button
          className="admin-password-toggle"
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </span>
    </label>
  );
}

const getErrorMessage = (error, fallback) => error.response?.data?.message || fallback;
const ADMIN_EMAIL = 'masjidunnoorjummamasjid@gmail.com';
const INVALID_ADMIN_EMAIL_MESSAGE = 'Invalid admin email address. Please enter the registered email address.';
const isStrongPassword = (value) => value.length >= 12 && value.length <= 256 && [
  /[a-z]/.test(value),
  /[A-Z]/.test(value),
  /\d/.test(value),
  /[^A-Za-z0-9]/.test(value)
].filter(Boolean).length >= 3;

export default function AnnouncementAdminLogin({
  className,
  heading = 'Administrator sign in',
  submitLabel = 'Log in',
  loading,
  loginError,
  onLogin
}) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [resendCountdown, setResendCountdown] = useState(0);

  useEffect(() => {
    if (mode !== 'verify' || resendCountdown === 0) return undefined;
    const timer = window.setTimeout(() => {
      setResendCountdown((current) => Math.max(current - 1, 0));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [mode, resendCountdown]);

  const openRecovery = () => {
    setEmail(username);
    setError('');
    setMessage('');
    setMode('request');
  };

  const returnToLogin = () => {
    setError('');
    setMessage('');
    setMode('login');
  };

  const submitLogin = async (event) => {
    event.preventDefault();
    await onLogin({ username: username.trim(), password });
    setPassword('');
  };

  const sendOtp = async (event) => {
    if (event) event.preventDefault();
    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setError(INVALID_ADMIN_EMAIL_MESSAGE);
      setMessage('');
      return;
    }

    setRequestLoading(true);
    setError('');
    setMessage('');
    try {
      const response = await api.post('/announcements/admin/password/forgot', { email: email.trim() });
      setMessage(response.data.message);
      setResendCountdown(60);
      setMode('verify');
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'The reset email could not be sent. Please try again later.'));
    } finally {
      setRequestLoading(false);
    }
  };

  const verifyOtp = async (event) => {
    event.preventDefault();
    setRequestLoading(true);
    setError('');
    setMessage('');
    try {
      const response = await api.post('/announcements/admin/password/verify', {
        email: email.trim(),
        otp: otp.trim()
      });
      setResetToken(response.data.data.resetToken);
      setOtp('');
      setMode('reset');
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'The OTP is invalid or expired. Request a new OTP and try again.'));
    } finally {
      setRequestLoading(false);
    }
  };

  const submitNewPassword = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (newPassword !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    if (!isStrongPassword(newPassword)) {
      setError('Use 12–256 characters and include at least three types: lowercase, uppercase, numbers, or symbols.');
      return;
    }

    setRequestLoading(true);
    try {
      const response = await api.post('/announcements/admin/password/reset', {
        email: email.trim(),
        resetToken,
        newPassword,
        confirmPassword
      });
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setResetToken('');
      setUsername(email.trim());
      setMessage(response.data.message);
      setMode('login');
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'The password could not be updated. Please try again.'));
    } finally {
      setRequestLoading(false);
    }
  };

  if (mode === 'request') {
    return (
      <form className={`${className} admin-login-form`} onSubmit={sendOtp}>
        <h2>{heading}</h2>
        <p className="admin-recovery-description">Enter the email address registered to the administrator account.</p>
        <label htmlFor="admin-recovery-email">
          Administrator email
          <input
            id="admin-recovery-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError('');
            }}
            aria-describedby={error ? 'admin-recovery-email-error' : undefined}
            aria-invalid={Boolean(error)}
            required
          />
        </label>
        {error && <p id="admin-recovery-email-error" className="form-message error admin-auth-message" role="alert">{error}</p>}
        {message && <p className="form-message success admin-auth-message" role="status">{message}</p>}
        <button className="button green admin-auth-wide" type="submit" disabled={requestLoading}>
          {requestLoading ? 'Sending code…' : 'Send verification code'}
        </button>
        <button className="admin-auth-link admin-auth-wide" type="button" onClick={returnToLogin}>Back to sign in</button>
      </form>
    );
  }

  if (mode === 'verify') {
    return (
      <form className={`${className} admin-login-form`} onSubmit={verifyOtp}>
        <h2>Verify your email</h2>
        <p className="admin-recovery-description">Enter the 6-digit code sent to your registered email address. It expires in 5 minutes.</p>
        {message && <p className="form-message success admin-auth-message" role="status">{message}</p>}
        <label htmlFor="admin-recovery-otp">
          Verification code
          <input
            id="admin-recovery-otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))}
            required
          />
        </label>
        {error && <p className="form-message error admin-auth-message" role="alert">{error}</p>}
        <button className="button green admin-auth-wide" type="submit" disabled={requestLoading}>
          {requestLoading ? 'Verifying…' : 'Verify code'}
        </button>
        <button className="admin-auth-link admin-auth-wide" type="button" onClick={sendOtp} disabled={requestLoading || resendCountdown > 0}>
          {resendCountdown > 0 ? `Resend code in ${resendCountdown}s` : 'Resend code'}
        </button>
        <button className="admin-auth-link admin-auth-wide" type="button" onClick={returnToLogin}>Back to sign in</button>
      </form>
    );
  }

  if (mode === 'reset') {
    return (
      <form className={`${className} admin-login-form`} onSubmit={submitNewPassword}>
        <h2>Set a new password</h2>
        <p className="admin-recovery-description">Use at least 12 characters and include at least three types: lowercase, uppercase, numbers, or symbols.</p>
        <PasswordInput
          id="admin-new-password"
          label="New password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          minLength={12}
        />
        <PasswordInput
          id="admin-confirm-password"
          label="Confirm new password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          minLength={12}
        />
        {error && <p className="form-message error admin-auth-message" role="alert">{error}</p>}
        <button className="button green admin-auth-wide" type="submit" disabled={requestLoading}>
          {requestLoading ? 'Updating password…' : 'Update password'}
        </button>
      </form>
    );
  }

  return (
    <form className={`${className} admin-login-form`} onSubmit={submitLogin}>
      <h2>{heading}</h2>
      {message && <p className="form-message success admin-auth-message" role="status">{message}</p>}
      <label htmlFor="admin-login-email">
        Administrator email
        <input
          id="admin-login-email"
          type="email"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
        />
      </label>
      <PasswordInput
        id="admin-login-password"
        label="Password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <button className="admin-auth-link admin-forgot-link" type="button" onClick={openRecovery}>Forgot Password?</button>
      {loginError && <p className="form-message error admin-auth-message" role="alert">{loginError}</p>}
      <button className="button green admin-auth-wide" type="submit" disabled={loading}>
        <LockKeyhole size={17} /> {loading ? 'Signing in…' : submitLabel}
      </button>
    </form>
  );
}
