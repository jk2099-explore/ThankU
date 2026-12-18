import {
  AppState,
  Contribution,
  ReturnRecord,
  ReturnTerms,
  SupportRequest,
  UserProfile,
} from '../types';
import {
  calculateContributionAllocation,
  DISCLOSURE_VERSION,
} from '../utils/returns';

export const DEMO_USER: UserProfile = {
  id: 'user-demo-1',
  fullName: 'Jampana Karthik',
  displayName: 'Jampana Karthik',
  mobile: '9876543210',
  city: 'Chennai',
  bio: 'PGPM student at Great Lakes Institute of Management, Chennai exploring community-powered fintech.',
  initials: 'JK',
  memberSince: '2026-08-15',
  defaultAnonymity: 'public',
  showCityPublicly: true,
};

function makeTerms(
  requestId: string,
  partial: Partial<ReturnTerms> & Pick<ReturnTerms, 'preferenceType'>
): ReturnTerms {
  return {
    id: `terms-${requestId}`,
    requestId,
    additionalReturnType: 'NONE',
    additionalReturnValue: 0,
    returnMethod: 'ONE_TIME',
    termsVersion: 1,
    createdAt: '2026-12-01T10:00:00',
    ...partial,
  };
}

function makeContrib(
  base: Omit<
    Contribution,
    | 'acknowledgedTermsSnapshot'
    | 'acknowledgementTimestamp'
    | 'disclosureVersion'
    | 'allocatedPrincipal'
    | 'allocatedAdditionalReturn'
    | 'allocatedTotalProposedReturn'
  >,
  terms: ReturnTerms
): Contribution {
  const alloc = calculateContributionAllocation(base.amount, terms);
  return {
    ...base,
    acknowledgedTermsSnapshot: { ...terms },
    acknowledgementTimestamp: base.date,
    disclosureVersion: DISCLOSURE_VERSION,
    ...alloc,
  };
}

const T101 = makeTerms('req-101', { preferenceType: 'NONE' });
const T102 = makeTerms('req-102', {
  preferenceType: 'ORIGINAL_AMOUNT',
  returnMethod: 'INSTALLMENTS',
  installmentFrequency: 'Monthly',
  proposedStartDate: '2027-03-01',
  proposedCompletionDate: '2027-08-01',
  paymentMethod: 'UPI',
  notes: 'Planning to return in 6 monthly instalments once my first role starts.',
});
const T103 = makeTerms('req-103', {
  preferenceType: 'ORIGINAL_AMOUNT',
  returnMethod: 'ONE_TIME',
  proposedCompletionDate: '2027-02-15',
  paymentMethod: 'Bank transfer',
});
const T104 = makeTerms('req-104', { preferenceType: 'NONE' });
const T105 = makeTerms('req-105', {
  preferenceType: 'ORIGINAL_PLUS_ADDITIONAL',
  additionalReturnType: 'PERCENTAGE',
  additionalReturnValue: 10,
  returnMethod: 'ONE_TIME',
  proposedCompletionDate: '2027-04-30',
  paymentMethod: 'UPI',
  notes: 'Will return original support plus 10% after documentary festival licensing.',
});
const T106 = makeTerms('req-106', {
  preferenceType: 'ORIGINAL_PLUS_ADDITIONAL',
  additionalReturnType: 'PERCENTAGE',
  additionalReturnValue: 5,
  returnMethod: 'INSTALLMENTS',
  installmentFrequency: 'Monthly',
  proposedStartDate: '2027-02-01',
  proposedCompletionDate: '2027-11-01',
  paymentMethod: 'Bank transfer',
});
const T107 = makeTerms('req-107', { preferenceType: 'NONE' });
const T108 = makeTerms('req-108', {
  preferenceType: 'ORIGINAL_AMOUNT',
  returnMethod: 'ONE_TIME',
  proposedCompletionDate: '2027-05-01',
  paymentMethod: 'To be mutually decided',
});
const T109 = makeTerms('req-109', {
  preferenceType: 'ORIGINAL_PLUS_ADDITIONAL',
  additionalReturnType: 'PERCENTAGE',
  additionalReturnValue: 10,
  returnMethod: 'INSTALLMENTS',
  installmentFrequency: 'Monthly',
  proposedStartDate: '2027-01-15',
  proposedCompletionDate: '2027-04-15',
  paymentMethod: 'UPI',
  notes: 'Personal commitment to return support + 10% across 4 monthly instalments.',
});
const T110 = makeTerms('req-110', { preferenceType: 'NONE' });
const T111 = makeTerms('req-111', {
  preferenceType: 'ORIGINAL_AMOUNT',
  returnMethod: 'ONE_TIME',
  proposedCompletionDate: '2027-03-20',
  paymentMethod: 'UPI',
});
const T112 = makeTerms('req-112', { preferenceType: 'NONE' });

