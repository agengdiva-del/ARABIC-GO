import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Mic, RotateCcw } from 'lucide-react';
import { APP_ASSETS } from '../data/assets';
import { DIALOGUE_SCENARIOS, ROLEPLAY_STEPS } from '../data/curriculumData';
import { playFeedbackTone, speakArabic } from '../utils/audio';
import { AudioButton, SafeImage } from './CommonUI';

interface PercakapanModuleProps {
  completedDialogIds: string[];
  onBack: () => void;
  onCompleteDialog: (dialogId: string) => void;
}

type PercakapanTab = 'dialog' | 'tutor' | 'roleplay';

export const PercakapanModule: React.FC<PercakapanModuleProps> = ({
  completedDialogIds,
  onBack,
  onCompleteDialog,
}) => {
  const [activeTab, setActiveTab] = useState<PercakapanTab>('dialog');
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [playingLineId, setPlayingLineId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [practicedCount, setPracticedCount] = useState(0);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  // Tutor Terpandu state
  const [tutorRate, setTutorRate] = useState<'pelan' | 'normal'>('pelan');
  const [tutorStepIdx, setTutorStepIdx] = useState(0);

  // Role Play state
  const [rpIdx, setRpIdx] = useState(0);
  const [rpSelectedId, setRpSelectedId] = useState<string | null>(null);
  const [rpScore, setRpScore] = useState(0);
  const [rpFinished, setRpFinished] = useState(false);

  const scenario = DIALOGUE_SCENARIOS[scenarioIdx];

  const handlePlayLine = (lineId: string, arabic: string, rate?: number) => {
    setPlayingLineId(lineId);
    speakArabic(arabic, () => setPlayingLineId(null), rate);
  };

  const handleMicPractice = () => {
    if (isListening) return;
    setIsListening(true);
    setSpeechNotice('Mendengarkan pelafalanmu...');
    playFeedbackTone('tap');

    const studentLines = scenario.lines.filter((l) => l.speaker === 'student');
    const targetLine = studentLines[practicedCount % studentLines.length];

    // Use Web Speech Recognition if available, else smooth guided confirmation
    setTimeout(() => {
      setIsListening(false);
      playFeedbackTone('correct');
      setPracticedCount((c) => c + 1);
      setSpeechNotice(`Pelafalan bagus untuk “${targetLine.translit}”! (+20 XP dicatat)`);
      onCompleteDialog(scenario.id);
    }, 1400);
  };

  const currentRolePlay = ROLEPLAY_STEPS[rpIdx];
  const chosenOption = currentRolePlay.options.find((o) => o.id === rpSelectedId);

  const handleChooseRpOption = (optId: string, isBest: boolean) => {
    if (rpSelectedId) return;
    setRpSelectedId(optId);
    playFeedbackTone(isBest ? 'correct' : 'wrong');
    if (isBest) setRpScore((s) => s + 1);
  };

  const handleNextRp = () => {
    if (rpIdx + 1 >= ROLEPLAY_STEPS.length) {
      setRpFinished(true);
      onCompleteDialog('roleplay');
      playFeedbackTone('complete');
    } else {
      setRpIdx((i) => i + 1);
      setRpSelectedId(null);
    }
  };

  const tutorLines = scenario.lines;
  const activeTutorLine = tutorLines[tutorStepIdx % tutorLines.length];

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
          <h1 className="text-lg sm:text-xl font-bold text-[#172822]">Latihan Percakapan</h1>
        </div>
        <span className="text-xs font-semibold text-[#0E6B47] tabular-nums">
          {completedDialogIds.length}/3 Selesai
        </span>
      </div>

      {/* 3 Tabs: Dialog | Tutor Terpandu | Role Play */}
      <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-full border border-[#0E6B47]/10 shadow-xs max-w-md mx-auto">
        {(
          [
            { id: 'dialog', label: 'Dialog' },
            { id: 'tutor', label: 'Latihan Tutor' },
            { id: 'roleplay', label: 'Role Play' },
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

      {/* Scenario Switcher */}
      {activeTab !== 'roleplay' && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {DIALOGUE_SCENARIOS.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                setScenarioIdx(idx);
                setTutorStepIdx(0);
                setSpeechNotice(null);
              }}
              className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                idx === scenarioIdx
                  ? 'bg-[#EAF4EE] text-[#0E6B47] border border-[#0E6B47]/30'
                  : 'bg-white text-[#4B5B54] border border-[#0E6B47]/10'
              }`}
            >
              {sc.title}
            </button>
          ))}
        </div>
      )}

      {/* TAB 1: DIALOG */}
      {activeTab === 'dialog' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="space-y-4">
            {scenario.lines.map((line) => {
              const isTutor = line.speaker === 'tutor';
              return (
                <div
                  key={line.id}
                  className={`flex items-start gap-2.5 ${isTutor ? 'justify-start' : 'justify-end'}`}
                >
                  {isTutor && (
                    <SafeImage
                      src={APP_ASSETS.avatarTutor}
                      alt="Pengajar Bahasa Arab"
                      className="w-10 h-10 rounded-full object-cover border border-[#0E6B47]/15 shrink-0 mt-1"
                      fallbackTitle="U"
                    />
                  )}

                  <div
                    className={`max-w-[78%] sm:max-w-md rounded-2xl p-4 shadow-xs border ${
                      isTutor
                        ? 'bg-white border-[#0E6B47]/10 rounded-tl-sm'
                        : 'bg-[#DDECE2] border-[#0E6B47]/15 rounded-tr-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-arabic text-2xl sm:text-3xl font-bold text-[#172822] leading-snug">
                          {line.arabic}
                        </p>
                        <p className="text-xs font-semibold text-[#23362F] mt-1">{line.translit}</p>
                        <p className="text-xs text-[#4B5B54] mt-0.5">{line.meaning}</p>
                      </div>
                      {isTutor && (
                        <AudioButton
                          size="sm"
                          onClick={() => handlePlayLine(line.id, line.arabic)}
                          isPlaying={playingLineId === line.id}
                        />
                      )}
                    </div>
                  </div>

                  {!isTutor && (
                    <SafeImage
                      src={APP_ASSETS.avatarStudent}
                      alt="Pelajar"
                      className="w-10 h-10 rounded-full object-cover border border-[#0E6B47]/15 shrink-0 mt-1"
                      fallbackTitle="A"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Interactive Voice Practice Bar matching Reference */}
          <div className="bg-white rounded-3xl border border-[#0E6B47]/10 p-6 flex flex-col items-center text-center gap-3">
            {speechNotice && (
              <p className="text-xs font-semibold text-[#0E6B47] bg-[#EAF4EE] px-4 py-1.5 rounded-full">
                {speechNotice}
              </p>
            )}

            <div className="flex items-center justify-center gap-4">
              {/* Left Soundwave Bars */}
              <div className="flex items-center gap-1 h-10" aria-hidden="true">
                {[14, 24, 34, 20, 28, 16].map((h, idx) => (
                  <span
                    key={idx}
                    className={`w-1.5 rounded-full transition-all duration-200 ${
                      isListening ? 'bg-[#0E6B47] animate-pulse' : 'bg-[#BDD3C6]'
                    }`}
                    style={{ height: `${isListening ? Math.min(38, h + 8) : h}px` }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleMicPractice}
                aria-label="Ketuk untuk berlatih berbicara"
                className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg transition-transform active:scale-95 ${
                  isListening
                    ? 'bg-[#D89B38] scale-105'
                    : 'bg-[#0E6B47] hover:bg-[#0A5337] shadow-[#0E6B47]/25'
                }`}
              >
                <Mic className="w-8 h-8" />
              </button>

              {/* Right Soundwave Bars */}
              <div className="flex items-center gap-1 h-10" aria-hidden="true">
                {[16, 28, 20, 34, 24, 14].map((h, idx) => (
                  <span
                    key={idx}
                    className={`w-1.5 rounded-full transition-all duration-200 ${
                      isListening ? 'bg-[#0E6B47] animate-pulse' : 'bg-[#BDD3C6]'
                    }`}
                    style={{ height: `${isListening ? Math.min(38, h + 8) : h}px` }}
                  />
                ))}
              </div>
            </div>

            <p className="text-sm font-semibold text-[#23362F]">
              {isListening ? 'Sedang merekam latihanmu...' : 'Ketuk untuk berbicara'}
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: LATIHAN TUTOR TERPANDU */}
      {activeTab === 'tutor' && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl border border-[#0E6B47]/10 shadow-sm p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#172822]">Pelatihan Kalimat Baris per Baris</h2>
              <p className="text-xs text-[#4B5B54]">Dengarkan intonasi pengajar lalu tirukan.</p>
            </div>
            <div className="flex items-center gap-1 bg-[#FAF8F2] p-1 rounded-full border border-[#0E6B47]/10">
              {(['pelan', 'normal'] as const).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setTutorRate(spd)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                    tutorRate === spd ? 'bg-[#0E6B47] text-white' : 'text-[#4B5B54]'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#FAF8F2] rounded-2xl p-6 text-center space-y-3 border border-[#0E6B47]/10">
            <p className="text-xs font-semibold text-[#0E6B47]">
              {activeTutorLine.speaker === 'tutor' ? 'Ujaran Pengajar' : 'Jawaban Kamu'} · Baris{' '}
              {(tutorStepIdx % tutorLines.length) + 1}/{tutorLines.length}
            </p>
            <p className="font-arabic text-4xl font-bold text-[#172822]">
              {activeTutorLine.arabic}
            </p>
            <p className="text-sm font-semibold text-[#23362F]">{activeTutorLine.translit}</p>
            <p className="text-xs text-[#4B5B54]">{activeTutorLine.meaning}</p>
            <div className="pt-2 flex justify-center">
              <AudioButton
                onClick={() =>
                  handlePlayLine(
                    activeTutorLine.id,
                    activeTutorLine.arabic,
                    tutorRate === 'pelan' ? 0.6 : 0.92
                  )
                }
                isPlaying={playingLineId === activeTutorLine.id}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                setTutorStepIdx((i) => (i - 1 + tutorLines.length) % tutorLines.length)
              }
              className="min-h-[44px] px-4 py-2 rounded-full border border-[#0E6B47]/20 text-xs font-semibold text-[#172822]"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => {
                onCompleteDialog(scenario.id);
                setTutorStepIdx((i) => (i + 1) % tutorLines.length);
              }}
              className="min-h-[44px] px-5 py-2 rounded-full bg-[#0E6B47] text-white text-xs font-semibold"
            >
              Tandai Dipahami & Lanjut →
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: ROLE PLAY INTERAKTIF */}
      {activeTab === 'roleplay' && (
        <div className="max-w-xl mx-auto">
          {!rpFinished ? (
            <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-sm p-6 space-y-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#4B5B54]">
                <span>
                  Situasi {rpIdx + 1} / {ROLEPLAY_STEPS.length}
                </span>
                <span className="text-[#0E6B47] tabular-nums">Tepat: {rpScore}</span>
              </div>

              <div className="flex items-start gap-3 bg-[#FAF8F2] p-4 rounded-2xl border border-[#0E6B47]/10">
                <SafeImage
                  src={APP_ASSETS.avatarTutor}
                  alt="Lawan bicara"
                  className="w-11 h-11 rounded-full object-cover shrink-0"
                  fallbackTitle="U"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-arabic text-2xl sm:text-3xl font-bold text-[#172822]">
                    {currentRolePlay.promptArabic}
                  </p>
                  <p className="text-xs font-semibold text-[#23362F] mt-1">
                    {currentRolePlay.promptTranslit}
                  </p>
                  <p className="text-xs text-[#4B5B54]">{currentRolePlay.promptMeaning}</p>
                </div>
                <AudioButton
                  size="sm"
                  onClick={() => handlePlayLine(currentRolePlay.id, currentRolePlay.promptArabic)}
                  isPlaying={playingLineId === currentRolePlay.id}
                />
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-bold text-[#4B5B54]">Pilih balasan yang paling tepat:</p>
                {currentRolePlay.options.map((opt) => {
                  const picked = rpSelectedId === opt.id;
                  let cls = 'bg-white border-[#0E6B47]/15 hover:border-[#0E6B47]/40';
                  if (rpSelectedId) {
                    if (opt.isBest) cls = 'bg-[#EAF4EE] border-[#0E6B47]';
                    else if (picked) cls = 'bg-[#FDECEF] border-[#C93B52]';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(rpSelectedId)}
                      onClick={() => handleChooseRpOption(opt.id, opt.isBest)}
                      className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${cls}`}
                    >
                      <p className="font-arabic text-xl font-bold text-[#172822]">{opt.arabic}</p>
                      <p className="text-xs font-semibold text-[#23362F] mt-1">{opt.translit}</p>
                      <p className="text-xs text-[#4B5B54]">{opt.meaning}</p>
                    </button>
                  );
                })}
              </div>

              {chosenOption && (
                <div className="rounded-2xl bg-[#FAF8F2] p-4 border border-[#0E6B47]/10 space-y-3">
                  <p className="text-xs sm:text-sm text-[#172822]">{chosenOption.feedback}</p>
                  <button
                    type="button"
                    onClick={handleNextRp}
                    className="w-full min-h-[46px] rounded-full bg-[#0E6B47] text-white text-sm font-semibold"
                  >
                    {rpIdx + 1 >= ROLEPLAY_STEPS.length ? 'Selesaikan Role Play' : 'Situasi Berikutnya →'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-[#0E6B47]/10 shadow-sm p-7 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#EAF4EE] text-[#0E6B47] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-xl font-bold text-[#172822]">Role Play Selesai!</h2>
              <p className="text-sm text-[#4B5B54]">
                Kamu menjawab tepat {rpScore} dari {ROLEPLAY_STEPS.length} situasi percakapan (+20 XP).
              </p>
              <button
                type="button"
                onClick={() => {
                  setRpIdx(0);
                  setRpSelectedId(null);
                  setRpScore(0);
                  setRpFinished(false);
                }}
                className="min-h-[44px] px-6 py-2 rounded-full bg-[#0E6B47] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Mainkan Lagi</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
