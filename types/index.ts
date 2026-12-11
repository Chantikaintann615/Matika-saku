export type PageId =
  | 'splash'
  | 'auth'
  | 'home'
  | 'topics'
  | 'lesson'
  | 'visual'
  | 'examples'
  | 'quiz'
  | 'feedback'
  | 'results'
  | 'progress'
  | 'ai-chat'
  | 'report'
  | 'profile'
  | 'admin';

export type UserRole = 'student' | 'admin';

// bangun-ruang stays here so saved progress from older app versions can be migrated safely.
export type TopicId = 'bangun-ruang' | 'kekongruenan' | 'kesebangunan' | 'spldv';

export type SolidType =
  | 'kubus'
  | 'balok'
  | 'prisma'
  | 'limas'
  | 'tabung'
  | 'kerucut'
  | 'bola';

export type SakuExpression =
  | 'happy'
  | 'thinking'
  | 'explaining'
  | 'encouraging'
  | 'celebrating'
  | 'correct'
  | 'wrong'
  | 'lovely';

export type BadgeId =
  | 'first-step'
  | 'math-explorer'
  | 'problem-solver'
  | 'perfect-score'
  | 'spatial-architect';

export interface BadgeDef {
  id: BadgeId;
  title: string;
  description: string;
  requirement: string;
  accent: 'cyan' | 'purple' | 'navy' | 'amber';
}

export interface StudentProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  kelas: string;
  role: UserRole;
}

export interface DeveloperProfile {
  name: string;
  title: string;
  bio: string;
  email: string;
  website: string;
  instagram: string;
  photoUrl: string;
  groupPhotoUrl: string;
  members: DeveloperMember[];
}

export interface DeveloperMember {
  id: string;
  name: string;
  title: string;
  bio: string;
  photoUrl: string;
}

export interface LessonSlideStep {
  id: string;
  title: string;
  caption: string;
  formula?: string;
  visualType: SolidType | 'kongruen-intro' | 'kongruen-syarat';
}

export interface LessonModule {
  id: string;
  topicId: TopicId;
  order: number;
  title: string;
  subtitle: string;
  durationMinutes: number;
  videoUrl?: string;
  videoTitle?: string;
  solidType?: SolidType;
  objectives: string[];
  conceptSummary: {
    heading: string;
    body: string;
    formula?: string;
    keyTakeaway: string;
  }[];
  videoSteps: LessonSlideStep[];
  interactiveType: 'solid-calculator' | 'congruence-sandbox' | 'similarity-sandbox' | 'spldv-graph';
  linkedExampleId: string;
}

export interface LessonContentOverride {
  title: string;
  subtitle: string;
  objectives: string[];
  coreHeading: string;
  coreContent: string;
  formula: string;
  exampleTitle: string;
  exampleQuestion: string;
  exampleSteps: string[];
  conclusion: string;
  videoTitle: string;
  videoUrl: string;
}

export interface ExampleStep {
  label: string;
  title: string;
  content: string;
  math?: string;
  reason?: string;
}

export interface WorkedExample {
  id: string;
  topicId: TopicId;
  subtopic: string;
  title: string;
  question: string;
  difficulty: 'Dasar' | 'Menengah' | 'HOTS';
  visualSolid?: SolidType;
  diagramType?: SolidType | 'triangle-sas' | 'triangle-sss' | 'trapezoid-congruent' | 'similarity-triangle' | 'shadow-similarity' | 'spldv-graph' | 'linear-inequality' | 'system-inequality';
  steps: ExampleStep[];
}

export interface QuizQuestion {
  id: string;
  topicId: TopicId;
  subtopic: string;
  question: string;
  diagramType?: SolidType | 'triangle-sas' | 'triangle-sss' | 'trapezoid-congruent';
  options: string[];
  correctIndex: number;
  correctFeedback: string;
  wrongConceptExplanation: string;
  hint: string;
}

export interface QuizAnswerRecord {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface QuizAttempt {
  id: string;
  dateIso: string;
  topicFilter: TopicId | 'campuran';
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  xpEarned: number;
  answers: QuizAnswerRecord[];
  weakSubtopics: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isDemo?: boolean;
  questionContext?: string;
}

export interface AppProgressState {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  lastActivityDate: string | null;
  dailyChallengeDoneDate: string | null;
  completedLessonIds: string[];
  exploredSolids3D: SolidType[];
  unlockedBadges: BadgeId[];
  quizHistory: QuizAttempt[];
  lastTopicId: TopicId;
  lastLessonId: string;
  chatHistory: ChatMessage[];
}