const C1 = makeContrib(
  {
    id: 'c-1',
    requestId: 'req-101',
    requestTitle: 'Post-surgery physiotherapy and recovery support',
    contributorId: 'user-demo-1',
    contributorName: 'Jampana Karthik',
    contributorInitials: 'JK',
    isAnonymous: false,
    amount: 2500,
    referenceNumber: 'PC-2026-412089',
    date: '2026-12-11T14:20:00',
    status: 'Completed',
    gratitudeSent: true,
    gratitudeMessage: 'Thank you for your support.',
  },
  T101
);

const C2 = makeContrib(
  {
    id: 'c-2',
    requestId: 'req-101',
    requestTitle: 'Post-surgery physiotherapy and recovery support',
    contributorId: 'user-rohan',
    contributorName: 'Rohan Kulkarni',
    contributorInitials: 'RK',
    isAnonymous: true,
    amount: 5000,
    referenceNumber: 'PC-2026-412190',
    date: '2026-12-12T09:15:00',
    status: 'Completed',
  },
  T101
);

const C3 = makeContrib(
  {
    id: 'c-3',
    requestId: 'req-102',
    requestTitle: 'Final semester university tuition and exam fees',
    contributorId: 'user-ananya',
    contributorName: 'Ananya Iyer',
    contributorInitials: 'AI',
    isAnonymous: false,
    amount: 3000,
    referenceNumber: 'PC-2026-408812',
    date: '2026-12-09T16:40:00',
    status: 'Completed',
  },
  T102
);

const C4 = makeContrib(
  {
    id: 'c-4',
    requestId: 'req-104',
    requestTitle: 'First family coastal train & homestay trip',
    contributorId: 'user-demo-1',
    contributorName: 'Jampana Karthik',
    contributorInitials: 'JK',
    isAnonymous: true,
    amount: 1500,
    referenceNumber: 'PC-2026-399041',
    date: '2026-12-07T18:45:00',
    status: 'Completed',
    gratitudeSent: true,
    gratitudeMessage: 'Your generosity made a difference.',
  },
  T104
);

const C8 = makeContrib(
  {
    id: 'c-8',
    requestId: 'req-105',
    requestTitle: 'Mirrorless camera body for independent documentary work',
    contributorId: 'user-demo-1',
    contributorName: 'Jampana Karthik',
    contributorInitials: 'JK',
    isAnonymous: false,
    amount: 5000,
    referenceNumber: 'PC-2026-418902',
    date: '2026-12-04T15:10:00',
    status: 'Completed',
  },
  T105
);

const C5 = makeContrib(
  {
    id: 'c-5',
    requestId: 'req-109',
    requestTitle: 'Cloud architecture certification exam & lab voucher',
    contributorId: 'user-meera',
    contributorName: 'Meera Krishnan',
    contributorInitials: 'MK',
    isAnonymous: false,
    amount: 5000,
    referenceNumber: 'PC-2026-441002',
    date: '2026-12-14T11:15:00',
    status: 'Completed',
    gratitudeSent: true,
    gratitudeMessage: 'I appreciate your contribution.',
  },
  T109
);

const C6 = makeContrib(
  {
    id: 'c-6',
    requestId: 'req-109',
    requestTitle: 'Cloud architecture certification exam & lab voucher',
    contributorId: 'user-kabir',
    contributorName: 'Kabir Sharma',
    contributorInitials: 'KS',
    isAnonymous: true,
    amount: 3400,
    referenceNumber: 'PC-2026-441580',
    date: '2026-12-15T16:30:00',
    status: 'Completed',
    gratitudeSent: false,
  },
  T109
);

const C7 = makeContrib(
  {
    id: 'c-7',
    requestId: 'req-112',
    requestTitle: 'Weekend coding & digital literacy lab for neighbourhood youth',
    contributorId: 'user-demo-1',
    contributorName: 'Jampana Karthik',
    contributorInitials: 'JK',
    isAnonymous: false,
    amount: 2000,
    referenceNumber: 'PC-2026-388120',
    date: '2026-12-03T10:10:00',
    status: 'Completed',
    gratitudeSent: true,
    gratitudeMessage: 'Thank you for your support.',
  },
  T112
);

