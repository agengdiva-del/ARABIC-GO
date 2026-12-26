export type AppTab = 'beranda' | 'kursus' | 'progres' | 'profil';

export type ModuleView =
  | 'overview'
  | 'hijaiyah'
  | 'kosakata'
  | 'tatabahasa'
  | 'percakapan'
  | 'mendengar'
  | 'membaca'
  | 'menulis'
  | 'kultur'
  | 'kuis'
  | 'islami';

export interface HijaiyahExample {
  arabic: string;
  translit: string;
  meaning: string;
}

export interface HijaiyahLetter {
  id: number;
  letter: string;
  name: string;
  phonetic: string;
  soundHint: string;
  makhraj: string;
  forms: {
    isolated: string;
    initial: string;
    medial: string;
    final: string;
  };
  harakat: {
    fathah: string;
    kasrah: string;
    dhammah: string;
    fathahRead: string;
    kasrahRead: string;
    dhammahRead: string;
  };
  examples: [HijaiyahExample, HijaiyahExample, HijaiyahExample];
}

export type VocabCategory = 'Sehari-hari' | 'Keluarga' | 'Sekolah' | 'Makanan';

export interface VocabItem {
  id: string;
  category: VocabCategory;
  arabic: string;
  translit: string;
  meaning: string;
  illustrationType: 'masjid' | 'home' | 'book' | 'pen' | 'water' | 'sun' | 'moon' | 'road' | 'door' | 'clock' | 'family' | 'school' | 'food';
  imageUrl?: string;
  exampleSentence: {
    arabic: string;
    translit: string;
    meaning: string;
  };
}

export interface DialogueLine {
  id: string;
  speaker: 'tutor' | 'student';
  arabic: string;
  translit: string;
  meaning: string;
}

export interface DialogueScenario {
  id: string;
  title: string;
  subtitle: string;
  level: 'Pemula' | 'Menengah';
  lines: DialogueLine[];
}

export interface RolePlayStep {
  id: string;
  promptArabic: string;
  promptTranslit: string;
  promptMeaning: string;
  options: {
    id: string;
    arabic: string;
    translit: string;
    meaning: string;
    isBest: boolean;
    feedback: string;
  }[];
}

export interface GrammarTopic {
  id: string;
  title: string;
  arabicTerm: string;
  summary: string;
  points: {
    label: string;
    arabic: string;
    translit: string;
    meaning: string;
  }[];
  quizQuestion: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface ReadingPassage {
  id: string;
  title: string;
  category: string;
  arabicWithHarakat: string;
  arabicPlain: string;
  translit: string;
  translation: string;
  question: {
    prompt: string;
    options: string[];
    correctIndex: number;
  };
}

export interface CulturalInsight {
  id: string;
  title: string;
  arabicTitle: string;
  summary: string;
  details: string;
  keyPhrase: {
    arabic: string;
    translit: string;
    meaning: string;
  };
}

export interface IslamicMaterial {
  id: string;
  type: 'Ayat' | 'Hadis' | 'Doa Harian';
  title: string;
  arabic: string;
  translit: string;
  translation: string;
  source: string;
}

export type QuizCategory = 'Campuran' | 'Hijaiyah' | 'Kosakata' | 'Tata Bahasa' | 'Mendengar';

export interface QuizQuestion {
  id: string;
  category: Exclude<QuizCategory, 'Campuran'>;
  prompt: string;
  arabicDisplay?: string;
  audioText?: string;
  options: {
    label: string;
    subLabel?: string;
  }[];
  correctIndex: number;
  explanation: string;
}

export interface DailyActivityEntry {
  date: string; // YYYY-MM-DD
  minutes: number;
  xp: number;
  quizzesCompleted: number;
  lessonsCompleted: number;
}

export interface QuizResultRecord {
  id: string;
  date: string;
  category: QuizCategory;
  score: number;
  total: number;
  xpEarned: number;
}

export interface LearningProgressState {
  userName: string;
  userGoal: string;
  dailyMinuteTarget: number;
  streakDays: number;
  totalXp: number;
  hasCompletedOnboarding: boolean;
  studiedHijaiyahIds: number[];
  practicedWritingIds: number[];
  masteredVocabIds: string[];
  favoriteVocabIds: string[];
  completedDialogIds: string[];
  completedGrammarIds: string[];
  completedReadingIds: string[];
  bookmarkedIslamicIds: string[];
  dailyLogs: Record<string, DailyActivityEntry>;
  quizHistory: QuizResultRecord[];
}
