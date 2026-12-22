import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  GraduationCap,
  Briefcase,
  ShieldCheck,
  KeyRound,
  Mail,
  IdCard,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  UserPlus,
  Building2,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import BrandLogo from '../components/BrandLogo';
import { getHomePathForRole } from '../components/ProtectedRoute';

// After sign-in, return to the page the visitor originally wanted, but only if it
// belongs to their own role area (never send a student into /librarian/*).
function resolvePostLoginPath(role, from) {
  const home = getHomePathForRole(role);
  const base = '/' + home.split('/')[1];
  if (typeof from === 'string' && from.startsWith(base + '/')) return from;
  return home;
}

export default function LoginPage() {
  const {
    theme,
    toggleTheme,
    currentUser,
    loginWithCredentials,
    registerMember,
    forgotPassword,
    resetPassword,
  } = useLibrary();

  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialRoleParam = searchParams.get('role');

  const [selectedRole, setSelectedRole] = useState(
    initialRoleParam === 'librarian' || initialRoleParam === 'faculty' || initialRoleParam === 'student'
      ? initialRoleParam
      : 'student'
  );
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'forgot' | 'reset'

  // Form fields
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [memberId, setMemberId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    if (
      initialRoleParam === 'student' ||
      initialRoleParam === 'faculty' ||
      initialRoleParam === 'librarian'
    ) {
      setSelectedRole(initialRoleParam);
      if (initialRoleParam === 'librarian' && authMode === 'register') {
        setAuthMode('login');
      }
    }
  }, [initialRoleParam, authMode]);

  useEffect(() => {
    if (currentUser) {
      navigate(resolvePostLoginPath(currentUser.role, location.state?.from), { replace: true });
    }
  }, [currentUser, navigate, location.state]);

  const handleSelectRoleTab = (roleName) => {
    setSelectedRole(roleName);
    setErrorMsg('');
    setInfoMsg('');
    if (roleName === 'librarian' && authMode === 'register') {
      setAuthMode('login');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setSubmitting(true);

    const result = await loginWithCredentials({
      role: selectedRole,
      memberId: memberId.trim() || undefined,
      email: email.trim(),
      password,
    });

    setSubmitting(false);
    if (!result.success) {
      setErrorMsg(result.error);
      return;
    }

    navigate(resolvePostLoginPath(result.user.role, location.state?.from));
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (selectedRole === 'librarian') {
      setErrorMsg('Librarian accounts must be provisioned by system administration.');
      return;
    }

    setSubmitting(true);
    const result = await registerMember({
      name: name.trim(),
      email: email.trim(),
      password,
      role: selectedRole,
      department: department.trim(),
    });
    setSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.error);
      return;
    }

    if (result.requiresApproval) {
      setInfoMsg(
        'Faculty registration submitted! Your account awaits Librarian approval before your first login.'
      );
      setAuthMode('login');
      return;
    }

    navigate(resolvePostLoginPath(result.user.role, location.state?.from));
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      const res = await forgotPassword(email.trim());
      setInfoMsg(res.message);
      if (res.devResetToken) {
        setResetToken(res.devResetToken);
        setInfoMsg(
          `Development reset token generated: ${res.devResetToken} (auto-filled below).`
        );
        setAuthMode('reset');
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      const res = await resetPassword({ token: resetToken.trim(), newPassword });
      setInfoMsg(res.message);
      setAuthMode('login');
      setPassword('');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const roleConfig = {
    student: {
      title: authMode === 'register' ? 'Student Registration' : 'Student Portal Login',
      subtitle:
        'Access book loans, reservations, LibConnect Flex reading, and StudyMate tools.',
      idLabel: 'Student ID (Optional when using Email)',
      idPlaceholder: 'e.g. STU-2024-089',
      emailLabel: 'Student Email Address',
      emailPlaceholder: 'student@univ.edu.in',
      badge: 'STUDENT PORTAL',
      icon: GraduationCap,
      destinationLabel: 'Sign In to Student Dashboard',
    },
    faculty: {
      title: authMode === 'register' ? 'Faculty Account Request' : 'Faculty / Teacher Portal Login',
      subtitle:
        'Extended 28-day circulation, 10-book borrowing limit, and course reading list curation.',
      idLabel: 'Faculty ID (Optional when using Email)',
      idPlaceholder: 'e.g. FAC-2019-014',
      emailLabel: 'Faculty Email Address',
      emailPlaceholder: 'faculty@univ.edu.in',
      badge: 'FACULTY PORTAL',
      icon: Briefcase,
      destinationLabel: 'Sign In to Faculty Dashboard',
    },
    librarian: {
      title: 'Librarian Admin Portal Login',
      subtitle:
        'Manage library catalogue, physical copies, issue/return desk, reservations, users, and policies.',
      idLabel: 'Librarian ID (Optional when using Email)',
      idPlaceholder: 'e.g. LIB-2016-001',
      emailLabel: 'Librarian Email Address',
      emailPlaceholder: 'librarian@univ.edu.in',
      badge: 'LIBRARIAN ADMIN',
      icon: ShieldCheck,
      destinationLabel: 'Sign In to Librarian Dashboard',
    },
  }[selectedRole];

  const ActiveRoleIcon = roleConfig.icon;

  return (
    <div className="min-h-screen bg-[#ECE8DF] dark:bg-[#0B1612] text-[#1B3B2B] dark:text-[#F4F1EA] flex flex-col transition-colors">
      <header className="bg-[#1B3B2B] text-[#F5F3EE] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <BrandLogo
              size="md"
              subtitle="Unified Campus Authentication Portal"
              onDarkSurface={true}
            />
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-full bg-[#234B37] hover:bg-[#274B3C] text-[#B87D4B] border border-white/10 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#234B37] hover:bg-[#274B3C] text-xs font-semibold text-[#F5F3EE] border border-white/10"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#B87D4B]" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex items-center">
        <div className="w-full bg-parchment-grid rounded-[28px] border border-[#DDD6C7] dark:border-[#213B30] p-6 sm:p-10 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT 7 COLUMNS: AUTHENTICATION CARD */}
            <div className="lg:col-span-7 bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#213B30] rounded-[24px] p-6 sm:p-8 shadow-2xs">
              <div className="mb-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5C7463] dark:text-[#A3B8A8] block mb-2.5">
                  1. Select Your Workspace Role
                </span>
                <div className="grid grid-cols-3 gap-2.5 p-1.5 rounded-2xl bg-[#EAE4D7] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#213B30]">
                  <button
                    type="button"
                    onClick={() => handleSelectRoleTab('student')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      selectedRole === 'student'
                        ? 'bg-[#1B3B2B] text-[#F5F3EE] shadow-xs'
                        : 'text-[#5C7463] dark:text-[#A3B8A8] hover:text-[#1B3B2B] dark:hover:text-white'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 text-[#8BA88E] shrink-0" />
                    <span>Student</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectRoleTab('faculty')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      selectedRole === 'faculty'
                        ? 'bg-[#1B3B2B] text-[#F5F3EE] shadow-xs'
                        : 'text-[#5C7463] dark:text-[#A3B8A8] hover:text-[#1B3B2B] dark:hover:text-white'
                    }`}
                  >
                    <Briefcase className="w-4 h-4 text-[#B87D4B] shrink-0" />
                    <span>Faculty / Teacher</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectRoleTab('librarian')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      selectedRole === 'librarian'
                        ? 'bg-[#1B3B2B] text-[#F5F3EE] shadow-xs'
                        : 'text-[#5C7463] dark:text-[#A3B8A8] hover:text-[#1B3B2B] dark:hover:text-white'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-[#8BA88E] shrink-0" />
                    <span>Librarian</span>
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pb-5 border-b border-[#DDD6C7] dark:border-[#213B30]">
                <div className="w-12 h-12 rounded-2xl bg-[#1B3B2B] text-[#B87D4B] flex items-center justify-center shrink-0">
                  <ActiveRoleIcon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#8BA88E] text-[#1B3B2B] text-[10px] font-extrabold tracking-wider uppercase">
                    {roleConfig.badge}
                  </span>
                  <h1 className="font-serif text-2xl sm:text-3xl text-[#1B3B2B] dark:text-white mt-1">
                    {authMode === 'forgot'
                      ? 'Recover Password'
                      : authMode === 'reset'
                      ? 'Set New Password'
                      : roleConfig.title}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#5C7463] dark:text-[#A3B8A8] mt-1">
                    {roleConfig.subtitle}
                  </p>
                </div>
              </div>

              {/* Mode Switch Pills */}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setErrorMsg('');
                  }}
                  className={`px-3.5 py-1.5 rounded-full font-bold transition-colors ${
                    authMode === 'login'
                      ? 'bg-[#2B5B43] text-white'
                      : 'bg-[#EAE4D7] dark:bg-[#0D1B15] text-[#5C7463]'
                  }`}
                >
                  Sign In
                </button>
                {selectedRole !== 'librarian' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setErrorMsg('');
                    }}
                    className={`px-3.5 py-1.5 rounded-full font-bold transition-colors ${
                      authMode === 'register'
                        ? 'bg-[#2B5B43] text-white'
                        : 'bg-[#EAE4D7] dark:bg-[#0D1B15] text-[#5C7463]'
                    }`}
                  >
                    Create {selectedRole === 'faculty' ? 'Faculty' : 'Student'} Account
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('forgot');
                    setErrorMsg('');
                  }}
                  className={`px-3.5 py-1.5 rounded-full font-bold transition-colors ${
                    authMode === 'forgot' || authMode === 'reset'
                      ? 'bg-[#B87D4B] text-white'
                      : 'bg-[#EAE4D7] dark:bg-[#0D1B15] text-[#5C7463]'
                  }`}
                >
                  Forgot Password
                </button>
              </div>

              {errorMsg && (
                <div className="mt-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {infoMsg && (
                <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span>{infoMsg}</span>
                </div>
              )}

              {authMode === 'login' && (
                <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1B3B2B] dark:text-[#F5F3EE] mb-1.5">
                      {roleConfig.emailLabel} <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#5C7463] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={roleConfig.emailPlaceholder}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm text-[#1B3B2B] dark:text-white focus:outline-none focus:border-[#2B5B43]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1B3B2B] dark:text-[#F5F3EE] mb-1.5">
                      {roleConfig.idLabel}
                    </label>
                    <div className="relative">
                      <IdCard className="w-4 h-4 text-[#5C7463] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={memberId}
                        onChange={(e) => setMemberId(e.target.value)}
                        placeholder={roleConfig.idPlaceholder}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm font-mono font-semibold text-[#1B3B2B] dark:text-white focus:outline-none focus:border-[#2B5B43]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1B3B2B] dark:text-[#F5F3EE] mb-1.5">
                      Password <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-[#5C7463] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm font-mono text-[#1B3B2B] dark:text-white focus:outline-none focus:border-[#2B5B43]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5C7463] hover:text-[#1B3B2B] dark:hover:text-white"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 px-6 rounded-full bg-[#2B5B43] hover:bg-[#1B3B2B] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
                    >
                      <span>{submitting ? 'Authenticating…' : roleConfig.destinationLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}

              {authMode === 'register' && (
                <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1B3B2B] dark:text-[#F5F3EE] mb-1.5">
                      Full Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ananya Rao"
                      className="w-full px-4 py-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1B3B2B] dark:text-[#F5F3EE] mb-1.5">
                      Institutional Email <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={roleConfig.emailPlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1B3B2B] dark:text-[#F5F3EE] mb-1.5">
                      Department
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-[#5C7463] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1B3B2B] dark:text-[#F5F3EE] mb-1.5">
                      Password (min 6 characters) <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-6 rounded-full bg-[#2B5B43] hover:bg-[#1B3B2B] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>
                      {submitting
                        ? 'Submitting…'
                        : selectedRole === 'faculty'
                        ? 'Request Faculty Account'
                        : 'Register Student Account'}
                    </span>
                  </button>
                </form>
              )}

              {authMode === 'forgot' && (
                <form onSubmit={handleForgotSubmit} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1B3B2B] dark:text-[#F5F3EE] mb-1.5">
                      Registered Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@univ.edu.in"
                      className="w-full px-4 py-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-6 rounded-full bg-[#B87D4B] hover:bg-[#C68B59] text-white font-bold text-sm"
                  >
                    {submitting ? 'Generating Token…' : 'Send Reset Instructions'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode('reset')}
                    className="text-xs font-semibold text-[#2B5B43] hover:underline"
                  >
                    Already have a reset token? Enter it here →
                  </button>
                </form>
              )}

              {authMode === 'reset' && (
                <form onSubmit={handleResetSubmit} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1B3B2B] dark:text-[#F5F3EE] mb-1.5">
                      Reset Token
                    </label>
                    <input
                      type="text"
                      required
                      value={resetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1B3B2B] dark:text-[#F5F3EE] mb-1.5">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-6 rounded-full bg-[#2B5B43] hover:bg-[#1B3B2B] text-white font-bold text-sm"
                  >
                    {submitting ? 'Resetting…' : 'Reset Password'}
                  </button>
                </form>
              )}
            </div>

            {/* RIGHT 5 COLUMNS: SECURITY & ROLE POLICY GUIDE */}
            <div className="lg:col-span-5 bg-[#1B3B2B] text-[#F5F3EE] rounded-[24px] p-6 sm:p-7 border border-white/10 shadow-xl space-y-5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#234B37] text-[#8BA88E] text-[10px] font-extrabold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-[#B87D4B]" />
                  <span>Connected Role Access</span>
                </div>
                <h2 className="font-serif text-2xl text-[#F5F3EE] mt-2">
                  Three Dedicated Portals, One Library
                </h2>
                <p className="text-xs text-[#A3B8A8] mt-1 leading-relaxed">
                  All sessions are verified by the LibConnect server using encrypted HttpOnly cookies and role-based access control.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-[#214433]/80 border border-white/10">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-[#2B5B43] text-white text-[10px] font-bold uppercase">
                    Student Portal
                  </span>
                  <p className="text-xs text-[#DCE6DD] mt-2 leading-relaxed">
                    Self-register with your institutional email to borrow physical copies, join FIFO queues, track reading goals, and use StudyMate.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#214433]/80 border border-white/10">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-[#8BA88E] text-[#1B3B2B] text-[10px] font-bold uppercase">
                    Faculty / Teacher Portal
                  </span>
                  <p className="text-xs text-[#DCE6DD] mt-2 leading-relaxed">
                    Extended 28-day borrowing, 10-book concurrency, and course reading list management. New faculty accounts are verified by the Librarian.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#214433]/80 border border-white/10">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-[#B87D4B] text-white text-[10px] font-bold uppercase">
                    Librarian Admin Desk
                  </span>
                  <p className="text-xs text-[#DCE6DD] mt-2 leading-relaxed">
                    Manage inventory and physical copies, process circulation returns &amp; fines, approve faculty accounts, and configure circulation rules.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