export const INITIAL_REQUESTS: SupportRequest[] = [
  {
    id: 'req-101',
    title: 'Post-surgery physiotherapy and recovery support',
    category: 'Health & Medical',
    shortDescription:
      'Support for 8 weeks of physiotherapy sessions and mobility aids following a knee ligament surgery.',
    detailedStory:
      'After an unexpected sports injury last month, surgery went smoothly, and the recovery roadmap requires consistent physiotherapy twice a week. Any voluntary support helps cover session fees while I regain full mobility.',
    amountRequired: 75000,
    amountReceived: 52500,
    contributorCount: 14,
    datePublished: '2026-12-10T09:30:00',
    status: 'Active',
    city: 'Bengaluru',
    type: 'individual',
    isAnonymous: false,
    featured: true,
    requesterId: 'user-meera',
    requesterName: 'Meera Krishnan',
    requesterInitials: 'MK',
    requesterCity: 'Bengaluru',
    requesterPreviousRequests: 1,
    returnTerms: T101,
    contributors: [C1, C2],
    updates: [
      {
        id: 'upd-1',
        date: '2026-12-14T10:00:00',
        message: 'Completed week 2 of physiotherapy. Thank you to everyone who has supported.',
      },
    ],
  },
  {
    id: 'req-102',
    title: 'Final semester university tuition and exam fees',
    category: 'Education & Learning',
    shortDescription:
      'Completing my final semester in Environmental Design without pausing coursework.',
    amountRequired: 45000,
    amountReceived: 31000,
    contributorCount: 9,
    datePublished: '2026-12-08T11:20:00',
    status: 'Active',
    city: 'Pune',
    type: 'individual',
    isAnonymous: true,
    featured: true,
    requesterId: 'user-anon-1',
    requesterName: 'Priya Deshmukh',
    requesterInitials: 'PD',
    requesterCity: 'Pune',
    requesterPreviousRequests: 0,
    returnTerms: T102,
    contributors: [C3],
  },
  {
    id: 'req-103',
    title: 'Monthly apartment rent bridge during job transition',
    category: 'Housing & Living',
    shortDescription:
      'Short-term rent support for December while transitioning into a new full-time role starting January.',
    amountRequired: 15000,
    amountReceived: 9000,
    contributorCount: 6,
    datePublished: '2026-12-12T13:00:00',
    status: 'Active',
    city: 'Mumbai',
    type: 'individual',
    isAnonymous: true,
    requesterId: 'user-anon-2',
    requesterName: 'Siddharth Rao',
    requesterInitials: 'SR',
    requesterCity: 'Mumbai',
    requesterPreviousRequests: 0,
    returnTerms: T103,
    contributors: [],
  },
  {
    id: 'req-104',
    title: 'First family coastal train & homestay trip',
    category: 'Travel & Experiences',
    shortDescription:
      'Taking my parents on their first coastal trip to Konkan after 15 years of non-stop work.',
    detailedStory:
      'Neither of my parents has taken a proper vacation in over a decade. This request covers train tickets and a peaceful 4-day homestay by the coast.',
    amountRequired: 60000,
    amountReceived: 18000,
    contributorCount: 7,
    datePublished: '2026-12-05T15:10:00',
    status: 'Active',
    city: 'Hyderabad',
    type: 'individual',
    isAnonymous: false,
    featured: true,
    requesterId: 'user-kabir',
    requesterName: 'Kabir Sharma',
    requesterInitials: 'KS',
    requesterCity: 'Hyderabad',
    requesterPreviousRequests: 2,
    returnTerms: T104,
    contributors: [C4],
  },
  {
    id: 'req-105',
    title: 'Mirrorless camera body for independent documentary work',
    category: 'Arts & Creativity',
    shortDescription:
      'Upgrading from a rented kit to own a reliable camera body for regional short documentaries.',
    amountRequired: 35000,
    amountReceived: 28500,
    contributorCount: 11,
    datePublished: '2026-12-02T10:45:00',
    status: 'Active',
    city: 'Kochi',
    type: 'individual',
    isAnonymous: false,
    requesterId: 'user-divya',
    requesterName: 'Divya Menon',
    requesterInitials: 'DM',
    requesterCity: 'Kochi',
    requesterPreviousRequests: 1,
    returnTerms: T105,
    contributors: [C8],
  },
  {
    id: 'req-106',
    title: 'Initial equipment for neighbourhood zero-waste refill kiosk',
    category: 'Career & Entrepreneurship',
    shortDescription:
      'Setting up food-grade dispensers and weighing scales for a local dry-goods refill station.',
    detailedStory:
      'Our goal is to make package-free staples accessible in our neighbourhood at everyday prices. Support goes directly toward steel dispensers, digital scales, and initial inventory.',
    amountRequired: 100000,
    amountReceived: 42000,
    contributorCount: 16,
    datePublished: '2026-11-28T09:00:00',
    status: 'Active',
    city: 'Chennai',
    type: 'individual',
    isAnonymous: false,
    requesterId: 'user-vikram',
    requesterName: 'Vikram Patel',
    requesterInitials: 'VP',
    requesterCity: 'Chennai',
    requesterPreviousRequests: 2,
    returnTerms: T106,
    contributors: [],
  },
  {
    id: 'req-107',
    title: 'Emergency roof waterproofing and electrical repair',
    category: 'Emergency Support',
    shortDescription:
      'Urgent repair of water-damaged ceiling wiring and waterproofing after heavy monsoon rains.',
    amountRequired: 25000,
    amountReceived: 25000,
    contributorCount: 10,
    datePublished: '2026-11-20T14:00:00',
    status: 'Fulfilled',
    city: 'Chennai',
    type: 'individual',
    isAnonymous: false,
    requesterId: 'user-ananya',
    requesterName: 'Ananya Iyer',
    requesterInitials: 'AI',
    requesterCity: 'Chennai',
    requesterPreviousRequests: 1,
    returnTerms: T107,
    contributors: [],
  },
  {
    id: 'req-108',
    title: 'Studio audio interface and condenser mic for indie EP',
    category: 'Arts & Creativity',
    shortDescription: 'Recording a 4-track acoustic EP from a home studio setup.',
    amountRequired: 20000,
    amountReceived: 4500,
    contributorCount: 4,
    datePublished: '2026-12-14T17:20:00',
    status: 'Active',
    city: 'Shillong',
    type: 'individual',
    isAnonymous: false,
    requesterId: 'user-rohan',
    requesterName: 'Rohan Kulkarni',
    requesterInitials: 'RK',
    requesterCity: 'Shillong',
    requesterPreviousRequests: 0,
    returnTerms: T108,
    contributors: [],
  },
  {
    id: 'req-109',
    title: 'Cloud architecture certification exam & lab voucher',
    category: 'Education & Learning',
    shortDescription:
      'Covering the official certification exam fee and 2 months of sandbox practice labs.',
    amountRequired: 12000,
    amountReceived: 8400,
    contributorCount: 2,
    datePublished: '2026-12-13T12:00:00',
    status: 'Active',
    city: 'Chennai',
    type: 'individual',
    isAnonymous: false,
    requesterId: 'user-demo-1',
    requesterName: 'Jampana Karthik',
    requesterInitials: 'JK',
    requesterCity: 'Chennai',
    requesterPreviousRequests: 1,
    returnTerms: T109,
    contributors: [C5, C6],
  },
  {
    id: 'req-110',
    title: 'Urgent diagnostic tests and specialist consultation for father',
    category: 'Family & Responsibilities',
    shortDescription:
      'Covering out-of-pocket cardiac diagnostic scans and specialist visits this week.',
    amountRequired: 50000,
    amountReceived: 37500,
    contributorCount: 13,
    datePublished: '2026-12-09T08:30:00',
    status: 'Active',
    city: 'Jaipur',
    type: 'individual',
    isAnonymous: true,
    requesterId: 'user-anon-3',
    requesterName: 'Neha Verma',
    requesterInitials: 'NV',
    requesterCity: 'Jaipur',
    requesterPreviousRequests: 0,
    returnTerms: T110,
    contributors: [],
  },
  {
    id: 'req-111',
    title: 'Winter Himalayan trek & mountaineering basics course',
    category: 'Lifestyle & Aspirations',
    shortDescription:
      'Pursuing a certified basic mountaineering & winter trekking expedition in Uttarakhand.',
    amountRequired: 30000,
    amountReceived: 6000,
    contributorCount: 3,
    datePublished: '2026-12-15T10:15:00',
    status: 'Active',
    city: 'Dehradun',
    type: 'individual',
    isAnonymous: false,
    requesterId: 'user-kabir',
    requesterName: 'Kabir Sharma',
    requesterInitials: 'KS',
    requesterCity: 'Dehradun',
    requesterPreviousRequests: 2,
    returnTerms: T111,
    contributors: [],
  },
  {
    id: 'req-112',
    title: 'Weekend coding & digital literacy lab for neighbourhood youth',
    category: 'Community & Social',
    shortDescription:
      'Refurbished laptops, internet router, and learning kits for a 6-month weekend community lab.',
    detailedStory:
      'Five volunteers from our neighbourhood are running a free weekend digital literacy and coding club for 30 teenagers. Funds go toward 4 refurbished laptops and shared learning kits.',
    amountRequired: 80000,
    amountReceived: 56000,
    contributorCount: 19,
    datePublished: '2026-12-01T11:00:00',
    status: 'Active',
    city: 'Chennai',
    type: 'group',
    isAnonymous: false,
    featured: true,
    requesterId: 'user-vikram',
    requesterName: 'Vikram Patel',
    requesterInitials: 'VP',
    requesterCity: 'Chennai',
    requesterPreviousRequests: 2,
    returnTerms: T112,
    groupInfo: {
      groupName: 'Adyar Open Learning Collective',
      description:
        'Five neighbourhood volunteers hosting free weekend digital literacy and coding sessions.',
      memberCount: 5,
      representativeId: 'user-vikram',
      representativeName: 'Vikram Patel',
      memberNames: [
        'Vikram Patel',
        'Divya Menon',
        'Jampana Karthik',
        'Meera Krishnan',
        'Ananya Iyer',
      ],
      consentToDisplayMembers: true,
    },
    contributors: [C7],
  },
];

