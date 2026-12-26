import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Flame,
  MessageCircle,
  Plus,
  Star,
  Target,
} from 'lucide-react';
import { APP_ASSETS } from '../data/assets';
import { HIJAIYAH_LETTERS } from '../data/hijaiyahData';
import { GRAMMAR_TOPICS, VOCAB_ITEMS } from '../data/curriculumData';
import { DailyActivityEntry, LearningProgressState } from '../types/learning';
import { ProgressRing, SafeImage } from './CommonUI';

interface ProgresBelajarViewProps {
  progress: LearningProgressState;
  todayActivity: DailyActivityEntry;
  metrics: {
    hijaiyahPct: number;
    vocabPct: number;
    grammarPct: number;
    dialogPct: number;
    overallGoalPct: number;
    levelName: string;
    dailyCompletionPct: number;
    weekDays: (DailyActivityEntry & {
      key: string;
      dayShort: string;
      dayNumber: number;
      isToday: boolean;
      goalMet: boolean;
    })[];
  };
  onBack: () => void;
  onUpdateTarget: (updates: { userGoal?: string; dailyMinuteTarget?: number }) => void;
  onQuickLogMinutes: (minutes: number) => void;
  onStartQuiz: () => void;
}

type ProgressTab = 'keseluruhan' | 'materi' | 'pencapaian';

const PRESET_GOALS = [
  'Bisa membaca Al-Qur’an',
  'Lancar percakapan sehari-hari',
  'Hafal 100 kosakata dasar',
  'Memahami doa dan bacaan shalat',
];

