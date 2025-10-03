export interface Feedback {
  id: string;
  interviewId: string;
  totalScore: number;
  categoryScores: Array<{
    name: string;
    score: number;
    comment: string;
  }>;
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  createdAt: string;
}

export interface Interview {
  id: string;
  role: string;
  level: string;
  questions: string[];
  techstack: string[];
  createdAt: string;
  userId: string;
  type: string;
  finalized: boolean;
}

export interface CreateFeedbackParams {
  interviewId: string;
  userId: string;
  transcript: { role: string; content: string }[];
  feedbackId?: string;
}

export interface User {
  name: string;
  email: string;
  id: string;
}

export interface InterviewCardProps {
  interviewId: string;
  role: string;
  companies: string[];
  type: string;
  techstack: string[];
  experience?: string;
  duration?: string;
  createdAt?: string;
  company: string;
  attempted: boolean;
  isPast: boolean;
  feedback?: any;
  subscription?: any;
  loading?: boolean;
  remainingFlexiCredits: number;
  setShowLimitNotifier: (value: boolean) => void;
}

// interface AgentProps {
//   userName: string;
//   userId?: string;
//   interviewId?: string;
//   feedbackId?: string;
//   type: "generate" | "interview";
//   questions?: string[];
// }

type AgentProps = {
  isSpeaking: boolean;
};

type UserAvatarProps = {
  isSpeaking: boolean;
};

export interface RouteParams {
  params: Promise<Record<string, string>>;
  searchParams: Promise<Record<string, string>>;
}

export interface GetFeedbackByInterviewIdParams {
  interviewId: string;
  userId: string;
}

export interface GetLatestInterviewsParams {
  userId: string;
  limit?: number;
}

export interface InterviewFormProps {
  interviewId: string;
  role: string;
  level: string;
  type: string;
  techstack: string[];
  amount: number;
}

export interface TechIconProps {
  techStack: string[];
}

// interface VoiceAssistantInterfaceProps {
//   isVisible: boolean;
//   onClose: () => void;
//   isSpeaking: boolean;
// }

// interface VoiceAssistantInterfaceProps {
//   isVisible: boolean;
//   onClose: () => void;
//   isSpeaking: boolean;
//   onStartSpeaking: () => void;
//   onStopSpeaking: () => void;
// }

export interface VoiceAssistantInterfaceProps {
  isVisible: boolean;
  onClose: () => void;
  fetchInterviews: () => Promise<void>;
}

type InterviewData = {
  data: any;
  prompt: string;
  role: string;
  experience: string;
  type: string;
  duration: number;
  companies: string[];
  techstack: string[];
};

export interface AgentInterviewProps {
  durationInSeconds?: number;
}

export interface AIFeedbackData {
  overallSummary: string;
  overallScore: number;
  metrics: {
    fluency: number;
    clarity: number;
    relevance: number;
    confidence: number;
  };
  strengths: string[];
  improvements: string[];
  questionBreakdown: {
    question: string;
    yourAnswer: string;
    aiFeedback: string;
  }[];
  suggestions: string[];
}

export interface SubscriptionStatus {
  isSubscribed: boolean;
  isLoading: boolean;
  error: string | null;
}

// types/subscription.ts
export interface PlanFeatures {
  maxInterviews: number;
  maxPersonalisedInterviews: number;
  maxDuration: number;
  feedbackType: "basic" | "advanced";
  includeResumeScorer: boolean;
  includePractice: boolean;
}

export interface ActivePlan {
  planId: string;
  planName: string;
  price: number;
  features: PlanFeatures;
  remainingInterviews: number;
  remainingPersonalisedInterviews: number;
  resetDate: string;
  subscribedAt: string;
  type: string;
}

export interface FlexiCredits {
  id:string;
  credits: number;
  purchasedAt: string;
  expiry: string;
  status: string;
}

export interface Usage {
  interviewsUsed: number;
  totalMinutesUsed: number;
  lastInterviewAt: string;
}

export interface SubscriptionResponse {
  subscription: ActivePlan | null;
  usage: Usage | null;
  role: "user" | "admin" | "org_admin" | null;
  isSubscribed: boolean;
  flexiCredits: FlexiCredits[] | null;
  remainingFlexiCredits: number | null;
  remainingFlexiPersonalisedInterviews: number | null;
}

export interface BannerProps {
  onCreateInterviewClick: () => void;
  loading: boolean;
}

export interface SubscriptionManagementProps{
  subscription: any;
  loading: boolean;
  flexiCredits: FlexiCredits[] | null;
  remainingFlexiCredits: number | null;
  remainingFlexiPersonalisedInterviews: number | null;
  isOrgUser: boolean;
  organisationId: string | null;
  isUserLoading: boolean;
  mode?: string;
}

export interface SubscriptionButtonProps {
  onClick?: () => void;
  className?: string;
  isLoading: boolean;
  flexiCredits: FlexiCredits[] | null;
  isSubscribed: boolean;
  subscription: any;
  remainingFlexiCredits: number | null;
  remainingFlexiPersonalisedInterviews: number | null;
  isOrgUser: boolean;
  organisationId: string | null;
  isUserLoading: boolean;
}

export interface OverviewProps {
  planName: string;
  pendingAmount: number;
  interviewsUsed: number;
  interviewsLimit: number;
  usersCount: number;
  usersLimit: number;
  endDate?: string;
  interviewsThisMonth: number;
  monthlyChangePercentage: number;
  recentInterviews: { id: string; candidate: string; date: string; status: string }[];
}

export interface billingData {
  planName: string;
  planStatus: string;
  paymentHistory: Array<{
    date: string;
    amount: number;
    status: string;
  }>; // Add other relevant fields
  nextBillingDate: string;
  paymentMethod: string;
  endDate: string;
}

export interface userData {
  users: Array<{
    id: string;
    name: string;
    email: string;
    status: string;
    interviews: number;
    dateAdded: string;
  }>;
}

export interface reportData {
  reports: Array<{
    id: string;
    title: string;
    createdAt: string;
    status: string;
  }>;
} 