export const INITIAL_CONTRIBUTIONS_MADE: Contribution[] = [C1, C4, C8, C7];

export const INITIAL_SUPPORT_RECEIVED: Contribution[] = [C5, C6];

export const INITIAL_RETURN_RECORDS: ReturnRecord[] = [
  {
    id: 'ret-1',
    requestId: 'req-109',
    requestTitle: 'Cloud architecture certification exam & lab voucher',
    contributionId: 'c-5',
    requesterId: 'user-demo-1',
    requesterName: 'Jampana Karthik',
    requesterIsAnonymous: false,
    contributorId: 'user-meera',
    contributorName: 'Meera Krishnan',
    contributorIsAnonymous: false,
    amount: 2000,
    date: '2026-12-17T10:30:00',
    paymentMethod: 'UPI',
    referenceId: 'RET-2026-710244',
    reportedStatus: 'Reported by requester',
    confirmationStatus: 'Confirmed by contributor',
    notes: 'First partial return towards certification support.',
  },
  {
    id: 'ret-2',
    requestId: 'req-105',
    requestTitle: 'Mirrorless camera body for independent documentary work',
    contributionId: 'c-8',
    requesterId: 'user-divya',
    requesterName: 'Divya Menon',
    requesterIsAnonymous: false,
    contributorId: 'user-demo-1',
    contributorName: 'Jampana Karthik',
    contributorIsAnonymous: false,
    amount: 1500,
    date: '2026-12-16T17:15:00',
    paymentMethod: 'UPI',
    referenceId: 'RET-2026-698410',
    reportedStatus: 'Reported by requester',
    confirmationStatus: 'Pending confirmation',
    notes: 'Early partial return from local screening proceeds.',
  },
];

export function getInitialState(): AppState {
  return {
    isAuthenticated: false,
    currentUser: { ...DEMO_USER },
    requests: INITIAL_REQUESTS.map((r) => ({
      ...r,
      returnTerms: { ...r.returnTerms },
      contributors: r.contributors.map((c) => ({ ...c })),
      groupInfo: r.groupInfo ? { ...r.groupInfo } : undefined,
      updates: r.updates ? r.updates.map((u) => ({ ...u })) : undefined,
    })),
    contributionsMade: INITIAL_CONTRIBUTIONS_MADE.map((c) => ({ ...c })),
    supportReceived: INITIAL_SUPPORT_RECEIVED.map((c) => ({ ...c })),
    returnRecords: INITIAL_RETURN_RECORDS.map((r) => ({ ...r })),
    assignmentMeta: {
      studentName: 'Jampana Karthik',
      courseName: 'FinTech',
    },
  };
}