export const ProgresBelajarView: React.FC<ProgresBelajarViewProps> = ({
  progress,
  todayActivity,
  metrics,
  onBack,
  onUpdateTarget,
  onQuickLogMinutes,
  onStartQuiz,
}) => {
  const [activeTab, setActiveTab] = useState<ProgressTab>('keseluruhan');
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [draftGoal, setDraftGoal] = useState(progress.userGoal);
  const [draftMinutes, setDraftMinutes] = useState(progress.dailyMinuteTarget);
  const [selectedDayKey, setSelectedDayKey] = useState(
    metrics.weekDays[metrics.weekDays.length - 1]?.key ?? ''
  );

  const selectedDay =
    metrics.weekDays.find((d) => d.key === selectedDayKey) ??
    metrics.weekDays[metrics.weekDays.length - 1];

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTarget({
      userGoal: draftGoal.trim() || 'Bisa membaca Al-Qur’an',
      dailyMinuteTarget: Math.max(5, Math.min(120, draftMinutes)),
    });
    setIsEditingGoal(false);
  };

  const badges = [
    {
      id: 'b1',
      title: '7 Hari Berturut-turut',
      desc: 'Belajar konsisten selama 7 hari beruntun.',
      unlocked: progress.streakDays >= 7,
      bg: 'bg-[#FFF0EA] border-[#E85D2B]/30 text-[#E85D2B]',
      icon: <Flame className="w-6 h-6 fill-current" />,
    },
    {
      id: 'b2',
      title: 'Menyelesaikan Huruf Hijaiyah',
      desc: `Menguasai ${progress.studiedHijaiyahIds.length} dari 28 huruf Hijaiyah.`,
      unlocked: progress.studiedHijaiyahIds.length >= 20,
      bg: 'bg-[#EAF4EE] border-[#0E6B47]/30 text-[#0E6B47]',
      icon: <BookOpen className="w-6 h-6" />,
    },
    {
      id: 'b3',
      title: '50 Kosakata',
      desc: `Mempelajari ${progress.masteredVocabIds.length} kosakata harian.`,
      unlocked: progress.masteredVocabIds.length >= 15,
      bg: 'bg-[#FDF4DE] border-[#D89B38]/30 text-[#D89B38]',
      icon: <Star className="w-6 h-6 fill-current" />,
    },
    {
      id: 'b4',
      title: 'Percakapan Pertama',
      desc: 'Menyelesaikan latihan dialog bahasa Arab pertama.',
      unlocked: progress.completedDialogIds.length >= 1,
      bg: 'bg-[#ECE9FC] border-[#6B5CE7]/30 text-[#6B5CE7]',
      icon: <MessageCircle className="w-6 h-6" />,
    },
  ];

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white border border-[#0E6B47]/10 flex items-center justify-center text-[#172822] hover:bg-[#EAF4EE] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-[#172822]">Progres Belajar</h1>
        </div>
        <span className="text-xs font-bold text-[#0E6B47] tabular-nums">
          Total {progress.totalXp} XP
        </span>
      </div>

      {/* 3 Tabs: Keseluruhan | Materi | Pencapaian */}
      <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-full border border-[#0E6B47]/10 shadow-xs max-w-md mx-auto">
        {(
          [
            { id: 'keseluruhan', label: 'Keseluruhan' },
            { id: 'materi', label: 'Materi' },
            { id: 'pencapaian', label: 'Pencapaian' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[40px] rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[#0E6B47] text-white shadow-xs'
                : 'text-[#4B5B54] hover:text-[#172822]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'keseluruhan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-5">
            {/* Target Saya Card (exact layout from reference) */}
            <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-xs p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#EAF4EE] flex items-center justify-center text-[#0E6B47] shrink-0">
                    <Target className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#4B5B54]">Target Saya</p>
                    <h2 className="text-base font-bold text-[#172822] truncate">
                      {progress.userGoal}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDraftGoal(progress.userGoal);
                    setDraftMinutes(progress.dailyMinuteTarget);
                    setIsEditingGoal((v) => !v);
                  }}
                  className="text-xs font-semibold text-[#0E6B47] hover:underline flex items-center gap-0.5 whitespace-nowrap min-h-[36px] px-1"
                >
                  <span>{isEditingGoal ? 'Batal' : 'Ubah'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {isEditingGoal ? (
                <form onSubmit={handleSaveGoal} className="space-y-3 pt-2 border-t border-[#0E6B47]/10">
                  <div>
                    <label className="block text-xs font-semibold text-[#4B5B54] mb-1.5">
                      Pilih atau tulis target belajarmu:
                    </label>
                    <input
                      type="text"
                      value={draftGoal}
                      onChange={(e) => setDraftGoal(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#0E6B47]/20 text-sm text-[#172822] focus:outline-none focus:border-[#0E6B47]"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {PRESET_GOALS.map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setDraftGoal(g)}
                          className="text-[11px] px-2.5 py-1 rounded-lg bg-[#FAF8F2] text-[#23362F] hover:bg-[#EAF4EE] border border-[#0E6B47]/10"
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-xs font-semibold text-[#4B5B54]">
                      Target Menit Harian:
                    </label>
                    <select
                      value={draftMinutes}
                      onChange={(e) => setDraftMinutes(Number(e.target.value))}
                      className="px-3 py-1.5 rounded-xl border border-[#0E6B47]/20 text-xs font-semibold bg-white"
                    >
                      {[10, 15, 20, 30, 45, 60].map((m) => (
                        <option key={m} value={m}>
                          {m} menit / hari
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[44px] rounded-full bg-[#0E6B47] text-white text-xs font-semibold"
                  >
                    Simpan Target
                  </button>
                </form>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2.5 rounded-full bg-[#E6ECE8] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0E6B47] transition-all duration-500"
                        style={{ width: `${metrics.overallGoalPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-[#172822] tabular-nums">
                      {metrics.overallGoalPct}%
                    </span>
                  </div>
                  <p className="text-xs text-[#4B5B54]">Terus semangat, kamu pasti bisa!</p>
                </>
              )}
            </div>

            {/* Pelacak Progres Harian (7-Day Daily Tracker) */}
            <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-xs p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#172822]">Pelacak Progres Harian</h2>
                  <p className="text-xs text-[#4B5B54]">
                    Target hari ini: {todayActivity.minutes} / {progress.dailyMinuteTarget} menit
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onQuickLogMinutes(5)}
                  className="min-h-[38px] px-3 py-1.5 rounded-full bg-[#EAF4EE] text-[#0E6B47] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#DCECE3] whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>5 Menit Belajar</span>
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {metrics.weekDays.map((day) => {
                  const isSelected = day.key === selectedDay?.key;
                  return (
                    <button
                      key={day.key}
                      type="button"
                      onClick={() => setSelectedDayKey(day.key)}
                      className={`py-2.5 px-1 rounded-2xl flex flex-col items-center gap-1.5 border transition-all ${
                        isSelected
                          ? 'bg-[#0E6B47] text-white border-[#0E6B47] shadow-xs'
                          : day.goalMet
                          ? 'bg-[#EAF4EE]/60 text-[#172822] border-[#0E6B47]/20'
                          : 'bg-[#FAF8F2] text-[#4B5B54] border-transparent hover:border-[#0E6B47]/20'
                      }`}
                    >
                      <span className="text-[10px] font-semibold uppercase opacity-80">
                        {day.dayShort}
                      </span>
                      <span className="text-sm font-bold tabular-nums">{day.dayNumber}</span>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                          day.goalMet
                            ? isSelected
                              ? 'bg-white text-[#0E6B47]'
                              : 'bg-[#0E6B47] text-white'
                            : isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-[#E3EAE5] text-[#4B5B54]'
                        }`}
                      >
                        {day.goalMet ? <Check className="w-3 h-3" /> : `${day.minutes}m`}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedDay && (
                <div className="rounded-2xl bg-[#FAF8F2] p-3.5 border border-[#0E6B47]/8 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-[#172822]">
                      {selectedDay.isToday ? 'Catatan Hari Ini' : `Catatan ${selectedDay.dayShort}, ${selectedDay.dayNumber}`}
                    </p>
                    <p className="text-[#4B5B54] mt-0.5 tabular-nums">
                      {selectedDay.minutes} menit · {selectedDay.xp} XP · {selectedDay.lessonsCompleted} materi · {selectedDay.quizzesCompleted} kuis
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onStartQuiz}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#0E6B47] text-white font-semibold hover:bg-[#0A5337] whitespace-nowrap"
                  >
                    Tambah Progres Kuis
                  </button>
                </div>
              )}
            </div>

            {/* Progress Materi 4 Rings */}
            <div className="space-y-3">
              <h2 className="text-base font-bold text-[#172822]">Progress Materi</h2>
              <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-xs p-5 grid grid-cols-4 gap-2 sm:gap-4">
                <ProgressRing
                  percentage={metrics.hijaiyahPct}
                  color="#0E6B47"
                  label="Huruf Hijaiyah"
                />
                <ProgressRing percentage={metrics.vocabPct} color="#E0A33F" label="Kosakata" />
                <ProgressRing percentage={metrics.grammarPct} color="#3B82F6" label="Tata Bahasa" />
                <ProgressRing percentage={metrics.dialogPct} color="#8B5CF6" label="Percakapan" />
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 space-y-5">
            {/* Pencapaian Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#172822]">Pencapaian</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('pencapaian')}
                  className="text-xs font-semibold text-[#0E6B47] hover:underline flex items-center gap-0.5"
                >
                  <span>Lihat Semua</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-4 lg:grid-cols-2 gap-2.5">
                {badges.map((badge) => (
                  <div
                    key={badge.id}
                    className={`bg-white rounded-2xl p-3 border border-[#0E6B47]/10 shadow-xs flex flex-col items-center text-center gap-2 ${
                      badge.unlocked ? 'opacity-100' : 'opacity-50 grayscale'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center ${badge.bg}`}
                    >
                      {badge.icon}
                    </div>
                    <p className="text-[11px] font-semibold text-[#172822] leading-tight">
                      {badge.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Hadith Quote Banner matching Reference */}
            <div className="relative rounded-3xl overflow-hidden border border-[#0E6B47]/15 shadow-xs min-h-[160px] flex items-center justify-center text-center p-6 bg-[#FAF6EB]">
              <SafeImage
                src={APP_ASSETS.bannerProgress}
                alt="Siluet masjid dan kurma"
                className="absolute inset-0 w-full h-full object-cover object-bottom"
                fallbackTitle="Hadis Belajar Al-Qur'an"
              />
              <div className="absolute inset-0 bg-[#FAF6EB]/55" />
              <div className="relative z-10 max-w-xs space-y-1.5">
                <p className="text-sm sm:text-base font-bold text-[#172822] leading-relaxed">
                  “Sebaik-baik kalian adalah yang mempelajari Al-Qur’an dan mengajarkannya.”
                </p>
                <p className="text-xs font-semibold text-[#4B5B54]">(HR. Bukhari)</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'materi' && (
        <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-xs p-5 space-y-4">
          <h2 className="text-base font-bold text-[#172822]">Rincian Penguasaan Materi</h2>
          <div className="space-y-4">
            {[
              {
                name: 'Huruf Hijaiyah',
                done: progress.studiedHijaiyahIds.length,
                total: HIJAIYAH_LETTERS.length,
                pct: metrics.hijaiyahPct,
                color: 'bg-[#0E6B47]',
              },
              {
                name: 'Kosakata Bergambar',
                done: progress.masteredVocabIds.length,
                total: VOCAB_ITEMS.length,
                pct: metrics.vocabPct,
                color: 'bg-[#E0A33F]',
              },
              {
                name: 'Tata Bahasa (Nahwu/Shorof)',
                done: progress.completedGrammarIds.length,
                total: GRAMMAR_TOPICS.length,
                pct: metrics.grammarPct,
                color: 'bg-[#3B82F6]',
              },
              {
                name: 'Latihan Percakapan',
                done: progress.completedDialogIds.length,
                total: 3,
                pct: metrics.dialogPct,
                color: 'bg-[#8B5CF6]',
              },
            ].map((row) => (
              <div key={row.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#172822]">{row.name}</span>
                  <span className="text-xs font-bold text-[#4B5B54] tabular-nums">
                    {row.done}/{row.total} ({row.pct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#EAEFEA] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${row.color} transition-all duration-300`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'pencapaian' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className="bg-white rounded-2xl p-4 border border-[#0E6B47]/10 shadow-xs flex items-center gap-3.5"
            >
              <div
                className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center shrink-0 ${
                  badge.unlocked ? badge.bg : 'bg-slate-100 border-slate-200 text-slate-400'
                }`}
              >
                {badge.icon}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#172822]">{badge.title}</p>
                <p className="text-xs text-[#4B5B54] mt-0.5">{badge.desc}</p>
                <p className="text-[11px] font-semibold mt-1 text-[#0E6B47]">
                  {badge.unlocked ? 'Tercapai' : 'Sedang dikejar'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
