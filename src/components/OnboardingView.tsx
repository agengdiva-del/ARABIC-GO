import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { APP_ASSETS } from '../data/assets';
import { SafeImage } from './CommonUI';

interface OnboardingViewProps {
  onStart: () => void;
}

const SLIDES = [
  {
    arabic: 'العلم يفتح أبواب العالم',
    quote: '"Ilmu membuka pintu-pintu dunia."',
    subtitle: 'Belajar Bahasa Arab Lebih Dekat dengan Dunia yang Lebih Luas',
    footer: 'Bahasa Arab untuk Masa Depan yang Lebih Baik',
  },
  {
    arabic: 'لُغَةُ الْقُرْآنِ نُورٌ لِلْقَلْبِ',
    quote: '"Bahasa Al-Qur’an adalah cahaya bagi hati."',
    subtitle: 'Pahami Makna Ayat, Doa, dan Kosakata Harian Langkah demi Langkah',
    footer: 'Mulai dari Huruf Hijaiyah hingga Percakapan',
  },
  {
    arabic: 'مَنْ جَدَّ وَجَدَ',
    quote: '"Barang siapa bersungguh-sungguh, pasti berhasil."',
    subtitle: 'Latihan Harian 15 Menit dengan Pelacak Progres & Kuis Interaktif',
    footer: 'Bangun Kebiasaan Baik Setiap Hari',
  },
  {
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ',
    quote: '"Sebaik-baik kalian adalah yang belajar dan mengajarkan."',
    subtitle: 'Lengkapi Pemahaman Huruf, Kosakata, Tata Bahasa, dan Dialog',
    footer: 'Siap Memulai Perjalanan Belajarmu?',
  },
];

export const OnboardingView: React.FC<OnboardingViewProps> = ({ onStart }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const current = SLIDES[slideIdx];

  return (
    <div className="min-h-screen islamic-tile-pattern flex items-center justify-center p-0 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl bg-white sm:rounded-[32px] sm:shadow-xl sm:border sm:border-[#0E6B47]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-screen sm:min-h-[680px]">
        {/* Visual Archway Panel (Top on mobile, Left 6 cols on desktop) */}
        <div className="lg:col-span-6 relative min-h-[340px] sm:min-h-[420px] lg:min-h-full overflow-hidden">
          <SafeImage
            src={APP_ASSETS.onboardingMosque}
            alt="Ilustrasi masjid, lentera emas, dan pohon kurma ArabicGo"
            className="w-full h-full object-cover object-center"
            fallbackTitle="ArabicGo"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/15 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-white/95" />

          {/* Floating Logo Mark on Mobile Top */}
          <div className="lg:hidden absolute inset-x-0 bottom-4 flex flex-col items-center text-center px-6">
            <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg ring-2 ring-white">
              <SafeImage
                src={APP_ASSETS.appLogo}
                alt="Logo ArabicGo"
                className="w-full h-full object-cover"
                fallbackTitle="ArabicGo"
              />
            </div>
          </div>
        </div>

        {/* Brand + Wisdom + Action Panel */}
        <div className="lg:col-span-6 flex flex-col justify-between px-6 py-8 sm:px-10 sm:py-12 bg-white relative">
          <div className="flex flex-col items-center text-center my-auto">
            {/* Emblem */}
            <div className="hidden lg:flex w-16 h-16 rounded-2xl overflow-hidden mb-4 shadow-md ring-1 ring-[#0E6B47]/15">
              <SafeImage
                src={APP_ASSETS.appLogo}
                alt="Logo ArabicGo"
                className="w-full h-full object-cover"
                fallbackTitle="ArabicGo"
              />
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-3">
              <span className="text-[#0E6B47]">Arabic</span>
              <span className="text-[#D89B38]">Go</span>
            </h1>

            <p className="text-base sm:text-lg font-medium text-[#2A3F36] max-w-sm leading-snug mb-6 text-balance">
              {current.subtitle}
            </p>

            {/* Arabic Wisdom Highlight */}
            <div className="w-full max-w-sm rounded-2xl bg-[#FAF8F2] border border-[#0E6B47]/10 px-5 py-6 mb-7">
              <p className="font-arabic text-3xl sm:text-4xl text-[#172822] font-bold mb-2">
                {current.arabic}
              </p>
              <p className="text-sm font-medium text-[#4B5B54]">{current.quote}</p>
            </div>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={onStart}
              className="w-full max-w-sm min-h-[52px] px-6 py-3.5 rounded-full bg-[#0E6B47] hover:bg-[#0A5337] text-white font-semibold text-base flex items-center justify-center gap-2 shadow-md shadow-[#0E6B47]/20 transition-all duration-150 active:scale-[0.98] whitespace-nowrap"
            >
              <span>Mulai Sekarang</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <p className="text-xs sm:text-sm text-[#4B5B54] mt-5 max-w-xs leading-relaxed">
              {current.footer}
            </p>

            {/* 4-dot Carousel Controls */}
            <div className="flex items-center justify-center gap-2 mt-5" role="tablist" aria-label="Slide pengenalan">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.arabic}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  aria-selected={slideIdx === idx}
                  className="p-1.5 min-w-[24px] min-h-[24px] flex items-center justify-center"
                >
                  <span
                    className={`block rounded-full transition-all duration-200 ${
                      slideIdx === idx ? 'w-5 h-2 bg-[#0E6B47]' : 'w-2 h-2 bg-[#D1DBD5] hover:bg-[#9BB0A5]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
