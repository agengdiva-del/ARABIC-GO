import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { QUIZ_BANK } from '../data/curriculumData';
import { QuizCategory, QuizQuestion, QuizResultRecord } from '../types/learning';
import { playFeedbackTone, speakArabic } from '../utils/audio';
import { AudioButton } from './CommonUI';

interface QuizArenaModuleProps {
  initialCategory?: QuizCategory;
  quizHistory: QuizResultRecord[];
  onBack: () => void;
  onRecordQuiz: (category: QuizCategory, score: number, total: number) => number;
}

const QUIZ_CATEGORIES: QuizCategory[] = [
  'Campuran',
  'Hijaiyah',
  'Kosakata',
  'Tata Bahasa',
  'Mendengar',
];

export const QuizArenaModule: React.FC<QuizArenaModuleProps> = ({
  initialCategory = 'Campuran',
  quizHistory,
  onBack,
  onRecordQuiz,
}) => {
  const [selectedCat, setSelectedCat] = useState<QuizCategory>(initialCategory);
  const [sessionId, setSessionId] = useState(1);
  const [qIdx, setQIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [finished, setFinished] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [playingAudio, setPlayingAudio] = useState(false);
  const [answersLog, setAnswersLog] = useState<{ q: QuizQuestion; picked: number; right: boolean }[]>([]);

  const questions = useMemo(() => {
    const filtered =
      selectedCat === 'Campuran'
        ? QUIZ_BANK
        : QUIZ_BANK.filter((q) => q.category === selectedCat);
    return filtered.slice(0, Math.min(6, filtered.length));
  }, [selectedCat, sessionId]);

  const currentQ = questions[qIdx];

  const startCategory = (cat: QuizCategory) => {
    setSelectedCat(cat);
    setSessionId((s) => s + 1);
    setQIdx(0);
    setPickedOpt(null);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setFinished(false);
    setEarnedXp(0);
    setAnswersLog([]);
  };

  const handleSelectOption = (idx: number) => {
    if (pickedOpt !== null || !currentQ) return;
    setPickedOpt(idx);
    const isRight = idx === currentQ.correctIndex;
    playFeedbackTone(isRight ? 'correct' : 'wrong');

    if (isRight) {
      setScore((s) => s + 1);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
    } else {
      setCombo(0);
    }
    setAnswersLog((prev) => [...prev, { q: currentQ, picked: idx, right: isRight }]);
  };

  const handleNext = () => {
    if (qIdx + 1 >= questions.length) {
      const xp = onRecordQuiz(selectedCat, score, questions.length);
      setEarnedXp(xp);
      setFinished(true);
      playFeedbackTone('complete');
    } else {
      setQIdx((i) => i + 1);
      setPickedOpt(null);
    }
  };

  const handleSpeak = (text: string) => {
    setPlayingAudio(true);
    speakArabic(text, () => setPlayingAudio(false));
  };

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
          <h1 className="text-lg sm:text-xl font-bold text-[#172822]">
            {selectedCat === 'Mendengar' ? 'Latihan Mendengar' : 'Latihan & Kuis Interaktif'}
          </h1>
        </div>
        {combo >= 2 && !finished && (
          <span className="text-xs font-bold text-[#E85D2B] inline-flex items-center gap-1 tabular-nums">
            <Flame className="w-4 h-4 fill-[#E85D2B]" />
            <span>{combo}x Beruntun</span>
          </span>
        )}
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {QUIZ_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => startCategory(cat)}
            className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
              selectedCat === cat
                ? 'bg-[#0E6B47] text-white shadow-xs'
                : 'bg-white text-[#4B5B54] border border-[#0E6B47]/10 hover:text-[#172822]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8">
          {!finished && currentQ ? (
            <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-sm p-6 space-y-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#4B5B54]">
                <span>
                  {currentQ.category} · Soal {qIdx + 1} dari {questions.length}
                </span>
                <span className="text-[#0E6B47] tabular-nums">Skor: {score}</span>
              </div>

              <div className="w-full h-2 rounded-full bg-[#E5ECE8] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0E6B47] transition-all duration-300"
                  style={{ width: `${((qIdx + 1) / questions.length) * 100}%` }}
                />
              </div>

              <h2 className="text-base sm:text-lg font-bold text-[#172822] leading-snug">
                {currentQ.prompt}
              </h2>

              {(currentQ.arabicDisplay || currentQ.audioText) && (
                <div className="bg-[#FAF8F2] rounded-2xl p-5 border border-[#0E6B47]/10 flex items-center justify-center gap-4">
                  {currentQ.arabicDisplay ? (
                    <span className="font-arabic text-4xl sm:text-5xl font-bold text-[#172822]">
                      {currentQ.arabicDisplay}
                    </span>
                  ) : (
                    <span className="text-sm font-semibold text-[#0E6B47]">
                      Ketuk tombol speaker untuk mendengarkan audio
                    </span>
                  )}
                  {currentQ.audioText && (
                    <AudioButton
                      onClick={() => handleSpeak(currentQ.audioText!)}
                      isPlaying={playingAudio}
                    />
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQ.options.map((opt, idx) => {
                  const answered = pickedOpt !== null;
                  const isCorrect = idx === currentQ.correctIndex;
                  const isPicked = idx === pickedOpt;

                  let cls =
                    'bg-white border-[#0E6B47]/15 text-[#172822] hover:border-[#0E6B47]/40';
                  if (answered) {
                    if (isCorrect) cls = 'bg-[#EAF4EE] border-[#0E6B47] text-[#0E6B47]';
                    else if (isPicked) cls = 'bg-[#FDECEF] border-[#C93B52] text-[#9E2438]';
                    else cls = 'bg-white border-slate-200 text-slate-400';
                  }

                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectOption(idx)}
                      className={`p-3.5 rounded-2xl border-2 text-left min-h-[60px] flex items-center justify-between gap-2 transition-all ${cls}`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold">{opt.label}</p>
                        {opt.subLabel && <p className="text-xs opacity-80">{opt.subLabel}</p>}
                      </div>
                      {answered && isCorrect && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                      {answered && isPicked && !isCorrect && (
                        <XCircle className="w-5 h-5 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {pickedOpt !== null && (
                <div className="rounded-2xl bg-[#FAF8F2] p-4 border border-[#0E6B47]/10 space-y-3">
                  <p className="text-xs sm:text-sm text-[#172822] leading-relaxed">
                    {currentQ.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="w-full min-h-[48px] rounded-full bg-[#0E6B47] text-white text-sm font-semibold hover:bg-[#0A5337]"
                  >
                    {qIdx + 1 >= questions.length
                      ? 'Selesai & Catat Progres Harian'
                      : 'Soal Berikutnya →'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-sm p-6 sm:p-8 space-y-5">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-[#FDF4DE] text-[#D89B38] flex items-center justify-center mx-auto">
                  <Trophy className="w-9 h-9" />
                </div>
                <h2 className="text-xl font-bold text-[#172822]">Hasil Kuis {selectedCat}</h2>
                <p className="text-sm text-[#4B5B54] tabular-nums">
                  Skor Akhir: <span className="font-bold text-[#0E6B47]">{score}/{questions.length}</span> · Kombo Terbaik:{' '}
                  <span className="font-bold text-[#172822]">{bestCombo}x</span> ·{' '}
                  <span className="font-bold text-[#D89B38]">+{earnedXp} XP</span>
                </p>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {answersLog.map((entry, idx) => (
                  <div
                    key={entry.q.id}
                    className={`p-3.5 rounded-2xl border text-xs ${
                      entry.right
                        ? 'bg-[#EAF4EE]/60 border-[#0E6B47]/20'
                        : 'bg-[#FDECEF]/70 border-[#C93B52]/20'
                    }`}
                  >
                    <p className="font-bold text-[#172822]">
                      {idx + 1}. {entry.q.prompt}
                    </p>
                    <p className="text-[#4B5B54] mt-1">{entry.q.explanation}</p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => startCategory(selectedCat)}
                className="w-full min-h-[48px] rounded-full bg-[#0E6B47] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Mainkan Kuis Lagi</span>
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Recent Quiz History */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#0E6B47]/10 shadow-xs p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#172822]">Riwayat Kuis Terakhir</h3>
          {quizHistory.length === 0 ? (
            <p className="text-xs text-[#4B5B54]">Belum ada riwayat kuis.</p>
          ) : (
            <div className="divide-y divide-[#0E6B47]/8">
              {quizHistory.slice(0, 5).map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#172822]">{item.category}</p>
                    <p className="text-[#4B5B54] tabular-nums">{item.date}</p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-bold text-[#0E6B47]">
                      {item.score}/{item.total}
                    </p>
                    <p className="text-[#D89B38] font-semibold">+{item.xpEarned} XP</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
