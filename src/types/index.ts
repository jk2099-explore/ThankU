export type Category =
  | 'Health & Medical'
  | 'Emergency Support'
  | 'Education & Learning'
  | 'Housing & Living'
  | 'Family & Responsibilities'
  | 'Career & Entrepreneurship'
  | 'Travel & Experiences'
  | 'Arts & Creativity'
  | 'Lifestyle & Aspirations'
  | 'Community & Social'
  | 'Other';

export const CATEGORIES: Category[] = [
  'Health & Medical',
  'Emergency Support',
  'Education & Learning',
  'Housing & Living',
  'Family & Responsibilities',
  'Career & Entrepreneurship',
  'Travel & Experiences',
  'Arts & Creativity',
  'Lifestyle & Aspirations',
  'Community & Social',
  'Other',
];

export interface UserProfile {
  id: string;
  fullName: string;
  displayName: string;
  mobile: string;
  city: string;
  bio: string;
  initials: string;
  memberSince: string;
  defaultAnonymity: 'public' | 'anonymous';
  showCityPublicly: boolean;
}

export interface PublicProfile {
  id: string;
  displayName: string;
  initials: string;
  city?: string;
  bio: string;
  memberSince: string;
  gratitudeShown: number;
  gratitudeReceived: number;
  previousRequestsCount: number;
}

export interface TimelineEvent {
  id: string;
  type: 'request_created' | 'contribution_made';
  date: string;
  requestId: string;
  requestTitle: string;
  category?: Category;
  recipientName?: string;
  amount: number;
  isAnonymous: boolean;
}

export interface Contribution {
  id: string;
  requestId: string;
  requestTitle: string;
  contributorId: string;
  contributorName: string;
  contributorInitials: string;
  isAnonymous: boolean;
  amount: number;
  referenceNumber: string;
  date: string;
  status: 'Completed';
  gratitudeSent?: boolean;
  gratitudeMessage?: string;
}

export interface GroupInfo {
  groupName: string;
  description: string;
  memberCount: number;
  representativeId: string;
  representativeName: string;
  memberNames?: string[];
  consentToDisplayMembers: boolean;
}

export interface SupportRequest {
  id: string;
  title: string;
  category: Category;
  shortDescription: string;
  detailedStory?: string;
  amountRequired: number;
  amountReceived: number;
  contributorCount: number;
  datePublished: string;
  status: 'Active' | 'Fulfilled';
  city: string;
  type: 'individual' | 'group';
  isAnonymous: boolean;
  featured?: boolean;
  requesterId: string;
  requesterName: string;
  requesterInitials: string;
  requesterCity: string;
  requesterPreviousRequests: number;
  groupInfo?: GroupInfo;
  contributors: Contribution[];
  reported?: boolean;
  reportReason?: string;
}

export interface AssignmentMeta {
  studentName: string;
  courseName: string;
}

export interface AppState {
  isAuthenticated: boolean;
  currentUser: UserProfile;
  requests: SupportRequest[];
  contributionsMade: Contribution[];
  supportReceived: Contribution[];
  assignmentMeta: AssignmentMeta;
}
