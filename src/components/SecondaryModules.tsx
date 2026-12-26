import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import {
  CULTURAL_INSIGHTS,
  GRAMMAR_TOPICS,
  ISLAMIC_MATERIALS,
  READING_PASSAGES,
} from '../data/curriculumData';
import { APP_ASSETS } from '../data/assets';
import { HIJAIYAH_LETTERS } from '../data/hijaiyahData';
import { LearningProgressState, ModuleView } from '../types/learning';
import { playFeedbackTone, speakArabic } from '../utils/audio';
import { AudioButton, SafeImage } from './CommonUI';
import { PWAInstallButton } from './PWAHelpers';

/* ---------------- TATA BAHASA ---------------- */
export const TataBahasaModule: React.FC<{
  completedIds: string[];
  onBack: () => void;
  onComplete: (id: string) => void;
}> = ({ completedIds, onBack, onComplete }) => {
  const [topicIdx, setTopicIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const topic = GRAMMAR_TOPICS[topicIdx];

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="w-11 h-11 rounded-full bg-white border border-[#0E6B47]/10 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-[#172822]">Tata Bahasa (Nahwu)</h1>
        </div>
        <span className="text-xs font-semibold text-[#0E6B47] tabular-nums">
          {completedIds.length}/{GRAMMAR_TOPICS.length} Selesai
        </span>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {GRAMMAR_TOPICS.map((t, idx) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTopicIdx(idx);
              setPickedOpt(null);
            }}
            className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${
              idx === topicIdx
                ? 'bg-[#0E6B47] text-white'
                : 'bg-white text-[#4B5B54] border border-[#0E6B47]/10'
            }`}
          >
            {t.title}
          </button>
        ))}
      </div>

      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#0E6B47]/10 shadow-xs p-5 sm:p-6 space-y-5">
        <div className="space-y-1.5">
          <p className="font-arabic text-2xl font-bold text-[#0E6B47]">{topic.arabicTerm}</p>
          <h2 className="text-lg font-bold text-[#172822]">{topic.title}</h2>
          <p className="text-sm text-[#4B5B54] leading-relaxed">{topic.summary}</p>
        </div>

        <div className="space-y-2.5">
          {topic.points.map((pt) => (
            <div
              key={pt.label}
              className="rounded-2xl bg-[#FAF8F2] p-4 border border-[#0E6B47]/8 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs font-bold text-[#0E6B47]">{pt.label}</p>
                <p className="text-xs text-[#4B5B54] mt-0.5">{pt.meaning}</p>
                <p className="text-xs font-medium text-[#23362F] mt-1">{pt.translit}</p>
              </div>
              <span className="font-arabic text-2xl font-bold text-[#172822] shrink-0">
                {pt.arabic}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[#0E6B47]/10 space-y-3">
          <p className="text-sm font-bold text-[#172822]">Cek Pemahaman: {topic.quizQuestion.prompt}</p>
          <div className="space-y-2">
            {topic.quizQuestion.options.map((opt, idx) => {
              const answered = pickedOpt !== null;
              const isRight = idx === topic.quizQuestion.correctIndex;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    setPickedOpt(idx);
                    playFeedbackTone(isRight ? 'correct' : 'wrong');
                    if (isRight) onComplete(topic.id);
                  }}
                  className={`w-full p-3.5 rounded-2xl border-2 text-left text-sm font-semibold transition-all ${
                    answered
                      ? isRight
                        ? 'bg-[#EAF4EE] border-[#0E6B47] text-[#0E6B47]'
                        : idx === pickedOpt
                        ? 'bg-[#FDECEF] border-[#C93B52] text-[#9E2438]'
                        : 'bg-white border-slate-200 text-slate-400'
                      : 'bg-white border-[#0E6B47]/15 hover:border-[#0E6B47]/40'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {pickedOpt !== null && (
            <p className="text-xs text-[#4B5B54] bg-[#FAF8F2] p-3 rounded-xl">
              {topic.quizQuestion.explanation}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- MEMBACA ---------------- */
export const MembacaModule: React.FC<{
  completedIds: string[];
  onBack: () => void;
  onComplete: (id: string) => void;
}> = ({ completedIds, onBack, onComplete }) => {
  const [idx, setIdx] = useState(0);
  const [showHarakat, setShowHarakat] = useState(true);
  const [showTranslation, setShowTranslation] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const passage = READING_PASSAGES[idx];

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="w-11 h-11 rounded-full bg-white border border-[#0E6B47]/10 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-[#172822]">Membaca (Qira’ah)</h1>
        </div>
        <span className="text-xs font-semibold text-[#0E6B47] tabular-nums">
          {completedIds.length}/{READING_PASSAGES.length} Selesai
        </span>
      </div>

      <div className="flex gap-2">
        {READING_PASSAGES.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setIdx(i);
              setPicked(null);
            }}
            className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold ${
              i === idx ? 'bg-[#0E6B47] text-white' : 'bg-white text-[#4B5B54] border border-[#0E6B47]/10'
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#0E6B47]/10 shadow-xs p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#0E6B47]">{passage.category}</p>
            <h2 className="text-lg font-bold text-[#172822]">{passage.title}</h2>
          </div>
          <AudioButton
            onClick={() => {
              setPlaying(true);
              speakArabic(passage.arabicWithHarakat, () => setPlaying(false));
            }}
            isPlaying={playing}
          />
        </div>

        <div className="bg-[#FAF8F2] rounded-2xl p-5 border border-[#0E6B47]/10 space-y-3">
          <p className="font-arabic text-2xl sm:text-3xl leading-loose text-[#172822]">
            {showHarakat ? passage.arabicWithHarakat : passage.arabicPlain}
          </p>
          <p className="text-xs font-medium text-[#4B5B54]">{passage.translit}</p>
          {showTranslation && (
            <p className="text-sm text-[#172822] pt-2 border-t border-[#0E6B47]/10">
              {passage.translation}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowHarakat((v) => !v)}
            className="min-h-[40px] px-4 py-1.5 rounded-full bg-white border border-[#0E6B47]/20 text-xs font-semibold text-[#172822] inline-flex items-center gap-1.5"
          >
            {showHarakat ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showHarakat ? 'Sembunyikan Harakat' : 'Tampilkan Harakat'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowTranslation((v) => !v)}
            className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#EAF4EE] text-xs font-semibold text-[#0E6B47]"
          >
            {showTranslation ? 'Tutup Terjemahan' : 'Lihat Terjemahan'}
          </button>
        </div>

        <div className="pt-3 border-t border-[#0E6B47]/10 space-y-2.5">
          <p className="text-sm font-bold text-[#172822]">{passage.question.prompt}</p>
          {passage.question.options.map((opt, optIdx) => {
            const answered = picked !== null;
            const isRight = optIdx === passage.question.correctIndex;
            return (
              <button
                key={opt}
                type="button"
                disabled={answered}
                onClick={() => {
                  setPicked(optIdx);
                  playFeedbackTone(isRight ? 'correct' : 'wrong');
                  if (isRight) onComplete(passage.id);
                }}
                className={`w-full p-3.5 rounded-2xl border-2 text-left text-sm font-semibold ${
                  answered
                    ? isRight
                      ? 'bg-[#EAF4EE] border-[#0E6B47] text-[#0E6B47]'
                      : optIdx === picked
                      ? 'bg-[#FDECEF] border-[#C93B52] text-[#9E2438]'
                      : 'bg-white border-slate-200 text-slate-400'
                    : 'bg-white border-[#0E6B47]/15 hover:border-[#0E6B47]/40'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------------- MENULIS (CANVAS TRACING) ---------------- */
export const MenulisModule: React.FC<{
  practicedIds: number[];
  onBack: () => void;
  onMarkPracticed: (id: number) => void;
}> = ({ practicedIds, onBack, onMarkPracticed }) => {
  const [letterIdx, setLetterIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const letter = HIJAIYAH_LETTERS[letterIdx];

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.strokeStyle = '#0E6B47';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setSavedNotice(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setSavedNotice(false);
  };

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="w-11 h-11 rounded-full bg-white border border-[#0E6B47]/10 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-[#172822]">Menulis Huruf Arab</h1>
        </div>
        <span className="text-xs font-semibold text-[#0E6B47] tabular-nums">
          {practicedIds.length} Huruf Dilatih
        </span>
      </div>

      <div className="max-w-xl mx-auto bg-white rounded-3xl border border-[#0E6B47]/10 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#172822]">
              Ikuti Garis Huruf {letter.name} ({letter.letter})
            </h2>
            <p className="text-xs text-[#4B5B54]">Goreskan jari atau kursor di papan tulis.</p>
          </div>
          <AudioButton onClick={() => speakArabic(letter.letter)} />
        </div>

        <div className="relative rounded-2xl bg-[#FAF8F2] border-2 border-dashed border-[#0E6B47]/25 overflow-hidden touch-none">
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
          >
            <span className="font-arabic text-[150px] text-[#0E6B47]/15 leading-none">
              {letter.letter}
            </span>
          </div>
          <canvas
            ref={canvasRef}
            width={420}
            height={260}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="w-full h-[240px] relative z-10 cursor-crosshair"
          />
        </div>

        {savedNotice && (
          <p className="text-xs font-semibold text-[#0E6B47] text-center">
            Latihan menulis {letter.name} berhasil dicatat! (+10 XP)
          </p>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={clearCanvas}
            className="min-h-[44px] px-4 py-2 rounded-full border border-[#0E6B47]/20 text-xs font-semibold text-[#172822] inline-flex items-center gap-1.5"
          >
            <Eraser className="w-4 h-4" />
            <span>Hapus</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onMarkPracticed(letter.id);
              playFeedbackTone('correct');
              setSavedNotice(true);
            }}
            className="min-h-[44px] px-5 py-2 rounded-full bg-[#0E6B47] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Simpan Latihan</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-[#0E6B47]/10" dir="rtl">
          {HIJAIYAH_LETTERS.map((h, i) => {
            const done = practicedIds.includes(h.id);
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => {
                  setLetterIdx(i);
                  clearCanvas();
                }}
                title={`${h.name}${done ? ' (sudah dilatih)' : ''}`}
                className={`w-10 h-10 rounded-xl font-arabic text-xl font-bold shrink-0 border transition-colors ${
                  i === letterIdx
                    ? 'bg-[#0E6B47] text-white border-[#0E6B47]'
                    : done
                    ? 'bg-[#EAF4EE] text-[#0E6B47] border-[#0E6B47]/25'
                    : 'bg-[#FAF8F2] text-[#172822] border-transparent'
                }`}
              >
                {h.letter}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------------- KULTUR ARAB ---------------- */
export const KulturModule: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="w-11 h-11 rounded-full bg-white border border-[#0E6B47]/10 flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg sm:text-xl font-bold text-[#172822]">Kultur Arab & Adab</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CULTURAL_INSIGHTS.map((c) => (
          <div
            key={c.id}
            className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-xs p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <p className="font-arabic text-xl font-bold text-[#0E6B47]">{c.arabicTitle}</p>
              <h2 className="text-base font-bold text-[#172822]">{c.title}</h2>
              <p className="text-xs font-semibold text-[#23362F]">{c.summary}</p>
              <p className="text-xs text-[#4B5B54] leading-relaxed">{c.details}</p>
            </div>
            <div className="rounded-2xl bg-[#FAF8F2] p-3.5 border border-[#0E6B47]/8 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-arabic text-lg font-bold text-[#172822]">{c.keyPhrase.arabic}</p>
                <p className="text-[11px] font-semibold text-[#0E6B47]">{c.keyPhrase.translit}</p>
                <p className="text-[11px] text-[#4B5B54]">{c.keyPhrase.meaning}</p>
              </div>
              <AudioButton size="sm" onClick={() => speakArabic(c.keyPhrase.arabic)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- MATERI ISLAMI ---------------- */
export const MateriIslamiModule: React.FC<{
  bookmarkedIds: string[];
  onBack: () => void;
  onToggleBookmark: (id: string) => void;
}> = ({ bookmarkedIds, onBack, onToggleBookmark }) => {
  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="w-11 h-11 rounded-full bg-white border border-[#0E6B47]/10 flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#172822]">Materi Islami</h1>
          <p className="text-xs text-[#4B5B54]">Ayat, hadis, dan doa harian pilihan</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ISLAMIC_MATERIALS.map((item) => {
          const saved = bookmarkedIds.includes(item.id);
          return (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-xs p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0E6B47]">
                  {item.type} · {item.source}
                </span>
                <div className="flex items-center gap-1.5">
                  <AudioButton size="sm" onClick={() => speakArabic(item.arabic)} />
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(item.id)}
                    aria-label="Simpan materi"
                    className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                      saved
                        ? 'bg-[#FDF4DE] border-[#D89B38] text-[#D89B38]'
                        : 'bg-white border-[#0E6B47]/15 text-[#4B5B54]'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>
              <h2 className="text-base font-bold text-[#172822]">{item.title}</h2>
              <div className="rounded-2xl bg-[#FAF8F2] p-4 border border-[#0E6B47]/8">
                <p className="font-arabic text-2xl font-bold text-[#172822] leading-loose">
                  {item.arabic}
                </p>
              </div>
              <p className="text-xs font-semibold text-[#0E6B47]">{item.translit}</p>
              <p className="text-xs sm:text-sm text-[#4B5B54] leading-relaxed">
                “{item.translation}”
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- KURSUS DIRECTORY ---------------- */
export const KursusDirectoryView: React.FC<{
  progress: LearningProgressState;
  onSelectModule: (m: ModuleView) => void;
}> = ({ progress, onSelectModule }) => {
  const courses: { id: ModuleView; title: string; subtitle: string; stat: string }[] = [
    {
      id: 'hijaiyah',
      title: 'Huruf Hijaiyah & Harakat',
      subtitle: 'Kenali 28 huruf, makhraj, dan contoh kata.',
      stat: `${progress.studiedHijaiyahIds.length}/28 huruf`,
    },
    {
      id: 'kosakata',
      title: 'Kosakata Tematik',
      subtitle: 'Sehari-hari, Keluarga, Sekolah, dan Makanan.',
      stat: `${progress.masteredVocabIds.length} kata dipelajari`,
    },
    {
      id: 'percakapan',
      title: 'Latihan Percakapan',
      subtitle: 'Dialog interaktif, tutor terpandu, dan role play.',
      stat: `${progress.completedDialogIds.length}/3 skenario`,
    },
    {
      id: 'tatabahasa',
      title: 'Tata Bahasa (Nahwu Dasar)',
      subtitle: 'Isim, Fi’il, Dhamir, dan Mudzakkar/Muannats.',
      stat: `${progress.completedGrammarIds.length}/3 topik`,
    },
    {
      id: 'membaca',
      title: 'Membaca (Qira’ah)',
      subtitle: 'Teks pendek berharakat dan tanpa harakat.',
      stat: `${progress.completedReadingIds.length}/2 bacaan`,
    },
    {
      id: 'menulis',
      title: 'Menulis Kaligrafi Dasar',
      subtitle: 'Papan tulis interaktif menebalkan huruf Arab.',
      stat: `${progress.practicedWritingIds.length} huruf dilatih`,
    },
    {
      id: 'mendengar',
      title: 'Mendengar (Istima’)',
      subtitle: 'Latih kepekaan telinga terhadap pelafalan Arab.',
      stat: 'Audio Interaktif',
    },
    {
      id: 'kuis',
      title: 'Arena Kuis Interaktif',
      subtitle: 'Uji pemahaman campuran dan kumpulkan XP.',
      stat: `${progress.quizHistory.length} sesi selesai`,
    },
    {
      id: 'kultur',
      title: 'Kultur Arab & Adab',
      subtitle: 'Wawasan budaya salam, kaligrafi, dan kalender.',
      stat: '3 artikel budaya',
    },
    {
      id: 'islami',
      title: 'Materi Islami',
      subtitle: 'Kumpulan ayat, hadis, dan doa harian.',
      stat: `${progress.bookmarkedIslamicIds.length} tersimpan`,
    },
  ];

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-xl font-bold text-[#172822]">Semua Kursus ArabicGo</h1>
        <p className="text-xs sm:text-sm text-[#4B5B54]">
          Pilih modul belajar sesuai tingkat dan target harianmu.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {courses.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelectModule(c.id)}
            className="bg-white rounded-2xl p-4 border border-[#0E6B47]/10 shadow-xs hover:border-[#0E6B47]/35 text-left transition-all flex flex-col justify-between gap-3"
          >
            <div>
              <p className="text-xs font-semibold text-[#0E6B47]">{c.stat}</p>
              <h2 className="text-base font-bold text-[#172822] mt-1">{c.title}</h2>
              <p className="text-xs text-[#4B5B54] mt-1 leading-relaxed">{c.subtitle}</p>
            </div>
            <span className="text-xs font-bold text-[#0E6B47]">Buka Modul →</span>
          </button>
        ))}
      </div>
    </div>
  );
};

/* ---------------- PROFIL ---------------- */
export const ProfilView: React.FC<{
  progress: LearningProgressState;
  levelName: string;
  onUpdateProfile: (updates: { userName?: string; userGoal?: string; dailyMinuteTarget?: number }) => void;
  onShowOnboarding: () => void;
  onResetProgress: () => void;
}> = ({ progress, levelName, onUpdateProfile, onShowOnboarding, onResetProgress }) => {
  const [nameInput, setNameInput] = useState(progress.userName);
  const [saved, setSaved] = useState(false);

  return (
    <div className="max-w-xl mx-auto space-y-5 pb-6">
      <h1 className="text-xl font-bold text-[#172822]">Profil Pelajar</h1>

      <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-xs p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-base font-bold text-[#172822]">{progress.userName}</p>
            <p className="text-xs text-[#4B5B54]">
              Level {levelName} · {progress.totalXp} XP · {progress.streakDays} Hari Beruntun
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateProfile({ userName: nameInput.trim() || 'Ahmad' });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
          }}
          className="space-y-3 pt-3 border-t border-[#0E6B47]/10"
        >
          <div>
            <label className="block text-xs font-semibold text-[#4B5B54] mb-1">
              Nama Panggilan
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#0E6B47]/20 text-sm"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-full bg-[#0E6B47] text-white text-xs font-semibold"
          >
            {saved ? 'Nama Tersimpan' : 'Simpan Nama'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-xs p-5 space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-sm ring-1 ring-[#0E6B47]/15 shrink-0">
            <SafeImage
              src={APP_ASSETS.appLogo}
              alt="Logo ArabicGo"
              className="w-full h-full object-cover"
              fallbackTitle="ArabicGo"
            />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#172822]">ArabicGo Android / Web</h2>
            <p className="text-xs text-[#4B5B54]">Versi 1.0.0 · Belajar Bahasa Arab Interaktif</p>
          </div>
        </div>

        <PWAInstallButton />

        <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#0E6B47]/10">
          <button
            type="button"
            onClick={onShowOnboarding}
            className="min-h-[44px] px-4 py-2 rounded-full bg-[#EAF4EE] text-[#0E6B47] text-xs font-semibold"
          >
            Lihat Layar Sambutan ArabicGo
          </button>
          <button
            type="button"
            onClick={onResetProgress}
            className="min-h-[44px] px-4 py-2 rounded-full border border-[#C93B52]/30 text-[#9E2438] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Atur Ulang Progres</span>
          </button>
        </div>
      </div>
    </div>
  );
};
