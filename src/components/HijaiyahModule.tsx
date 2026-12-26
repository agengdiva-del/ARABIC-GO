import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { HIJAIYAH_LETTERS } from '../data/hijaiyahData';
import { QUIZ_BANK } from '../data/curriculumData';
import { QuizCategory } from '../types/learning';
import { playFeedbackTone, speakArabic } from '../utils/audio';
import { AudioButton } from './CommonUI';

interface HijaiyahModuleProps {
  studiedIds: number[];
  onBack: () => void;
  onMarkStudied: (id: number) => void;
  onRecordQuiz: (category: QuizCategory, score: number, total: number) => number;
}

type HijaiyahTab = 'belajar' | 'latihan' | 'kuis';

export const HijaiyahModule: React.FC<HijaiyahModuleProps> = ({
  studiedIds,
  onBack,
  onMarkStudied,
  onRecordQuiz,
}) => {
  const [activeTab, setActiveTab] = useState<HijaiyahTab>('belajar');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [playingKey, setPlayingKey] = useState<string | null>(null);

  // Latihan state
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [selectedHarakat, setSelectedHarakat] = useState<'fathah' | 'kasrah' | 'dhammah'>('fathah');

  // Kuis state
  const hijaiyahQuestions = useMemo(
    () => QUIZ_BANK.filter((q) => q.category === 'Hijaiyah'),
    []
  );
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);

  const letter = HIJAIYAH_LETTERS[currentIdx];
  const practiceLetter = HIJAIYAH_LETTERS[practiceIdx];
  const totalLetters = HIJAIYAH_LETTERS.length;
  const progressWidth = Math.round(((currentIdx + 1) / totalLetters) * 100);

  const handleSpeak = (text: string, key: string) => {
    setPlayingKey(key);
    speakArabic(text, () => setPlayingKey(null));
  };

  const handleNextLetter = () => {
    onMarkStudied(letter.id);
    playFeedbackTone('tap');
    setCurrentIdx((prev) => (prev + 1) % totalLetters);
  };

  const handlePrevLetter = () => {
    playFeedbackTone('tap');
    setCurrentIdx((prev) => (prev - 1 + totalLetters) % totalLetters);
  };

  const handleSelectQuizOption = (idx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    const currentQ = hijaiyahQuestions[quizIdx];
    const isRight = idx === currentQ.correctIndex;
    playFeedbackTone(isRight ? 'correct' : 'wrong');
    if (isRight) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    if (quizIdx + 1 >= hijaiyahQuestions.length) {
      const xp = onRecordQuiz('Hijaiyah', quizScore, hijaiyahQuestions.length);
      setEarnedXp(xp);
      setQuizFinished(true);
      playFeedbackTone('complete');
    } else {
      setQuizIdx((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const restartQuiz = () => {
    setQuizIdx(0);
    setSelectedOpt(null);
    setQuizScore(0);
    setQuizFinished(false);
    setEarnedXp(0);
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke beranda"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white border border-[#0E6B47]/10 flex items-center justify-center text-[#172822] hover:bg-[#EAF4EE] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-[#172822]">Huruf Hijaiyah</h1>
        </div>
        <span className="text-xs font-semibold text-[#0E6B47] tabular-nums">
          {studiedIds.length}/{totalLetters} Dikuasai
        </span>
      </div>

      {/* 3 Segmented Tabs: Belajar | Latihan | Kuis */}
      <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-full border border-[#0E6B47]/10 shadow-xs max-w-md mx-auto">
        {(
          [
            { id: 'belajar', label: 'Belajar' },
            { id: 'latihan', label: 'Latihan' },
            { id: 'kuis', label: 'Kuis' },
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

      {/* TAB 1: BELAJAR */}
      {activeTab === 'belajar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-5">
            {/* Progress bar 1/28 */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-[#E1E8E4] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0E6B47] transition-all duration-300"
                  style={{ width: `${progressWidth}%` }}
                />
              </div>
              <span className="text-xs font-bold text-[#172822] tabular-nums">
                {currentIdx + 1}/{totalLetters}
              </span>
            </div>

            {/* Flashcard Stage with Left/Right Chevrons */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={handlePrevLetter}
                aria-label="Huruf sebelumnya"
                className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#0E6B47] hover:bg-white transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <div className="flex-1 bg-white rounded-3xl border border-[#0E6B47]/10 shadow-sm p-6 sm:p-8 relative text-center">
                <div className="absolute top-4 right-4">
                  <AudioButton
                    onClick={() => handleSpeak(letter.letter, `letter-${letter.id}`)}
                    isPlaying={playingKey === `letter-${letter.id}`}
                    label={`Dengarkan huruf ${letter.name}`}
                  />
                </div>

                <div className="py-2 sm:py-4">
                  <p className="font-arabic text-7xl sm:text-8xl font-bold text-[#172822] leading-none mb-4">
                    {letter.letter}
                  </p>
                  <h2 className="text-2xl font-bold text-[#172822]">{letter.name}</h2>
                  <p className="text-sm font-medium text-[#4B5B54] mt-0.5">{letter.phonetic}</p>
                  <p className="text-xs sm:text-sm text-[#4B5B54] mt-3 max-w-xs mx-auto leading-relaxed">
                    {letter.soundHint}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-[#0E6B47]/10 text-xs text-[#4B5B54]">
                  <span className="font-semibold text-[#0E6B47]">Makhraj: </span>
                  {letter.makhraj}
                </div>
              </div>

              <button
                type="button"
                onClick={handleNextLetter}
                aria-label="Huruf berikutnya"
                className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#0E6B47] hover:bg-white transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Contoh dalam kata (3 cards) */}
            <div>
              <h3 className="text-sm font-bold text-[#172822] mb-2.5">Contoh dalam kata:</h3>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {letter.examples.map((ex, idx) => (
                  <button
                    key={ex.arabic}
                    type="button"
                    onClick={() => handleSpeak(ex.arabic, `ex-${letter.id}-${idx}`)}
                    className={`bg-white rounded-2xl p-3 sm:p-4 border text-center transition-all hover:border-[#0E6B47]/40 active:scale-[0.98] ${
                      playingKey === `ex-${letter.id}-${idx}`
                        ? 'border-[#0E6B47] bg-[#EAF4EE]/40'
                        : 'border-[#0E6B47]/10'
                    }`}
                  >
                    <p className="font-arabic text-2xl sm:text-3xl font-bold text-[#172822] mb-1">
                      {ex.arabic}
                    </p>
                    <p className="text-xs font-semibold text-[#23362F]">{ex.translit}</p>
                    <p className="text-[11px] text-[#4B5B54]">{ex.meaning}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom Action CTA */}
            <button
              type="button"
              onClick={handleNextLetter}
              className="w-full min-h-[50px] px-6 py-3 rounded-full bg-[#0E6B47] hover:bg-[#0A5337] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] whitespace-nowrap"
            >
              <span>Lanjut ke Huruf Berikutnya</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Right Column: Complete 28-Letter Quick Index + Bentuk Sambung */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl p-4 border border-[#0E6B47]/10 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#172822]">Posisi Bentuk Huruf</h3>
                <span className="text-xs text-[#4B5B54]">{letter.name}</span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { label: 'Tunggal', val: letter.forms.isolated },
                  { label: 'Awal', val: letter.forms.initial },
                  { label: 'Tengah', val: letter.forms.medial },
                  { label: 'Akhir', val: letter.forms.final },
                ].map((f) => (
                  <div key={f.label} className="rounded-xl bg-[#FAF8F2] p-2.5 border border-[#0E6B47]/8">
                    <p className="font-arabic text-2xl font-bold text-[#172822]">{f.val}</p>
                    <p className="text-[11px] text-[#4B5B54] mt-1">{f.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-[#0E6B47]/10 shadow-xs">
              <h3 className="text-sm font-bold text-[#172822] mb-3">Daftar 28 Huruf Hijaiyah</h3>
              <div className="grid grid-cols-7 gap-1.5" dir="rtl">
                {HIJAIYAH_LETTERS.map((item, idx) => {
                  const isCurrent = idx === currentIdx;
                  const isDone = studiedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setCurrentIdx(idx);
                        handleSpeak(item.letter, `grid-${item.id}`);
                      }}
                      title={`${item.name} (${item.phonetic})`}
                      className={`h-11 rounded-xl font-arabic text-xl font-bold transition-all flex items-center justify-center border ${
                        isCurrent
                          ? 'bg-[#0E6B47] text-white border-[#0E6B47] shadow-xs'
                          : isDone
                          ? 'bg-[#EAF4EE] text-[#0E6B47] border-[#0E6B47]/20'
                          : 'bg-[#FAF8F2] text-[#172822] border-transparent hover:border-[#0E6B47]/25'
                      }`}
                    >
                      {item.letter}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LATIHAN HARAKAT & BENTUK */}
      {activeTab === 'latihan' && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-sm p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#172822]">Latihan Harakat Dasar</h2>
                <p className="text-xs text-[#4B5B54]">
                  Pilih harakat Fathah (a), Kasrah (i), atau Dhammah (u) untuk mendengar perubahan bunyinya.
                </p>
              </div>
              <AudioButton
                onClick={() =>
                  handleSpeak(practiceLetter.harakat[selectedHarakat], 'practice-harakat')
                }
                isPlaying={playingKey === 'practice-harakat'}
              />
            </div>

            <div className="text-center py-4 bg-[#FAF8F2] rounded-2xl border border-[#0E6B47]/8">
              <p className="font-arabic text-7xl font-bold text-[#0E6B47] leading-none mb-3">
                {practiceLetter.harakat[selectedHarakat]}
              </p>
              <p className="text-lg font-bold text-[#172822]">
                Dibaca:{' '}
                <span className="text-[#0E6B47]">
                  “
                  {selectedHarakat === 'fathah'
                    ? practiceLetter.harakat.fathahRead
                    : selectedHarakat === 'kasrah'
                    ? practiceLetter.harakat.kasrahRead
                    : practiceLetter.harakat.dhammahRead}
                  ”
                </span>
              </p>
              <p className="text-xs text-[#4B5B54] mt-1">Huruf {practiceLetter.name}</p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'fathah', title: 'Fathah (a)', char: practiceLetter.harakat.fathah },
                  { id: 'kasrah', title: 'Kasrah (i)', char: practiceLetter.harakat.kasrah },
                  { id: 'dhammah', title: 'Dhammah (u)', char: practiceLetter.harakat.dhammah },
                ] as const
              ).map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    setSelectedHarakat(h.id);
                    handleSpeak(h.char, `h-${h.id}`);
                  }}
                  className={`p-3 rounded-2xl border text-center transition-all min-h-[72px] ${
                    selectedHarakat === h.id
                      ? 'bg-[#0E6B47] text-white border-[#0E6B47]'
                      : 'bg-white text-[#172822] border-[#0E6B47]/15 hover:bg-[#EAF4EE]/50'
                  }`}
                >
                  <p className="font-arabic text-2xl font-bold">{h.char}</p>
                  <p className="text-xs font-medium mt-1 opacity-90">{h.title}</p>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() =>
                  setPracticeIdx((p) => (p - 1 + HIJAIYAH_LETTERS.length) % HIJAIYAH_LETTERS.length)
                }
                className="min-h-[44px] px-4 py-2 rounded-full border border-[#0E6B47]/20 text-xs font-semibold text-[#172822] hover:bg-[#FAF8F2]"
              >
                Huruf Sebelumnya
              </button>
              <button
                type="button"
                onClick={() => {
                  onMarkStudied(practiceLetter.id);
                  setPracticeIdx((p) => (p + 1) % HIJAIYAH_LETTERS.length);
                }}
                className="min-h-[44px] px-5 py-2 rounded-full bg-[#0E6B47] text-white text-xs font-semibold hover:bg-[#0A5337]"
              >
                Huruf Berikutnya →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: KUIS HIJAIYAH */}
      {activeTab === 'kuis' && (
        <div className="max-w-xl mx-auto">
          {!quizFinished ? (
            <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-sm p-6 space-y-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#4B5B54]">
                <span>
                  Soal {quizIdx + 1} dari {hijaiyahQuestions.length}
                </span>
                <span className="text-[#0E6B47] tabular-nums">Skor: {quizScore}</span>
              </div>

              <div className="w-full h-2 rounded-full bg-[#E5ECE8] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0E6B47] transition-all duration-300"
                  style={{ width: `${((quizIdx + 1) / hijaiyahQuestions.length) * 100}%` }}
                />
              </div>

              <div className="space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-[#172822]">
                  {hijaiyahQuestions[quizIdx].prompt}
                </h2>
                {hijaiyahQuestions[quizIdx].arabicDisplay && (
                  <div className="bg-[#FAF8F2] rounded-2xl p-6 flex items-center justify-center gap-4 border border-[#0E6B47]/10">
                    <span className="font-arabic text-6xl font-bold text-[#172822]">
                      {hijaiyahQuestions[quizIdx].arabicDisplay}
                    </span>
                    {hijaiyahQuestions[quizIdx].audioText && (
                      <AudioButton
                        onClick={() =>
                          handleSpeak(hijaiyahQuestions[quizIdx].audioText!, 'quiz-audio')
                        }
                        isPlaying={playingKey === 'quiz-audio'}
                      />
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {hijaiyahQuestions[quizIdx].options.map((opt, idx) => {
                  const isAnswered = selectedOpt !== null;
                  const isCorrect = idx === hijaiyahQuestions[quizIdx].correctIndex;
                  const isSelected = idx === selectedOpt;

                  let styleClass =
                    'bg-white border-[#0E6B47]/15 hover:border-[#0E6B47]/40 text-[#172822]';
                  if (isAnswered) {
                    if (isCorrect) {
                      styleClass = 'bg-[#EAF4EE] border-[#0E6B47] text-[#0E6B47]';
                    } else if (isSelected) {
                      styleClass = 'bg-[#FDECEF] border-[#C93B52] text-[#9E2438]';
                    } else {
                      styleClass = 'bg-white border-slate-200 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectQuizOption(idx)}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all min-h-[60px] flex items-center justify-between gap-2 ${styleClass}`}
                    >
                      <div>
                        <p className="text-sm font-bold">{opt.label}</p>
                        {opt.subLabel && <p className="text-xs opacity-75">{opt.subLabel}</p>}
                      </div>
                      {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                      {isAnswered && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="rounded-2xl bg-[#FAF8F2] p-4 border border-[#0E6B47]/10 space-y-3">
                  <p className="text-xs sm:text-sm text-[#23362F] leading-relaxed">
                    {hijaiyahQuestions[quizIdx].explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuizQuestion}
                    className="w-full min-h-[46px] rounded-full bg-[#0E6B47] text-white text-sm font-semibold hover:bg-[#0A5337]"
                  >
                    {quizIdx + 1 >= hijaiyahQuestions.length
                      ? 'Lihat Hasil Kuis'
                      : 'Soal Berikutnya →'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-sm p-7 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#EAF4EE] text-[#0E6B47] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-xl font-bold text-[#172822]">Kuis Hijaiyah Selesai!</h2>
              <p className="text-sm text-[#4B5B54]">
                Skor kamu:{' '}
                <span className="font-bold text-[#0E6B47] tabular-nums">
                  {quizScore} / {hijaiyahQuestions.length}
                </span>{' '}
                · Tambahan <span className="font-bold text-[#D89B38]">+{earnedXp} XP</span> dicatat
                ke progres harian.
              </p>
              <button
                type="button"
                onClick={restartQuiz}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#0E6B47] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Ulangi Kuis</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
