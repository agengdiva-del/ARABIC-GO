import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { VOCAB_ITEMS } from '../data/curriculumData';
import { QuizCategory, VocabCategory, VocabItem } from '../types/learning';
import { playFeedbackTone, speakArabic } from '../utils/audio';
import { AudioButton, VocabSceneVisual } from './CommonUI';

interface KosakataModuleProps {
  favoriteIds: string[];
  masteredIds: string[];
  onBack: () => void;
  onToggleFavorite: (id: string) => void;
  onMarkMastered: (id: string) => void;
  onRecordQuiz: (category: QuizCategory, score: number, total: number) => number;
}

const CATEGORIES: VocabCategory[] = ['Sehari-hari', 'Keluarga', 'Sekolah', 'Makanan'];

export const KosakataModule: React.FC<KosakataModuleProps> = ({
  favoriteIds,
  masteredIds,
  onBack,
  onToggleFavorite,
  onMarkMastered,
  onRecordQuiz,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<VocabCategory>('Sehari-hari');
  const [cardIndex, setCardIndex] = useState(0);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [mode, setMode] = useState<'flashcard' | 'quiz'>('flashcard');

  // Inline category quiz state
  const [quizPos, setQuizPos] = useState(0);
  const [chosenOpt, setChosenOpt] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);

  const items = useMemo(
    () => VOCAB_ITEMS.filter((v) => v.category === selectedCategory),
    [selectedCategory]
  );
  const activeItem: VocabItem = items[cardIndex] ?? items[0];
  const isFavorited = favoriteIds.includes(activeItem.id);

  // Build 5-question mini quiz from current category with varied distractors
  const categoryQuiz = useMemo(() => {
    const pool = items.slice(0, Math.min(5, items.length));
    return pool.map((target, qIdx) => {
      const others = VOCAB_ITEMS.filter((v) => v.id !== target.id);
      const startOffset = (qIdx * 5 + target.id.charCodeAt(target.id.length - 1)) % others.length;
      const distractors = [
        others[startOffset % others.length],
        others[(startOffset + 3) % others.length],
        others[(startOffset + 7) % others.length],
      ];
      const options = [target, ...distractors].sort((a, b) => a.meaning.localeCompare(b.meaning));
      const correctIdx = options.findIndex((o) => o.id === target.id);
      return {
        target,
        options,
        correctIdx,
      };
    });
  }, [items]);

  const handleCategoryChange = (cat: VocabCategory) => {
    setSelectedCategory(cat);
    setCardIndex(0);
    setMode('flashcard');
    setQuizPos(0);
    setChosenOpt(null);
    setQuizScore(0);
    setQuizDone(false);
  };

  const handleSpeak = (text: string, key: string) => {
    setPlayingKey(key);
    speakArabic(text, () => setPlayingKey(null));
    onMarkMastered(activeItem.id);
  };

  const handlePrev = () => {
    playFeedbackTone('tap');
    setCardIndex((i) => (i - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    onMarkMastered(activeItem.id);
    playFeedbackTone('tap');
    setCardIndex((i) => (i + 1) % items.length);
  };

  const handleQuizAnswer = (idx: number) => {
    if (chosenOpt !== null) return;
    setChosenOpt(idx);
    const isCorrect = idx === categoryQuiz[quizPos].correctIdx;
    playFeedbackTone(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) setQuizScore((s) => s + 1);
  };

  const handleNextQuiz = () => {
    if (quizPos + 1 >= categoryQuiz.length) {
      const xp = onRecordQuiz('Kosakata', quizScore, categoryQuiz.length);
      setEarnedXp(xp);
      setQuizDone(true);
      playFeedbackTone('complete');
    } else {
      setQuizPos((p) => p + 1);
      setChosenOpt(null);
    }
  };

  const resetCategoryQuiz = () => {
    setQuizPos(0);
    setChosenOpt(null);
    setQuizScore(0);
    setQuizDone(false);
    setEarnedXp(0);
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Top Bar */}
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
          <h1 className="text-lg sm:text-xl font-bold text-[#172822]">Kosakata</h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setMode((m) => (m === 'flashcard' ? 'quiz' : 'flashcard'));
            resetCategoryQuiz();
          }}
          className="min-h-[40px] px-4 py-1.5 rounded-full bg-white border border-[#0E6B47]/20 text-xs font-semibold text-[#0E6B47] hover:bg-[#EAF4EE] transition-colors whitespace-nowrap"
        >
          {mode === 'flashcard' ? 'Uji Kosakata' : 'Kembali ke Kartu'}
        </button>
      </div>

      {/* Category Pills (exact 4 categories from reference) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
              selectedCategory === cat
                ? 'bg-[#0E6B47] text-white shadow-xs'
                : 'bg-white text-[#4B5B54] border border-[#0E6B47]/10 hover:text-[#172822]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {mode === 'flashcard' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Primary Flashcard + Sentence Column */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Kosakata sebelumnya"
                className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#0E6B47] hover:bg-white transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <div className="flex-1 bg-white rounded-3xl border border-[#0E6B47]/10 shadow-sm p-5 sm:p-6 relative text-center">
                <div className="absolute top-4 right-4 z-10">
                  <AudioButton
                    onClick={() => handleSpeak(activeItem.arabic, `vocab-${activeItem.id}`)}
                    isPlaying={playingKey === `vocab-${activeItem.id}`}
                    label={`Dengarkan kata ${activeItem.translit}`}
                  />
                </div>

                <div className="max-w-[260px] mx-auto mb-4">
                  <VocabSceneVisual item={activeItem} />
                </div>

                <p className="font-arabic text-5xl sm:text-6xl font-bold text-[#172822] leading-tight">
                  {activeItem.arabic}
                </p>
                <p className="text-sm font-medium text-[#4B5B54] mt-1">{activeItem.translit}</p>
                <p className="text-lg font-bold text-[#172822] mt-0.5">{activeItem.meaning}</p>
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Kosakata berikutnya"
                className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#0E6B47] hover:bg-white transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* 1 / 10 Counter */}
            <div className="flex justify-center">
              <span className="text-xs font-bold text-[#4B5B54] bg-white px-4 py-1.5 rounded-full border border-[#0E6B47]/10 tabular-nums">
                {cardIndex + 1} / {items.length}
              </span>
            </div>

            {/* Contoh Kalimat Card */}
            <div className="bg-white rounded-2xl border border-[#0E6B47]/10 shadow-xs p-4 sm:p-5 space-y-2">
              <p className="text-xs font-bold text-[#4B5B54]">Contoh Kalimat</p>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-arabic text-2xl sm:text-3xl font-bold text-[#172822]">
                    {activeItem.exampleSentence.arabic}
                  </p>
                  <p className="text-xs font-medium text-[#4B5B54] mt-1">
                    {activeItem.exampleSentence.translit}
                  </p>
                  <p className="text-sm font-medium text-[#172822] mt-0.5">
                    {activeItem.exampleSentence.meaning}
                  </p>
                </div>
                <AudioButton
                  onClick={() =>
                    handleSpeak(activeItem.exampleSentence.arabic, `sent-${activeItem.id}`)
                  }
                  isPlaying={playingKey === `sent-${activeItem.id}`}
                  label="Dengarkan contoh kalimat"
                />
              </div>
            </div>

            {/* Tambah ke Favorit CTA */}
            <button
              type="button"
              onClick={() => {
                onToggleFavorite(activeItem.id);
                playFeedbackTone('tap');
              }}
              className={`w-full min-h-[50px] px-6 py-3 rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
                isFavorited
                  ? 'bg-[#D89B38] text-white hover:bg-[#C28728]'
                  : 'bg-[#0E6B47] text-white hover:bg-[#0A5337]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isFavorited ? 'fill-white' : ''}`} />
              <span>{isFavorited ? 'Tersimpan di Favorit' : 'Tambah ke Favorit'}</span>
            </button>
          </div>

          {/* Right Column: Category Word List */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#0E6B47]/10 shadow-xs p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#172822]">Daftar Kata {selectedCategory}</h2>
              <span className="text-xs text-[#0E6B47] font-semibold tabular-nums">
                {items.filter((i) => masteredIds.includes(i.id)).length}/{items.length} dipelajari
              </span>
            </div>
            <div className="divide-y divide-[#0E6B47]/8">
              {items.map((item, idx) => {
                const isSelected = idx === cardIndex;
                const fav = favoriteIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCardIndex(idx)}
                    className={`w-full py-3 px-3 rounded-xl flex items-center justify-between gap-3 text-left transition-colors ${
                      isSelected ? 'bg-[#EAF4EE]' : 'hover:bg-[#FAF8F2]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#172822] flex items-center gap-2">
                        <span>{item.meaning}</span>
                        {fav && <Bookmark className="w-3.5 h-3.5 fill-[#D89B38] text-[#D89B38]" />}
                      </p>
                      <p className="text-xs text-[#4B5B54]">{item.translit}</p>
                    </div>
                    <span className="font-arabic text-2xl font-bold text-[#0E6B47] shrink-0">
                      {item.arabic}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Category Mini Quiz */
        <div className="max-w-xl mx-auto">
          {!quizDone ? (
            <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-sm p-6 space-y-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#4B5B54]">
                <span>
                  Uji Kosakata {selectedCategory} · {quizPos + 1}/{categoryQuiz.length}
                </span>
                <span className="text-[#0E6B47] tabular-nums">Benar: {quizScore}</span>
              </div>

              <div className="bg-[#FAF8F2] rounded-2xl p-6 text-center border border-[#0E6B47]/10 space-y-3">
                <p className="text-xs font-semibold text-[#4B5B54]">Apa arti kata berikut?</p>
                <div className="flex items-center justify-center gap-3">
                  <span className="font-arabic text-5xl font-bold text-[#172822]">
                    {categoryQuiz[quizPos].target.arabic}
                  </span>
                  <AudioButton
                    onClick={() =>
                      handleSpeak(categoryQuiz[quizPos].target.arabic, `q-${quizPos}`)
                    }
                    isPlaying={playingKey === `q-${quizPos}`}
                  />
                </div>
                <p className="text-xs text-[#4B5B54]">{categoryQuiz[quizPos].target.translit}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {categoryQuiz[quizPos].options.map((opt, idx) => {
                  const answered = chosenOpt !== null;
                  const isCorrect = idx === categoryQuiz[quizPos].correctIdx;
                  const isPicked = idx === chosenOpt;

                  let cls = 'bg-white border-[#0E6B47]/15 text-[#172822] hover:border-[#0E6B47]/40';
                  if (answered) {
                    if (isCorrect) cls = 'bg-[#EAF4EE] border-[#0E6B47] text-[#0E6B47]';
                    else if (isPicked) cls = 'bg-[#FDECEF] border-[#C93B52] text-[#9E2438]';
                    else cls = 'bg-white border-slate-200 text-slate-400';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={answered}
                      onClick={() => handleQuizAnswer(idx)}
                      className={`p-3.5 rounded-2xl border-2 text-left min-h-[56px] flex items-center justify-between gap-2 transition-all ${cls}`}
                    >
                      <span className="text-sm font-bold capitalize">{opt.meaning}</span>
                      {answered && isCorrect && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                      {answered && isPicked && !isCorrect && (
                        <XCircle className="w-5 h-5 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {chosenOpt !== null && (
                <button
                  type="button"
                  onClick={handleNextQuiz}
                  className="w-full min-h-[46px] rounded-full bg-[#0E6B47] text-white text-sm font-semibold hover:bg-[#0A5337]"
                >
                  {quizPos + 1 >= categoryQuiz.length ? 'Selesai & Simpan Progres' : 'Berikutnya →'}
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-sm p-7 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#EAF4EE] text-[#0E6B47] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-xl font-bold text-[#172822]">Latihan Kosakata Tuntas!</h2>
              <p className="text-sm text-[#4B5B54]">
                Skor: <span className="font-bold text-[#0E6B47]">{quizScore}/{categoryQuiz.length}</span> ·{' '}
                <span className="font-bold text-[#D89B38]">+{earnedXp} XP</span> ditambahkan ke catatan harianmu.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={resetCategoryQuiz}
                  className="min-h-[44px] px-5 py-2 rounded-full bg-[#0E6B47] text-white text-sm font-semibold inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Latihan Lagi</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
