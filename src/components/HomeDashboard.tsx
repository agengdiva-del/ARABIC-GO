import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  BookText,
  ChevronRight,
  Crown,
  Flame,
  Headphones,
  MessageCircle,
  Pencil,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { APP_ASSETS } from '../data/assets';
import { DailyActivityEntry, LearningProgressState, ModuleView } from '../types/learning';
import { SafeImage } from './CommonUI';

interface HomeDashboardProps {
  progress: LearningProgressState;
  todayActivity: DailyActivityEntry;
  levelName: string;
  dailyCompletionPct: number;
  onSelectModule: (module: ModuleView) => void;
  onOpenProgress: () => void;
  onSeeAllCourses: () => void;
}

interface MenuTile {
  id: ModuleView;
  label: string;
  bgClass: string;
  renderIcon: () => React.ReactNode;
}

const MENU_TILES: MenuTile[] = [
  {
    id: 'hijaiyah',
    label: 'Huruf Hijaiyah',
    bgClass: 'bg-[#0E6B47] text-white shadow-sm shadow-[#0E6B47]/20',
    renderIcon: () => <span className="font-arabic text-3xl font-bold leading-none -mt-1">ق</span>,
  },
  {
    id: 'kosakata',
    label: 'Kosakata',
    bgClass: 'bg-[#FDF4DE] text-[#D89B38]',
    renderIcon: () => <BookOpen className="w-7 h-7" strokeWidth={2.2} />,
  },
  {
    id: 'tatabahasa',
    label: 'Tata Bahasa',
    bgClass: 'bg-[#E6F1FD] text-[#2F80ED]',
    renderIcon: () => <BookText className="w-7 h-7" strokeWidth={2.2} />,
  },
  {
    id: 'percakapan',
    label: 'Percakapan',
    bgClass: 'bg-[#ECE9FC] text-[#6B5CE7]',
    renderIcon: () => <MessageCircle className="w-7 h-7" strokeWidth={2.2} />,
  },
  {
    id: 'mendengar',
    label: 'Mendengar',
    bgClass: 'bg-[#FDEBF0] text-[#D64B6A]',
    renderIcon: () => <Headphones className="w-7 h-7" strokeWidth={2.2} />,
  },
  {
    id: 'membaca',
    label: 'Membaca',
    bgClass: 'bg-[#E9F0FE] text-[#326CE5]',
    renderIcon: () => <BookOpen className="w-7 h-7" strokeWidth={2.2} />,
  },
  {
    id: 'menulis',
    label: 'Menulis',
    bgClass: 'bg-[#E8F2FC] text-[#3B82F6]',
    renderIcon: () => <Pencil className="w-7 h-7" strokeWidth={2.2} />,
  },
  {
    id: 'kultur',
    label: 'Kultur Arab',
    bgClass: 'bg-[#F8EFE2] text-[#3E372D]',
    renderIcon: () => (
      <svg viewBox="0 0 28 28" className="w-7 h-7" fill="none">
        <rect x="6" y="7" width="16" height="16" rx="2" fill="#2A2622" />
        <rect x="6" y="10.5" width="16" height="2.5" fill="#D89B38" />
        <rect x="11.5" y="16" width="5" height="7" rx="0.8" fill="#D89B38" />
      </svg>
    ),
  },
  {
    id: 'kuis',
    label: 'Latihan & Kuis',
    bgClass: 'bg-[#FDF2DB] text-[#D89B38]',
    renderIcon: () => <Trophy className="w-7 h-7" strokeWidth={2.2} />,
  },
];

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  progress,
  todayActivity,
  levelName,
  dailyCompletionPct,
  onSelectModule,
  onOpenProgress,
  onSeeAllCourses,
}) => {
  const [showReminderSheet, setShowReminderSheet] = useState(false);

  const remainingMinutes = Math.max(0, progress.dailyMinuteTarget - todayActivity.minutes);

  return (
    <div className="space-y-5 pb-6">
      {/* Top Greeting Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <SafeImage
            src={APP_ASSETS.avatarStudent}
            alt={progress.userName}
            className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
            fallbackTitle={progress.userName[0]}
          />
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-[#172822] truncate">
              Assalamu’alaikum!
            </h1>
            <p className="text-xs sm:text-sm text-[#4B5B54] truncate">
              Ayo lanjut belajar hari ini, {progress.userName}!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowReminderSheet((prev) => !prev)}
          aria-label="Pengingat belajar harian"
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white border border-[#0E6B47]/10 flex items-center justify-center text-[#0E6B47] hover:bg-[#EAF4EE] transition-colors shrink-0"
        >
          <Bell className="w-5 h-5" />
        </button>
      </div>

      {/* Interactive Daily Reminder Popover Card */}
      {showReminderSheet && (
        <div className="rounded-2xl bg-white border border-[#0E6B47]/15 p-4 shadow-sm flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#172822]">Target Belajar Hari Ini</p>
            <p className="text-xs text-[#4B5B54] leading-relaxed">
              {remainingMinutes > 0
                ? `Kamu sudah belajar ${todayActivity.minutes} menit hari ini. Tambah ${remainingMinutes} menit lagi untuk mempertahankan rentetan ${progress.streakDays} harimu.`
                : `Target harian ${progress.dailyMinuteTarget} menit hari ini sudah tercapai! Pertahankan semangat belajarmu.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowReminderSheet(false)}
            aria-label="Tutup pengingat"
            className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-[#4B5B54] hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Streak & Level Dual Cards + Desktop Daily Target Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={onOpenProgress}
          className="bg-white rounded-2xl p-3.5 border border-[#0E6B47]/10 shadow-xs flex items-center gap-3 text-left hover:border-[#0E6B47]/30 transition-colors min-h-[72px]"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FFF1EB] flex items-center justify-center text-[#E85D2B] shrink-0">
            <Flame className="w-6 h-6 fill-[#E85D2B]" />
          </div>
          <div className="min-w-0">
            <p className="text-lg font-extrabold text-[#172822] leading-tight tabular-nums">
              {progress.streakDays}
            </p>
            <p className="text-[11px] sm:text-xs font-medium text-[#4B5B54] truncate">
              Hari Berturut-turut!
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenProgress}
          className="bg-white rounded-2xl p-3.5 border border-[#0E6B47]/10 shadow-xs flex items-center gap-3 text-left hover:border-[#0E6B47]/30 transition-colors min-h-[72px]"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FDF4DE] flex items-center justify-center text-[#D89B38] shrink-0">
            <Crown className="w-6 h-6 fill-[#D89B38]" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#4B5B54] leading-tight">Level</p>
            <p className="text-base sm:text-lg font-extrabold text-[#172822] leading-tight truncate">
              {levelName}
            </p>
          </div>
        </button>

        {/* Daily Progress Quick Tracker Card (spans 2 cols on mobile, 2 cols on desktop) */}
        <button
          type="button"
          onClick={onOpenProgress}
          className="col-span-2 bg-white rounded-2xl p-3.5 border border-[#0E6B47]/10 shadow-xs flex flex-col justify-center gap-2 text-left hover:border-[#0E6B47]/30 transition-colors"
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#172822]">Progres Harian Hari Ini</span>
            <span className="font-bold text-[#0E6B47] tabular-nums">
              {todayActivity.minutes} / {progress.dailyMinuteTarget} menit · {todayActivity.xp} XP
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#E8EEEA] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0E6B47] transition-all duration-300"
              style={{ width: `${dailyCompletionPct}%` }}
            />
          </div>
        </button>
      </div>

      {/* Main Content Split on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column on Desktop: Hero Banner + Menu Grid */}
        <div className="lg:col-span-8 space-y-5">
          {/* Quote Hero Banner */}
          <div className="relative rounded-2xl overflow-hidden border border-[#D89B38]/20 shadow-xs min-h-[138px] sm:min-h-[164px] bg-[#FAF4E4]">
            <SafeImage
              src={APP_ASSETS.bannerQuran}
              alt="Al-Qur'an terbuka di atas rehal berlatar masjid"
              className="absolute inset-0 w-full h-full object-cover object-right"
              fallbackTitle="Kunci Memahami Dunia Islam"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FAF4E4] via-[#FAF4E4]/90 to-transparent sm:w-3/4" />
            <div className="relative z-10 p-5 sm:p-6 max-w-[250px] sm:max-w-xs flex flex-col justify-center min-h-[138px] sm:min-h-[164px]">
              <p className="text-base sm:text-lg font-bold text-[#1F2D27] leading-snug text-balance">
                “Bahasa Arab, Kunci Memahami Dunia Islam”
              </p>
              <button
                type="button"
                onClick={() => onSelectModule('kuis')}
                className="mt-3 self-start text-xs font-bold text-[#0E6B47] hover:underline flex items-center gap-1 whitespace-nowrap"
              >
                <span>Mulai Kuis Harian</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Menu Pembelajaran 3x3 Grid */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base sm:text-lg font-bold text-[#172822]">Menu Pembelajaran</h2>
              <button
                type="button"
                onClick={onSeeAllCourses}
                className="text-xs sm:text-sm font-semibold text-[#0E6B47] hover:underline flex items-center gap-0.5 whitespace-nowrap min-h-[40px] px-1"
              >
                <span>Lihat Semua</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {MENU_TILES.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => onSelectModule(tile.id)}
                  className="bg-white rounded-2xl p-3.5 sm:p-4 border border-[#0E6B47]/8 shadow-xs hover:border-[#0E6B47]/30 hover:-translate-y-0.5 transition-all duration-150 flex flex-col items-center justify-center gap-2.5 text-center active:scale-[0.98]"
                >
                  <div
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center ${tile.bgClass}`}
                  >
                    {tile.renderIcon()}
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-[#23362F] leading-tight">
                    {tile.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column on Desktop: Islamic Materials + Daily Challenge Card */}
        <div className="lg:col-span-4 space-y-4">
          {/* Jelajahi Materi Islami Card (exact bottom card from reference) */}
          <button
            type="button"
            onClick={() => onSelectModule('islami')}
            className="w-full bg-white rounded-2xl p-4 border border-[#0E6B47]/10 shadow-xs hover:border-[#0E6B47]/30 transition-all flex items-center justify-between gap-3 text-left min-h-[76px]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-[#EAF4EE] flex items-center justify-center text-[#0E6B47] shrink-0">
                <svg viewBox="0 0 36 36" className="w-8 h-8" fill="none">
                  <path d="M18 6C13 11 10 15 10 21V30H26V21C26 15 23 11 18 6Z" fill="#0E6B47" />
                  <rect x="6" y="16" width="3.5" height="14" rx="1" fill="#D89B38" />
                  <rect x="26.5" y="16" width="3.5" height="14" rx="1" fill="#D89B38" />
                  <circle cx="18" cy="4" r="1.5" fill="#D89B38" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#172822] truncate">Jelajahi Materi Islami</p>
                <p className="text-xs text-[#4B5B54] truncate">Ayat, hadis, dan doa harian</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#4B5B54] shrink-0" />
          </button>

          {/* Daily Quiz Challenge Card */}
          <div className="bg-white rounded-2xl p-4 border border-[#0E6B47]/10 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D89B38]" />
                <h3 className="text-sm font-bold text-[#172822]">Tantangan Kuis Cepat</h3>
              </div>
              <span className="text-xs font-semibold text-[#0E6B47] tabular-nums">+75 XP</span>
            </div>
            <p className="text-xs text-[#4B5B54] leading-relaxed">
              Uji ingatanmu pada huruf Hijaiyah, kosakata sehari-hari, dan pelafalan audio dalam 5 soal singkat.
            </p>
            <button
              type="button"
              onClick={() => onSelectModule('kuis')}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#0E6B47] hover:bg-[#0A5337] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Kerjakan Kuis Sekarang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
