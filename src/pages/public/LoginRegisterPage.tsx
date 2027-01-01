import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ASSETS } from '../../content/assets';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { useToast } from '../../components/Toast';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';

export const LoginRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const { db, repo } = useContent();
  const { notify } = useToast();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('kian.mehr@lordmusic.demo');
  const [password, setPassword] = useState('••••••••');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'register' && name.trim()) {
      const current = db.users.find((u) => u.id === db.currentUserId);
      if (current) {
        repo.updateUser(current.id, {
          fullName: name.trim(),
          email: email.trim() || current.email,
        });
      }
      notify(
        lang === 'fa'
          ? 'حساب نمایشی شما ایجاد شد.'
          : `Demo account created for ${name.trim()}.`,
        'success',
      );
    } else {
      notify(
        lang === 'fa' ? 'خوش آمدید! وارد حالت نمایشی شدید.' : 'Signed in (Demo Mode).',
        'success',
      );
    }
    navigate('/user');
  };

  return (
    <main className="min-h-screen bg-surface text-on-surface relative overflow-hidden flex flex-col items-center justify-center p-gutter-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[520px] h-[360px] rounded-full bg-primary/15 blur-3xl opacity-60"
      />

      <div className="relative z-10 w-full max-w-md flex flex-col gap-gutter-lg">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-gutter-sm">
          <Link to="/home" className="inline-flex items-center gap-2 text-on-surface-variant hover:text-on-surface font-label text-label-md">
            <Icon name={lang === 'fa' ? 'arrow_forward' : 'arrow_back'} className="text-title-md" />
            {lang === 'fa' ? 'بازگشت به خانه' : 'Back to Home'}
          </Link>
          <LanguageSwitcher compact />
        </div>

        {/* Auth Card */}
        <div className="bg-surface-container border border-outline rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg shadow-2xl">
          <div className="flex flex-col items-center text-center gap-2">
            <Artwork
              src={ASSETS.logo}
              alt="LORD MUSIC"
              className="w-16 h-16 rounded-xl object-cover border border-outline"
              fallbackIcon="graphic_eq"
            />
            <h1 className="font-display text-headline-md text-on-surface">
              {db.settings.brandName}
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              {lang === 'fa'
                ? 'ورود نمایشی — هیچ داده‌ای به سرور ارسال نمی‌شود.'
                : 'Frontend Demo Auth — no real backend credentials required.'}
            </p>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 bg-surface-container-high border border-outline rounded-full p-1">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 rounded-full font-label text-label-md transition-colors ${
                mode === 'login' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {lang === 'fa' ? 'ورود' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-2 rounded-full font-label text-label-md transition-colors ${
                mode === 'register' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {lang === 'fa' ? 'ثبت‌نام' : 'Create Account'}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            {mode === 'register' && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  {lang === 'fa' ? 'نام و نام خانوادگی' : 'Full Name'}
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={lang === 'fa' ? 'مثلاً سارا احمدی' : 'e.g. Sara Ahmadi'}
                  className="bg-surface-container-high border border-outline focus:border-primary rounded-md px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none"
                />
              </label>
            )}
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                {lang === 'fa' ? 'ایمیل' : 'Email Address'}
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-surface-container-high border border-outline focus:border-primary rounded-md px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                {lang === 'fa' ? 'رمز عبور' : 'Password'}
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-surface-container-high border border-outline focus:border-primary rounded-md px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md transition-colors mt-1"
            >
              {mode === 'login'
                ? lang === 'fa'
                  ? 'ورود به حساب'
                  : 'Sign In'
                : lang === 'fa'
                  ? 'ساخت حساب کاربری'
                  : 'Create Account'}
            </button>
          </form>

          <div className="border-t border-outline pt-gutter-md flex items-center justify-between text-body-sm">
            <Link to="/home" className="text-on-surface-variant hover:text-on-surface">
              {lang === 'fa' ? 'ادامه به عنوان مهمان' : 'Continue as Guest'}
            </Link>
            <Link to="/admin" className="text-primary hover:underline font-medium inline-flex items-center gap-1">
              <Icon name="admin_panel_settings" className="text-body-lg" />
              {lang === 'fa' ? 'پنل مدیریت' : 'Admin Panel'}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};
