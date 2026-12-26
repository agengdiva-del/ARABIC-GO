import React, { useEffect, useState } from 'react';
import {
  BarChart2,
  BookOpen,
  Flame,
  Home,
  MessageCircle,
  Trophy,
  User,
} from 'lucide-react';
import { HijaiyahModule } from './components/HijaiyahModule';
import { HomeDashboard } from './components/HomeDashboard';
import { KosakataModule } from './components/KosakataModule';
import { OnboardingView } from './components/OnboardingView';
import { PercakapanModule } from './components/PercakapanModule';
import { ProgresBelajarView } from './components/ProgresBelajarView';
import { QuizArenaModule } from './components/QuizArenaModule';
import {
  KulturModule,
  KursusDirectoryView,
  MateriIslamiModule,
  MembacaModule,
  MenulisModule,
  ProfilView,
  TataBahasaModule,
} from './components/SecondaryModules';
import { SafeImage } from './components/CommonUI';
import { OfflineIndicator, PWAInstallButton } from './components/PWAHelpers';
import { APP_ASSETS } from './data/assets';
import { useLearningProgress } from './hooks/useLearningProgress';
import { AppTab, ModuleView } from './types/learning';

export default function App() {
  const {
    progress,
    todayActivity,
    metrics,
    logActivity,
    completeOnboarding,
    reopenOnboarding,
    markHijaiyahStudied,
    markWritingPracticed,
    markVocabMastered,
    toggleFavoriteVocab,
    markDialogCompleted,
    markGrammarCompleted,
    markReadingCompleted,
    toggleIslamicBookmark,
    recordQuizResult,
    updateProfileTarget,
    resetProgress,
  } = useLearningProgress();

  const [activeTab, setActiveTab] = useState<AppTab>('beranda');
  const [activeModule, setActiveModule] = useState<ModuleView>('overview');

  // Support Android hardware back button / browser back inside modules
  useEffect(() => {
    const handlePopState = () => {
      setActiveModule('overview');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (!progress.hasCompletedOnboarding) {
    return <OnboardingView onStart={completeOnboarding} />;
  }

  const navigateTab = (tab: AppTab) => {
    setActiveTab(tab);
    setActiveModule('overview');
  };

  const openModule = (mod: ModuleView) => {
    if (mod !== 'overview' && activeModule === 'overview') {
      window.history.pushState({ module: mod }, '');
    }
    setActiveModule(mod);
    if (mod !== 'overview') {
      setActiveTab('beranda');
    }
  };

  const renderMainContent = () => {
    if (activeModule !== 'overview') {
      switch (activeModule) {
        case 'hijaiyah':
          return (
            <HijaiyahModule
              studiedIds={progress.studiedHijaiyahIds}
              onBack={() => setActiveModule('overview')}
              onMarkStudied={markHijaiyahStudied}
              onRecordQuiz={recordQuizResult}
            />
          );
        case 'kosakata':
          return (
            <KosakataModule
              favoriteIds={progress.favoriteVocabIds}
              masteredIds={progress.masteredVocabIds}
              onBack={() => setActiveModule('overview')}
              onToggleFavorite={toggleFavoriteVocab}
              onMarkMastered={markVocabMastered}
              onRecordQuiz={recordQuizResult}
            />
          );
        case 'percakapan':
          return (
            <PercakapanModule
              completedDialogIds={progress.completedDialogIds}
              onBack={() => setActiveModule('overview')}
              onCompleteDialog={markDialogCompleted}
            />
          );
        case 'tatabahasa':
          return (
            <TataBahasaModule
              completedIds={progress.completedGrammarIds}
              onBack={() => setActiveModule('overview')}
              onComplete={markGrammarCompleted}
            />
          );
        case 'mendengar':
          return (
            <QuizArenaModule
              initialCategory="Mendengar"
              quizHistory={progress.quizHistory}
              onBack={() => setActiveModule('overview')}
              onRecordQuiz={recordQuizResult}
            />
          );
        case 'kuis':
          return (
            <QuizArenaModule
              initialCategory="Campuran"
              quizHistory={progress.quizHistory}
              onBack={() => setActiveModule('overview')}
              onRecordQuiz={recordQuizResult}
            />
          );
        case 'membaca':
          return (
            <MembacaModule
              completedIds={progress.completedReadingIds}
              onBack={() => setActiveModule('overview')}
              onComplete={markReadingCompleted}
            />
          );
        case 'menulis':
          return (
            <MenulisModule
              practicedIds={progress.practicedWritingIds}
              onBack={() => setActiveModule('overview')}
              onMarkPracticed={markWritingPracticed}
            />
          );
        case 'kultur':
          return <KulturModule onBack={() => setActiveModule('overview')} />;
        case 'islami':
          return (
            <MateriIslamiModule
              bookmarkedIds={progress.bookmarkedIslamicIds}
              onBack={() => setActiveModule('overview')}
              onToggleBookmark={toggleIslamicBookmark}
            />
          );
      }
    }

    if (activeTab === 'kursus') {
      return (
        <KursusDirectoryView progress={progress} onSelectModule={(mod) => openModule(mod)} />
      );
    }

    if (activeTab === 'progres') {
      return (
        <ProgresBelajarView
          progress={progress}
          todayActivity={todayActivity}
          metrics={metrics}
          onBack={() => navigateTab('beranda')}
          onUpdateTarget={updateProfileTarget}
          onQuickLogMinutes={(minutes) => logActivity({ minutes, xp: minutes * 5 })}
          onStartQuiz={() => openModule('kuis')}
        />
      );
    }

    if (activeTab === 'profil') {
      return (
        <ProfilView
          progress={progress}
          levelName={metrics.levelName}
          onUpdateProfile={updateProfileTarget}
          onShowOnboarding={reopenOnboarding}
          onResetProgress={resetProgress}
        />
      );
    }

    return (
      <HomeDashboard
        progress={progress}
        todayActivity={todayActivity}
        levelName={metrics.levelName}
        dailyCompletionPct={metrics.dailyCompletionPct}
        onSelectModule={openModule}
        onOpenProgress={() => navigateTab('progres')}
        onSeeAllCourses={() => navigateTab('kursus')}
      />
    );
  };

  const navItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'beranda', label: 'Beranda', icon: <Home className="w-5 h-5" /> },
    { id: 'kursus', label: 'Kursus', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'progres', label: 'Progres', icon: <BarChart2 className="w-5 h-5" /> },
    { id: 'profil', label: 'Profil', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F6F5EF] text-[#172822] flex">
      {/* Desktop Left Sidebar Rail */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#0E6B47]/10 p-5 justify-between z-30">
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => navigateTab('beranda')}
            className="flex items-center gap-2.5 text-left px-2"
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden shadow-sm ring-1 ring-[#0E6B47]/15 shrink-0">
              <SafeImage
                src={APP_ASSETS.appLogo}
                alt="Logo ArabicGo"
                className="w-full h-full object-cover"
                fallbackTitle="ArabicGo"
              />
            </div>
            <span className="text-xl font-extrabold tracking-tight">
              <span className="text-[#0E6B47]">Arabic</span>
              <span className="text-[#D89B38]">Go</span>
            </span>
          </button>

          <nav className="space-y-1" aria-label="Navigasi utama">
            {navItems.map((item) => {
              const isActive = activeModule === 'overview' && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#0E6B47] text-white'
                      : 'text-[#4B5B54] hover:bg-[#FAF8F2] hover:text-[#172822]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-[#0E6B47]/10 space-y-1">
            <p className="px-3 text-[11px] font-bold text-[#4B5B54] mb-1.5">Akses Cepat Modul</p>
            {(
              [
                { id: 'hijaiyah', label: 'Huruf Hijaiyah', icon: <span className="font-arabic text-base font-bold w-4 text-center">ق</span> },
                { id: 'kosakata', label: 'Kosakata', icon: <BookOpen className="w-4 h-4" /> },
                { id: 'percakapan', label: 'Percakapan', icon: <MessageCircle className="w-4 h-4" /> },
                { id: 'kuis', label: 'Kuis Interaktif', icon: <Trophy className="w-4 h-4" /> },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => openModule(m.id)}
                className={`w-full min-h-[40px] px-3 py-2 rounded-xl flex items-center gap-3 text-xs font-semibold transition-colors ${
                  activeModule === m.id
                    ? 'bg-[#EAF4EE] text-[#0E6B47]'
                    : 'text-[#4B5B54] hover:bg-[#FAF8F2]'
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Daily Streak Mini Card + Install Prompt */}
        <div className="space-y-2.5">
          <PWAInstallButton variant="primary" />
          <div className="rounded-2xl bg-[#FAF8F2] border border-[#0E6B47]/10 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#172822] inline-flex items-center gap-1">
                <Flame className="w-4 h-4 text-[#E85D2B] fill-[#E85D2B]" />
                <span>{progress.streakDays} Hari</span>
              </span>
              <span className="font-semibold text-[#0E6B47] tabular-nums">
                {todayActivity.minutes}/{progress.dailyMinuteTarget}m
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#E3EAE5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0E6B47] transition-all"
                style={{ width: `${metrics.dailyCompletionPct}%` }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Container */}
      <main className="flex-1 lg:pl-64 pt-safe pb-24 lg:pb-8">
        <div className="max-w-5xl mx-auto px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
          {renderMainContent()}
        </div>
      </main>

      {/* Offline Status Toast */}
      <OfflineIndicator />

      {/* Mobile Fixed Bottom Navigation Bar (4 Tabs matching Reference) */}
      <nav
        aria-label="Navigasi bawah"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#0E6B47]/10 pb-safe"
      >
        <div className="grid grid-cols-4 items-center h-16 max-w-lg mx-auto">
          {navItems.map((item) => {
            const isActive =
              (activeModule === 'overview' && activeTab === item.id) ||
              (activeModule !== 'overview' && item.id === 'kursus' && activeModule !== 'kuis');

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTab(item.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] transition-colors ${
                  isActive ? 'text-[#0E6B47]' : 'text-[#87968F] hover:text-[#4B5B54]'
                }`}
              >
                {item.icon}
                <span className="text-[11px] font-semibold mt-1 tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
