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

export type SupportPreferenceType =
  | 'NONE'
  | 'ORIGINAL_AMOUNT'
  | 'ORIGINAL_PLUS_ADDITIONAL';

export type AdditionalReturnType = 'NONE' | 'PERCENTAGE' | 'FIXED_AMOUNT';
export type ReturnMethod = 'ONE_TIME' | 'INSTALLMENTS';
export type InstallmentFrequency = 'Weekly' | 'Monthly' | 'Custom';
export type ReturnPaymentMethod =
  | 'UPI'
  | 'Bank transfer'
  | 'Other'
  | 'To be mutually decided';

export type ReturnStatus =
  | 'Not started'
  | 'Partially returned'
  | 'Completed'
  | 'Schedule missed'
  | 'Disputed'
  | 'Cancelled by mutual acknowledgement';

export interface ReturnTerms {
  id: string;
  requestId: string;
  preferenceType: SupportPreferenceType;
  additionalReturnType: AdditionalReturnType;
  additionalReturnValue: number;
  returnMethod: ReturnMethod;
  proposedStartDate?: string;
  proposedCompletionDate?: string;
  installmentFrequency?: InstallmentFrequency;
  customFrequencyNote?: string;
  paymentMethod?: ReturnPaymentMethod;
  notes?: string;
  termsVersion: number;
  createdAt: string;
}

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
  type:
    | 'request_created'
    | 'contribution_made'
    | 'support_received'
    | 'return_recorded'
    | 'return_acknowledged';
  date: string;
  requestId: string;
  requestTitle: string;
  category?: Category;
  recipientName?: string;
  actorName?: string;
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
  acknowledgedTermsSnapshot?: ReturnTerms;
  acknowledgementTimestamp?: string;
  disclosureVersion?: string;
  allocatedPrincipal: number;
  allocatedAdditionalReturn: number;
  allocatedTotalProposedReturn: number;
}

export interface ReturnRecord {
  id: string;
  requestId: string;
  requestTitle: string;
  contributionId: string;
  requesterId: string;
  requesterName: string;
  requesterIsAnonymous: boolean;
  contributorId: string;
  contributorName: string;
  contributorIsAnonymous: boolean;
  amount: number;
  date: string;
  paymentMethod: ReturnPaymentMethod;
  referenceId?: string;
  reportedStatus: 'Reported by requester';
  confirmationStatus:
    | 'Pending confirmation'
    | 'Confirmed by contributor'
    | 'Disputed';
  notes?: string;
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

export interface RequestUpdate {
  id: string;
  date: string;
  message: string;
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
  returnTerms: ReturnTerms;
  groupInfo?: GroupInfo;
  contributors: Contribution[];
  updates?: RequestUpdate[];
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
  returnRecords: ReturnRecord[];
  assignmentMeta: AssignmentMeta;
}
