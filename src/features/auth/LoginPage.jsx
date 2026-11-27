import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  Clock,
  ShieldCheck,
  Users,
  Briefcase,
  User,
  AlertCircle,
  CheckCircle2,
  KeyRound
} from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { authAPI } from '../../utils/apiService';
import PeopleSiteLogo from '../../shared/components/common/PeopleSiteLogo';
import './LoginPage.css';

const ROLE_ROUTES = {
  SUPERADMIN: '/superadmin/dashboard',
  ADMIN: '/admin/dashboard',
  HR: '/hr/dashboard',
  MANAGER: '/manager/dashboard',
  EMPLOYEE: '/employee/dashboard',
  CANDIDATE: '/candidate/dashboard',
};

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@hcm.ai', icon: ShieldCheck },
  { label: 'HR Manager', email: 'hr@hcm.ai', icon: Users },
  { label: 'Manager', email: 'manager@hcm.ai', icon: Briefcase },
  { label: 'Employee', email: 'employee@hcm.ai', icon: User },
];

const REMEMBERED_EMAIL_KEY = 'hcm_remembered_email';

const LoginPage = () => {
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBERED_EMAIL_KEY));
    } catch {
      return false;
    }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const { login, authError, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const isIdleLogout = searchParams.get('reason') === 'idle' || sessionStorage.getItem('logout_reason') === 'idle';

  // Forgot password flow states
  const [step, setStep] = useState('login'); // 'login' | 'forgot-password' | 'verify-otp' | 'reset-password'
  const [forgotEmail, setForgotEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [loadingOtp, setLoadingOtp] = useState(false);

  useEffect(() => {
    const activeToken = sessionStorage.getItem('hcm_token') || localStorage.getItem('hcm_token');
    if (activeToken && isAuthenticated && user) {
      const normalizedRole = user.role?.toUpperCase();
      const safeLandingPage = user.landingPage?.startsWith('/') ? user.landingPage : null;
      const route = safeLandingPage || ROLE_ROUTES[normalizedRole] || '/employee/dashboard';
      navigate(route, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const switchStep = (nextStep, clearNotice = true) => {
    setFormError('');
    if (clearNotice) setStatusMessage('');
    setStep(nextStep);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setStatusMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFormError('Please enter your work email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid work email address.');
      return;
    }
    if (!password) {
      setFormError('Please enter your password.');
      return;
    }

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, trimmedEmail);
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }

    setLoading(true);
    await login(trimmedEmail, password);
    setLoading(false);
  };

  const handleDemoLogin = async (demoEmail) => {
    setFormError('');
    setStatusMessage('');
    setEmail(demoEmail);
    setPassword('demo123');
    setLoading(true);
    await login(demoEmail, 'demo123');
    setLoading(false);
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setFormError('');
    setStatusMessage('');

    const trimmedEmail = forgotEmail.trim();
    if (!trimmedEmail) {
      setFormError('Please enter your work email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid work email address.');
      return;
    }

    setLoadingOtp(true);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(otp);

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_hcm';
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_otp';
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'user_public_key';
    void serviceId;
    void templateId;
    void publicKey;

    console.log(`[Demo Mode] OTP is: ${otp}`);
    setLoadingOtp(false);
    setStatusMessage(`Demo OTP sent to ${trimmedEmail}. Verification code: ${otp}`);
    setStep('verify-otp');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setFormError('');
    setStatusMessage('');

    if (otpCode.trim() === generatedOtp) {
      setStatusMessage('OTP verified. Please choose a new password.');
      setStep('reset-password');
    } else {
      setFormError('Invalid verification code. Please check the 6-digit OTP and try again.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setFormError('');
    setStatusMessage('');

    if (newPassword.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await authAPI.resetForgottenPassword({ email: forgotEmail.trim(), newPassword });
      setStatusMessage('Password reset successfully. Please sign in with your new password.');
      setEmail(forgotEmail.trim());
      setPassword('');
      setStep('login');
      setForgotEmail('');
      setOtpCode('');
      setGeneratedOtp('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setFormError(err.response?.data?.error?.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const activeError = formError || (step === 'login' ? authError : '');

  return (
    <div className="hcm-login-bg relative min-h-screen w-full overflow-x-hidden overflow-y-auto flex flex-col items-center justify-center px-4 py-4 sm:px-6 sm:py-5 selection:bg-[#5145E5]/20 selection:text-[#20264A]">
      {/* Ambient Soft Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="hcm-login-ambient-1 absolute -top-24 -right-24 w-[420px] h-[420px] sm:w-[540px] sm:h-[540px] rounded-full blur-3xl opacity-80" />
        <div className="hcm-login-ambient-2 absolute -bottom-32 -left-24 w-[460px] h-[460px] sm:w-[600px] sm:h-[600px] rounded-full blur-3xl opacity-80" />

        {/* Small Floating Top-Left 3D Sphere */}
        <div className="hcm-sphere-tl hcm-animate-float-mini hidden sm:block absolute top-[8%] left-[7%] md:left-[12%] lg:left-[15%] w-12 h-12 md:w-14 md:h-14 rounded-full" />
      </div>

      {/* Centered Composition Stage (anchors spheres around & behind card) */}
      <div className="relative w-full max-w-[560px] mx-auto my-auto z-10">
        {/* Medium Top-Right 3D Sphere peeking behind card */}
        <div
          aria-hidden="true"
          className="hcm-sphere-tr hcm-animate-float-reverse pointer-events-none absolute -top-10 -right-10 sm:-top-14 sm:-right-14 w-36 h-36 sm:w-48 sm:h-48 md:w-52 md:h-52 rounded-full z-0 opacity-90 sm:opacity-100"
        />

        {/* Large Bottom-Left 3D Sphere partially outside bottom-left of card */}
        <div
          aria-hidden="true"
          className="hcm-sphere-bl hcm-animate-float-slow pointer-events-none absolute -bottom-24 -left-24 sm:-bottom-28 sm:-left-36 md:-bottom-32 md:-left-44 w-72 h-72 sm:w-96 sm:h-96 md:w-[430px] md:h-[430px] rounded-full z-0 opacity-85 sm:opacity-100"
        />

        {/* Glassmorphism Login Card */}
        <motion.main
          initial={{ opacity: 0, y: 18, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="hcm-glass-card relative z-10 w-full rounded-[26px] sm:rounded-[30px] p-5 sm:p-7 overflow-hidden"
        >
          {/* Subtle Top-Left Diagonal Glass Reflection */}
          <div
            aria-hidden="true"
            className="hcm-glass-reflection pointer-events-none absolute inset-0 rounded-[26px] sm:rounded-[30px]"
          />

          <div className="relative z-10">
            {/* PeopleSite Branding */}
            <div className="flex justify-center mb-3">
              <Link
                to="/"
                className="inline-flex items-center px-3 py-1 rounded-full bg-white/55 hover:bg-white/80 border border-white/85 shadow-sm transition-all group cursor-pointer"
              >
                <PeopleSiteLogo
                  size={26}
                  textClassName="text-[#20264A] text-sm"
                  accentClassName="text-[#5145E5]"
                />
              </Link>
            </div>

            {/* Alerts (Idle / Status / Error) */}
            <AnimatePresence mode="wait">
              {isIdleLogout && step === 'login' && (
                <motion.div
                  key="idle-alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-4 p-3 rounded-2xl bg-amber-50/85 backdrop-blur-sm border border-amber-200/90 text-amber-950 flex items-start gap-2.5 text-xs font-medium shadow-xs"
                >
                  <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Session Timed Out</span>
                    <span>Your session ended due to inactivity. Please sign in again.</span>
                  </div>
                </motion.div>
              )}

              {statusMessage && (
                <motion.div
                  key="status-alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-4 p-3 rounded-2xl bg-emerald-50/85 backdrop-blur-sm border border-emerald-200/90 text-emerald-900 flex items-start gap-2.5 text-xs font-semibold shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{statusMessage}</span>
                </motion.div>
              )}

              {activeError && (
                <motion.div
                  key="error-alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  role="alert"
                  className="mb-4 p-3 rounded-2xl bg-rose-50/90 backdrop-blur-sm border border-rose-200/90 text-rose-700 flex items-start gap-2.5 text-xs font-semibold shadow-xs"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{activeError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* STEP 1: SIGN IN */}
            {step === 'login' && (
              <>
                <div className="text-center mb-4">
                  <h1 className="text-[24px] sm:text-[28px] font-extrabold text-[#20264A] tracking-tight leading-tight">
                    Welcome back
                  </h1>
                  <p className="text-xs sm:text-sm font-medium text-[#20264A]/65 mt-1">
                    Sign in to your PeopleSite account
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-3">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-semibold text-[#20264A]/80 mb-1 ml-1"
                    >
                      Work Email
                    </label>
                    <div className="relative group">
                      <Mail
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#20264A]/45 group-focus-within:text-[#5145E5] transition-colors pointer-events-none"
                        size={16}
                      />
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="name@company.com"
                        className="hcm-glass-input w-full pl-10 pr-4 h-10 sm:h-11 rounded-xl font-medium text-sm text-[#20264A] placeholder:text-[#20264A]/40 focus:outline-none transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold text-[#20264A]/80 mb-1 ml-1"
                    >
                      Password
                    </label>
                    <div className="relative group">
                      <Lock
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#20264A]/45 group-focus-within:text-[#5145E5] transition-colors pointer-events-none"
                        size={16}
                      />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="••••••••"
                        className="hcm-glass-input w-full pl-10 pr-11 h-10 sm:h-11 rounded-xl font-medium text-sm text-[#20264A] placeholder:text-[#20264A]/40 focus:outline-none transition-all"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#20264A]/55 hover:text-[#5145E5] rounded-lg hover:bg-white/60 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#5145E5]/30"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-0.5">
                    <label
                      htmlFor="remember"
                      className="inline-flex items-center gap-2 cursor-pointer select-none group"
                    >
                      <input
                        id="remember"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-white/80 bg-white/75 text-[#5145E5] focus:ring-2 focus:ring-[#5145E5]/30 accent-[#5145E5] cursor-pointer"
                      />
                      <span className="text-xs font-medium text-[#20264A]/75 group-hover:text-[#20264A] transition-colors">
                        Remember me
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmail(email);
                        switchStep('forgot-password');
                      }}
                      className="text-xs font-bold text-[#2639C8] hover:text-[#5145E5] transition-colors cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="hcm-signin-btn group relative overflow-hidden w-full h-10 sm:h-11 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.99] disabled:opacity-55 disabled:pointer-events-none cursor-pointer mt-1"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                    />
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Sign In</span>
                        <ArrowRight size={17} className="group-hover:translate-x-0.5 transition-transform" />
                      </>
                    )}
                  </button>
                </form>

                {/* Demo Login Glass Cards Section */}
                <div className="mt-4 pt-3.5 border-t border-white/60">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#20264A]/60">
                      Quick Demo Access
                    </p>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/55 border border-white/80 text-[#5145E5]">
                      1-Click Sign In
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {DEMO_ACCOUNTS.map((demo) => {
                      const RoleIcon = demo.icon;
                      return (
                        <button
                          key={demo.email}
                          type="button"
                          disabled={loading}
                          onClick={() => handleDemoLogin(demo.email)}
                          className="hcm-demo-glass-card group px-2.5 py-2 rounded-xl text-left transition-all duration-200 cursor-pointer disabled:opacity-50 flex items-center gap-2"
                        >
                          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#5145E5]/15 to-[#A8C9FF]/35 border border-white/80 flex items-center justify-center text-[#2639C8] group-hover:text-[#5145E5] shrink-0 transition-colors">
                            <RoleIcon size={13} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="block text-[11px] font-extrabold text-[#20264A] leading-tight truncate">
                              {demo.label}
                            </span>
                            <span className="block text-[9px] font-mono text-[#20264A]/60 truncate">
                              {demo.email}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* STEP 2: FORGOT PASSWORD */}
            {step === 'forgot-password' && (
              <>
                <div className="text-center mb-6">
                  <h1 className="text-[26px] sm:text-[28px] font-extrabold text-[#20264A] tracking-tight">
                    Reset password
                  </h1>
                  <p className="text-sm font-medium text-[#20264A]/65 mt-1.5">
                    Enter your work email to receive a verification OTP code.
                  </p>
                </div>

                <form onSubmit={handleSendOtp} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="forgot-email"
                      className="block text-xs font-semibold text-[#20264A]/80 mb-1.5 ml-1"
                    >
                      Work Email
                    </label>
                    <div className="relative group">
                      <Mail
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#20264A]/45 group-focus-within:text-[#5145E5] transition-colors pointer-events-none"
                        size={17}
                      />
                      <input
                        id="forgot-email"
                        type="email"
                        value={forgotEmail}
                        onChange={(e) => {
                          setForgotEmail(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="name@company.com"
                        className="hcm-glass-input w-full pl-11 pr-4 h-11 sm:h-12 rounded-xl font-medium text-sm text-[#20264A] placeholder:text-[#20264A]/40 focus:outline-none transition-all"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loadingOtp}
                    className="hcm-signin-btn group relative overflow-hidden w-full h-11 sm:h-12 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.99] disabled:opacity-55 cursor-pointer"
                  >
                    {loadingOtp ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Send Verification Code</span>
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => switchStep('login')}
                    className="w-full py-2.5 text-center text-xs font-bold text-[#20264A]/70 hover:text-[#2639C8] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft size={14} />
                    <span>Back to Sign In</span>
                  </button>
                </form>
              </>
            )}

            {/* STEP 3: VERIFY OTP */}
            {step === 'verify-otp' && (
              <>
                <div className="text-center mb-6">
                  <h1 className="text-[26px] sm:text-[28px] font-extrabold text-[#20264A] tracking-tight">
                    Verify OTP
                  </h1>
                  <p className="text-sm font-medium text-[#20264A]/65 mt-1.5">
                    Enter the 6-digit verification code sent to your email.
                  </p>
                </div>

                <form onSubmit={handleVerifyOtp} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="otp-code"
                      className="block text-xs font-semibold text-[#20264A]/80 mb-1.5 ml-1"
                    >
                      Verification Code
                    </label>
                    <div className="relative group">
                      <KeyRound
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#20264A]/45 group-focus-within:text-[#5145E5] transition-colors pointer-events-none"
                        size={17}
                      />
                      <input
                        id="otp-code"
                        type="text"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => {
                          setOtpCode(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="Enter 6-digit OTP"
                        className="hcm-glass-input w-full pl-11 pr-4 h-11 sm:h-12 rounded-xl font-bold text-base text-[#20264A] tracking-[0.25em] text-center placeholder:tracking-normal placeholder:font-medium placeholder:text-[#20264A]/40 focus:outline-none transition-all"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="hcm-signin-btn group relative overflow-hidden w-full h-11 sm:h-12 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.99] cursor-pointer"
                  >
                    <span>Verify OTP</span>
                    <ArrowRight size={17} />
                  </button>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => switchStep('forgot-password')}
                      className="text-xs font-bold text-[#2639C8] hover:text-[#5145E5] transition-colors cursor-pointer"
                    >
                      Resend Code
                    </button>
                    <button
                      type="button"
                      onClick={() => switchStep('login')}
                      className="text-xs font-bold text-[#20264A]/70 hover:text-[#20264A] transition-colors cursor-pointer"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              </>
            )}

            {/* STEP 4: RESET PASSWORD */}
            {step === 'reset-password' && (
              <>
                <div className="text-center mb-6">
                  <h1 className="text-[26px] sm:text-[28px] font-extrabold text-[#20264A] tracking-tight">
                    New password
                  </h1>
                  <p className="text-sm font-medium text-[#20264A]/65 mt-1.5">
                    Choose a strong, secure new password.
                  </p>
                </div>

                <form onSubmit={handleResetPassword} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="new-password"
                      className="block text-xs font-semibold text-[#20264A]/80 mb-1.5 ml-1"
                    >
                      New Password
                    </label>
                    <div className="relative group">
                      <Lock
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#20264A]/45 group-focus-within:text-[#5145E5] transition-colors pointer-events-none"
                        size={17}
                      />
                      <input
                        id="new-password"
                        type={showNewPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="••••••••"
                        className="hcm-glass-input w-full pl-11 pr-12 h-11 sm:h-12 rounded-xl font-medium text-sm text-[#20264A] placeholder:text-[#20264A]/40 focus:outline-none transition-all"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#20264A]/55 hover:text-[#5145E5] rounded-lg hover:bg-white/60 transition-all cursor-pointer"
                      >
                        {showNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-new-password"
                      className="block text-xs font-semibold text-[#20264A]/80 mb-1.5 ml-1"
                    >
                      Confirm New Password
                    </label>
                    <div className="relative group">
                      <Lock
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#20264A]/45 group-focus-within:text-[#5145E5] transition-colors pointer-events-none"
                        size={17}
                      />
                      <input
                        id="confirm-new-password"
                        type={showNewPassword ? 'text' : 'password'}
                        value={confirmNewPassword}
                        onChange={(e) => {
                          setConfirmNewPassword(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="••••••••"
                        className="hcm-glass-input w-full pl-11 pr-4 h-11 sm:h-12 rounded-xl font-medium text-sm text-[#20264A] placeholder:text-[#20264A]/40 focus:outline-none transition-all"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="hcm-signin-btn group relative overflow-hidden w-full h-11 sm:h-12 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.99] disabled:opacity-55 cursor-pointer"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Reset Password</span>
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => switchStep('login')}
                    className="w-full py-2.5 text-center text-xs font-bold text-[#20264A]/70 hover:text-[#2639C8] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </form>
              </>
            )}

            {/* Preserved Signup Link */}
            <p className="mt-5 text-center text-xs font-medium text-[#20264A]/65">
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="text-[#2639C8] font-bold hover:text-[#5145E5] hover:underline transition-all ml-0.5"
              >
                Sign up as Candidate
              </Link>
            </p>
          </div>
        </motion.main>
      </div>
    </div>
  );
};

export default LoginPage;
