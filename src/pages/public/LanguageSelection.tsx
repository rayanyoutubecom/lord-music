import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ASSETS } from '../../content/assets';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import { Language } from '../../types/models';

export const LanguageSelection: React.FC = () => {
  const navigate = useNavigate();
  const { setLang } = useLanguage();
  const { db } = useContent();

  const handleSelect = (nextLang: Language) => {
    setLang(nextLang);
    navigate('/home');
  };

  return (
    <main className="min-h-screen bg-surface text-on-surface relative overflow-hidden flex flex-col items-center justify-center px-gutter-md py-gutter-xl">
      {/* Subtle atmospheric background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full bg-primary/15 blur-3xl opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-surface-container/60 to-transparent"
      />

      <div className="relative z-10 w-full max-w-3xl flex flex-col items-center gap-gutter-xl">
        {/* Brand mark */}
        <header className="flex flex-col items-center text-center gap-gutter-md">
          <div className="relative">
            <Artwork
              src={ASSETS.logo}
              alt={`${db.settings.brandName} Logo`}
              className="w-20 h-20 md:w-24 md:h-24 rounded-xl object-cover border border-outline shadow-2xl"
              fallbackIcon="graphic_eq"
            />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase tracking-[0.22em] text-on-primary-container">
              Global Streaming &amp; Archive
            </span>
            <h1 className="font-display text-display-xl-mobile md:text-display-xl text-on-surface tracking-tight">
              {db.settings.brandName}
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Select Your Language · <span className="font-persian">زبان خود را انتخاب کنید</span>
            </p>
          </div>
        </header>

        {/* Language Cards */}
        <section
          aria-label="Language Options"
          className="w-full grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"
        >
          {/* English */}
          <button
            type="button"
            onClick={() => handleSelect('en')}
            className="group bg-surface-container hover:bg-surface-container-high border border-outline hover:border-primary rounded-xl p-gutter-lg flex flex-col items-center text-center gap-gutter-md transition-all duration-card-reveal cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <div className="w-28 h-20 rounded-md overflow-hidden border border-outline shadow-md bg-surface">
              <Artwork
                src={ASSETS.unionJack}
                alt="English Flag"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-card-reveal"
                fallbackIcon="language"
              />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-on-surface group-hover:text-primary transition-colors">
                English
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Left-to-Right · International Experience
              </p>
            </div>
            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-high group-hover:bg-primary text-on-surface group-hover:text-on-primary font-label text-label-md transition-colors">
              Continue in English
              <Icon name="arrow_forward" className="text-title-md" />
            </span>
          </button>

          {/* Persian */}
          <button
            type="button"
            dir="rtl"
            onClick={() => handleSelect('fa')}
            className="group bg-surface-container hover:bg-surface-container-high border border-outline hover:border-primary rounded-xl p-gutter-lg flex flex-col items-center text-center gap-gutter-md transition-all duration-card-reveal cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <div className="w-28 h-20 rounded-md overflow-hidden border border-outline shadow-md bg-surface">
              <Artwork
                src={ASSETS.derafshKaviani}
                alt="پرچم درفش کاویانی"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-card-reveal"
                fallbackIcon="language"
              />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-persian text-headline-md font-bold text-on-surface group-hover:text-primary transition-colors">
                فارسی
              </h2>
              <p className="font-persian text-body-sm text-on-surface-variant">
                راست به چپ · تجربه کامل موسیقی ایرانی
              </p>
            </div>
            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-high group-hover:bg-primary text-on-surface group-hover:text-on-primary font-persian text-label-md font-semibold transition-colors">
              ادامه به زبان فارسی
              <Icon name="arrow_back" className="text-title-md" />
            </span>
          </button>
        </section>

        {/* Footer note */}
        <footer className="text-center flex flex-col items-center gap-gutter-xs">
          <p className="font-body text-body-sm text-on-surface-variant">
            You can switch language anytime from the top bar.
          </p>
          <p className="font-persian text-body-sm text-on-surface-variant">
            امکان تغییر زبان در هر زمان از نوار بالا وجود دارد.
          </p>
        </footer>
      </div>
    </main>
  );
};
