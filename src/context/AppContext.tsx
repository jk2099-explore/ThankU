import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppState,
  AssignmentMeta,
  Category,
  Contribution,
  GroupInfo,
  PublicProfile,
  ReturnPaymentMethod,
  ReturnRecord,
  ReturnTerms,
  SupportRequest,
  TimelineEvent,
  UserProfile,
} from '../types';
import { DEMO_USER, getInitialState } from '../data/mockData';
import { generateReferenceNumber, getInitials } from '../utils/format';
import {
  calculateContributionAllocation,
  createDefaultReturnTerms,
  DISCLOSURE_VERSION,
} from '../utils/returns';

const STORAGE_KEY = 'thanku_state_v4';
const LEGACY_KEYS = ['thanku_state_v3', 'thanku_state_v2'];

interface CreateRequestInput {
  type: 'individual' | 'group';
  title: string;
  category: Category;
  amountRequired: number;
  shortDescription: string;
  detailedStory?: string;
  city: string;
  isAnonymous: boolean;
  returnTerms: Omit<ReturnTerms, 'id' | 'requestId' | 'termsVersion' | 'createdAt'>;
  groupInfo?: Omit<GroupInfo, 'representativeId' | 'representativeName'>;
}

interface RecordReturnInput {
  requestId: string;
  contributionId: string;
  amount: number;
  date: string;
  paymentMethod: ReturnPaymentMethod;
  referenceId?: string;
  notes?: string;
}

interface AppContextValue {
  state: AppState;
  totalGiven: number;
  totalReceived: number;
  totalReturned: number;
  totalReceivedBack: number;
  myRequests: SupportRequest[];
  loginDemo: () => void;
  loginWithMobile: (mobile: string) => void;
  createAccount: (profile: {
    fullName: string;
    displayName: string;
    mobile: string;
    city: string;
    bio: string;
  }) => void;
  logout: () => void;
  contributeToRequest: (
    requestId: string,
    amount: number,
    isAnonymous: boolean,
    acknowledgedTerms: ReturnTerms
  ) => Contribution | null;
  createRequest: (input: CreateRequestInput) => SupportRequest;
  recordReturn: (input: RecordReturnInput) => ReturnRecord | null;
  confirmReturn: (returnId: string) => void;
  disputeReturn: (returnId: string) => void;
  addRequestUpdate: (requestId: string, message: string) => void;
  sendGratitude: (contributionId: string, message: string) => void;
  reportRequest: (requestId: string, reason: string) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  updateAssignmentMeta: (meta: AssignmentMeta) => void;
  resetDemoData: () => void;
  getPublicProfile: (userId: string) => PublicProfile | null;
  getUserMetrics: (
    userId: string,
    includePrivate: boolean
  ) => { gratitudeShown: number; gratitudeReceived: number };
  getUserReturnMetrics: (
    userId: string,
    includePrivate: boolean
  ) => { totalReturned: number; totalReceivedBack: number };
  getUserTimeline: (userId: string, includePrivate: boolean) => TimelineEvent[];
}

const AppContext = createContext<AppContextValue | null>(null);

function migrateState(rawState: Partial<AppState>): AppState {
  const base = getInitialState();
  if (!rawState || !Array.isArray(rawState.requests) || !rawState.currentUser) {
    return base;
  }

  const migratedRequests: SupportRequest[] = rawState.requests.map((req) => {
    const terms: ReturnTerms = req.returnTerms ?? createDefaultReturnTerms(req.id);
    const contributors: Contribution[] = (req.contributors ?? []).map((c) => {
      if (c.allocatedPrincipal !== undefined) return c;
      const alloc = calculateContributionAllocation(c.amount, terms, req.amountReceived);
      return {
        ...c,
        acknowledgedTermsSnapshot: c.acknowledgedTermsSnapshot ?? { ...terms },
        acknowledgementTimestamp: c.acknowledgementTimestamp ?? c.date,
        disclosureVersion: c.disclosureVersion ?? DISCLOSURE_VERSION,
        ...alloc,
      };
    });
    return {
      ...req,
      returnTerms: terms,
      contributors,
    };
  });

  const migrateContrib = (c: Contribution): Contribution => {
    if (c.allocatedPrincipal !== undefined) return c;
    const req = migratedRequests.find((r) => r.id === c.requestId);
    const terms = req?.returnTerms ?? createDefaultReturnTerms(c.requestId);
    const alloc = calculateContributionAllocation(c.amount, terms, req?.amountReceived);
    return {
      ...c,
      acknowledgedTermsSnapshot: c.acknowledgedTermsSnapshot ?? { ...terms },
      acknowledgementTimestamp: c.acknowledgementTimestamp ?? c.date,
      disclosureVersion: c.disclosureVersion ?? DISCLOSURE_VERSION,
      ...alloc,
    };
  };

  return {
    isAuthenticated: Boolean(rawState.isAuthenticated),
    currentUser: rawState.currentUser,
    requests: migratedRequests,
    contributionsMade: (rawState.contributionsMade ?? []).map(migrateContrib),
    supportReceived: (rawState.supportReceived ?? []).map(migrateContrib),
    returnRecords: Array.isArray(rawState.returnRecords) ? rawState.returnRecords : [],
    assignmentMeta: rawState.assignmentMeta ?? base.assignmentMeta,
  };
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return migrateState(JSON.parse(raw) as Partial<AppState>);
    }
    for (const legacyKey of LEGACY_KEYS) {
      const legacyRaw = localStorage.getItem(legacyKey);
      if (legacyRaw) {
        return migrateState(JSON.parse(legacyRaw) as Partial<AppState>);
      }
    }
    return getInitialState();
  } catch {
    return getInitialState();
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const totalGiven = state.contributionsMade.reduce((sum, c) => sum + c.amount, 0);
  const myRequests = state.requests.filter((r) => r.requesterId === state.currentUser.id);
  const totalReceived = myRequests.reduce((sum, r) => sum + r.amountReceived, 0);
  const totalReturned = state.returnRecords
    .filter((r) => r.requesterId === state.currentUser.id)
    .reduce((sum, r) => sum + r.amount, 0);
  const totalReceivedBack = state.returnRecords
    .filter((r) => r.contributorId === state.currentUser.id)
    .reduce((sum, r) => sum + r.amount, 0);

  const loginDemo = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
    }));
  };

  const loginWithMobile = (mobile: string) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      currentUser: {
        ...prev.currentUser,
        mobile: mobile.trim() || prev.currentUser.mobile,
      },
    }));
  };

  const createAccount = (profile: {
    fullName: string;
    displayName: string;
    mobile: string;
    city: string;
    bio: string;
  }) => {
    const initials = getInitials(profile.displayName || profile.fullName);
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      fullName: profile.fullName.trim(),
      displayName: profile.displayName.trim() || profile.fullName.trim(),
      mobile: profile.mobile.trim(),
      city: profile.city.trim() || 'Chennai',
      bio: profile.bio.trim() || 'Community member on ThankU.',
      initials,
      memberSince: new Date().toISOString().slice(0, 10),
      defaultAnonymity: 'public',
      showCityPublicly: true,
    };

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      currentUser: newUser,
      contributionsMade: [],
      supportReceived: [],
    }));
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
  };

  const contributeToRequest = (
    requestId: string,
    amount: number,
    isAnonymous: boolean,
    acknowledgedTerms: ReturnTerms
  ): Contribution | null => {
    const target = state.requests.find((r) => r.id === requestId);
    if (!target || amount < 1) return null;

    const nowIso = new Date().toISOString();
    const alloc = calculateContributionAllocation(
      Math.floor(amount),
      acknowledgedTerms,
      target.amountReceived + Math.floor(amount)
    );

    const newContribution: Contribution = {
      id: `contrib-${Date.now()}`,
      requestId: target.id,
      requestTitle: target.title,
      contributorId: state.currentUser.id,
      contributorName: state.currentUser.displayName,
      contributorInitials: state.currentUser.initials,
      isAnonymous,
      amount: Math.floor(amount),
      referenceNumber: generateReferenceNumber(),
      date: nowIso,
      status: 'Completed',
      gratitudeSent: false,
      acknowledgedTermsSnapshot: { ...acknowledgedTerms },
      acknowledgementTimestamp: nowIso,
      disclosureVersion: DISCLOSURE_VERSION,
      ...alloc,
    };

    setState((prev) => {
      const updatedRequests = prev.requests.map((req) => {
        if (req.id !== requestId) return req;
        const nextReceived = req.amountReceived + Math.floor(amount);
        return {
          ...req,
          amountReceived: nextReceived,
          contributorCount: req.contributorCount + 1,
          status: nextReceived >= req.amountRequired ? ('Fulfilled' as const) : req.status,
          contributors: [newContribution, ...req.contributors],
        };
      });

      const isOwnRequest = target.requesterId === prev.currentUser.id;

      return {
        ...prev,
        requests: updatedRequests,
        contributionsMade: [newContribution, ...prev.contributionsMade],
        supportReceived: isOwnRequest
          ? [newContribution, ...prev.supportReceived]
          : prev.supportReceived,
      };
    });

    return newContribution;
  };

  const createRequest = (input: CreateRequestInput): SupportRequest => {
    const { currentUser } = state;
    const reqId = `req-${Date.now()}`;
    const nowIso = new Date().toISOString();

    const terms: ReturnTerms = {
      id: `terms-${reqId}`,
      requestId: reqId,
      termsVersion: 1,
      createdAt: nowIso,
      ...input.returnTerms,
    };

    const newReq: SupportRequest = {
      id: reqId,
      title: input.title.trim(),
      category: input.category,
      shortDescription: input.shortDescription.trim(),
      detailedStory: input.detailedStory?.trim() || undefined,
      amountRequired: input.amountRequired,
      amountReceived: 0,
      contributorCount: 0,
      datePublished: nowIso,
      status: 'Active',
      city: input.city.trim() || currentUser.city,
      type: input.type,
      isAnonymous: input.isAnonymous,
      featured: false,
      requesterId: currentUser.id,
      requesterName: currentUser.displayName,
      requesterInitials: currentUser.initials,
      requesterCity: currentUser.city,
      requesterPreviousRequests: myRequests.length,
      returnTerms: terms,
      groupInfo:
        input.type === 'group' && input.groupInfo
          ? {
              ...input.groupInfo,
              representativeId: currentUser.id,
              representativeName: input.isAnonymous
                ? 'Designated Representative (Anonymous)'
                : currentUser.displayName,
            }
          : undefined,
      contributors: [],
      updates: [],
    };

    setState((prev) => ({
      ...prev,
      requests: [newReq, ...prev.requests],
    }));

    return newReq;
  };

  const recordReturn = (input: RecordReturnInput): ReturnRecord | null => {
    const req = state.requests.find((r) => r.id === input.requestId);
    if (!req || input.amount < 1) return null;
    const contrib = req.contributors.find((c) => c.id === input.contributionId);
    if (!contrib) return null;

    const record: ReturnRecord = {
      id: `ret-${Date.now()}`,
      requestId: req.id,
      requestTitle: req.title,
      contributionId: contrib.id,
      requesterId: req.requesterId,
      requesterName: req.requesterName,
      requesterIsAnonymous: req.isAnonymous,
      contributorId: contrib.contributorId,
      contributorName: contrib.contributorName,
      contributorIsAnonymous: contrib.isAnonymous,
      amount: Math.round(input.amount),
      date: input.date || new Date().toISOString(),
      paymentMethod: input.paymentMethod,
      referenceId: input.referenceId?.trim() || `RET-2026-${Math.floor(100000 + Math.random() * 900000)}`,
      reportedStatus: 'Reported by requester',
      confirmationStatus: 'Pending confirmation',
      notes: input.notes?.trim() || undefined,
    };

    setState((prev) => ({
      ...prev,
      returnRecords: [record, ...prev.returnRecords],
    }));

    return record;
  };

  const confirmReturn = (returnId: string) => {
    setState((prev) => ({
      ...prev,
      returnRecords: prev.returnRecords.map((r) =>
        r.id === returnId ? { ...r, confirmationStatus: 'Confirmed by contributor' } : r
      ),
    }));
  };

  const disputeReturn = (returnId: string) => {
    setState((prev) => ({
      ...prev,
      returnRecords: prev.returnRecords.map((r) =>
        r.id === returnId ? { ...r, confirmationStatus: 'Disputed' } : r
      ),
    }));
  };

  const addRequestUpdate = (requestId: string, message: string) => {
    if (!message.trim()) return;
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((req) =>
        req.id === requestId
          ? {
              ...req,
              updates: [
                {
                  id: `upd-${Date.now()}`,
                  date: new Date().toISOString(),
                  message: message.trim(),
                },
                ...(req.updates ?? []),
              ],
            }
          : req
      ),
    }));
  };

  const sendGratitude = (contributionId: string, message: string) => {
    setState((prev) => {
      const targetItem = prev.supportReceived.find((c) => c.id === contributionId);
      if (!targetItem || targetItem.gratitudeSent) return prev;

      return {
        ...prev,
        supportReceived: prev.supportReceived.map((c) =>
          c.id === contributionId
            ? { ...c, gratitudeSent: true, gratitudeMessage: message }
            : c
        ),
        requests: prev.requests.map((req) => ({
          ...req,
          contributors: req.contributors.map((c) =>
            c.id === contributionId
              ? { ...c, gratitudeSent: true, gratitudeMessage: message }
              : c
          ),
        })),
      };
    });
  };

  const reportRequest = (requestId: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((req) =>
        req.id === requestId ? { ...req, reported: true, reportReason: reason } : req
      ),
    }));
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setState((prev) => {
      const nextDisplay = updates.displayName ?? prev.currentUser.displayName;
      const nextInitials = getInitials(nextDisplay || prev.currentUser.fullName);
      const updatedUser: UserProfile = {
        ...prev.currentUser,
        ...updates,
        initials: nextInitials,
      };
      return {
        ...prev,
        currentUser: updatedUser,
        requests: prev.requests.map((r) =>
          r.requesterId === prev.currentUser.id
            ? {
                ...r,
                requesterName: updatedUser.displayName,
                requesterInitials: updatedUser.initials,
                requesterCity: updatedUser.city,
              }
            : r
        ),
      };
    });
  };

  const updateAssignmentMeta = (meta: AssignmentMeta) => {
    setState((prev) => ({
      ...prev,
      assignmentMeta: meta,
    }));
  };

  const resetDemoData = () => {
    const fresh = getInitialState();
    fresh.isAuthenticated = true;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    setState(fresh);
  };

  const getUserMetrics = (userId: string, includePrivate: boolean) => {
    if (userId === state.currentUser.id && includePrivate) {
      return {
        gratitudeShown: totalGiven,
        gratitudeReceived: totalReceived,
      };
    }

    const seenContribIds = new Set<string>();
    let gratitudeShown = 0;

    state.requests.forEach((req) => {
      req.contributors.forEach((c) => {
        if (c.contributorId === userId && !seenContribIds.has(c.id)) {
          if (includePrivate || !c.isAnonymous) {
            seenContribIds.add(c.id);
            gratitudeShown += c.amount;
          }
        }
      });
    });

    const gratitudeReceived = state.requests
      .filter((r) => r.requesterId === userId && (includePrivate || !r.isAnonymous))
      .reduce((sum, r) => sum + r.amountReceived, 0);

    return { gratitudeShown, gratitudeReceived };
  };

  const getUserReturnMetrics = (userId: string, includePrivate: boolean) => {
    const returned = state.returnRecords
      .filter((r) => r.requesterId === userId && (includePrivate || !r.requesterIsAnonymous))
      .reduce((sum, r) => sum + r.amount, 0);
    const receivedBack = state.returnRecords
      .filter((r) => r.contributorId === userId && (includePrivate || !r.contributorIsAnonymous))
      .reduce((sum, r) => sum + r.amount, 0);
    return { totalReturned: returned, totalReceivedBack: receivedBack };
  };

  const getUserTimeline = (userId: string, includePrivate: boolean): TimelineEvent[] => {
    const events: TimelineEvent[] = [];

    state.requests.forEach((req) => {
      if (req.requesterId === userId && (includePrivate || !req.isAnonymous)) {
        events.push({
          id: `tl-req-${req.id}`,
          type: 'request_created',
          date: req.datePublished,
          requestId: req.id,
          requestTitle: req.title,
          category: req.category,
          amount: req.amountRequired,
          isAnonymous: req.isAnonymous,
        });
      }
    });

    const seenContribIds = new Set<string>();

    if (userId === state.currentUser.id && includePrivate) {
      state.contributionsMade.forEach((c) => {
        seenContribIds.add(c.id);
        const req = state.requests.find((r) => r.id === c.requestId);
        events.push({
          id: `tl-contrib-${c.id}`,
          type: 'contribution_made',
          date: c.date,
          requestId: c.requestId,
          requestTitle: c.requestTitle,
          recipientName: req
            ? req.isAnonymous
              ? 'Anonymous requester'
              : req.requesterName
            : undefined,
          amount: c.amount,
          isAnonymous: c.isAnonymous,
        });
      });
    } else {
      state.requests.forEach((req) => {
        req.contributors.forEach((c) => {
          if (
            c.contributorId === userId &&
            !seenContribIds.has(c.id) &&
            (includePrivate || !c.isAnonymous)
          ) {
            seenContribIds.add(c.id);
            events.push({
              id: `tl-contrib-${c.id}`,
              type: 'contribution_made',
              date: c.date,
              requestId: req.id,
              requestTitle: req.title,
              recipientName: req.isAnonymous ? 'Anonymous requester' : req.requesterName,
              amount: c.amount,
              isAnonymous: c.isAnonymous,
            });
          }
        });
      });
    }

    // Returns recorded by user
    state.returnRecords.forEach((ret) => {
      if (ret.requesterId === userId && (includePrivate || !ret.requesterIsAnonymous)) {
        events.push({
          id: `tl-ret-${ret.id}`,
          type: 'return_recorded',
          date: ret.date,
          requestId: ret.requestId,
          requestTitle: ret.requestTitle,
          recipientName: ret.contributorIsAnonymous ? 'Anonymous contributor' : ret.contributorName,
          amount: ret.amount,
          isAnonymous: ret.requesterIsAnonymous,
        });
      }
      if (
        ret.contributorId === userId &&
        ret.confirmationStatus === 'Confirmed by contributor' &&
        (includePrivate || !ret.contributorIsAnonymous)
      ) {
        events.push({
          id: `tl-ret-ack-${ret.id}`,
          type: 'return_acknowledged',
          date: ret.date,
          requestId: ret.requestId,
          requestTitle: ret.requestTitle,
          actorName: ret.requesterIsAnonymous ? 'Anonymous requester' : ret.requesterName,
          amount: ret.amount,
          isAnonymous: ret.contributorIsAnonymous,
        });
      }
    });

    return events.sort((a, b) => b.date.localeCompare(a.date));
  };

  const getPublicProfile = (userId: string): PublicProfile | null => {
    if (userId === state.currentUser.id) {
      const metrics = getUserMetrics(userId, false);
      return {
        id: state.currentUser.id,
        displayName: state.currentUser.displayName,
        initials: state.currentUser.initials,
        city: state.currentUser.showCityPublicly ? state.currentUser.city : undefined,
        bio: state.currentUser.bio,
        memberSince: state.currentUser.memberSince,
        gratitudeShown: metrics.gratitudeShown,
        gratitudeReceived: metrics.gratitudeReceived,
        previousRequestsCount: state.requests.filter(
          (r) => r.requesterId === state.currentUser.id && !r.isAnonymous
        ).length,
      };
    }

    const publicReq = state.requests.find(
      (r) => r.requesterId === userId && !r.isAnonymous
    );

    if (publicReq) {
      const metrics = getUserMetrics(userId, false);
      return {
        id: publicReq.requesterId,
        displayName: publicReq.requesterName,
        initials: publicReq.requesterInitials,
        city: publicReq.requesterCity,
        bio: 'Community member on ThankU.',
        memberSince: '2026-07-01',
        gratitudeShown: metrics.gratitudeShown,
        gratitudeReceived: metrics.gratitudeReceived,
        previousRequestsCount: state.requests.filter(
          (r) => r.requesterId === userId && !r.isAnonymous
        ).length,
      };
    }

    for (const req of state.requests) {
      const publicContrib = req.contributors.find(
        (c) => c.contributorId === userId && !c.isAnonymous
      );
      if (publicContrib) {
        const metrics = getUserMetrics(userId, false);
        return {
          id: publicContrib.contributorId,
          displayName: publicContrib.contributorName,
          initials: publicContrib.contributorInitials,
          bio: 'Community contributor on ThankU.',
          memberSince: '2026-07-01',
          gratitudeShown: metrics.gratitudeShown,
          gratitudeReceived: metrics.gratitudeReceived,
          previousRequestsCount: 0,
        };
      }
    }

    return null;
  };

  return (
    <AppContext.Provider
      value={{
        state,
        totalGiven,
        totalReceived,
        totalReturned,
        totalReceivedBack,
        myRequests,
        loginDemo,
        loginWithMobile,
        createAccount,
        logout,
        contributeToRequest,
        createRequest,
        recordReturn,
        confirmReturn,
        disputeReturn,
        addRequestUpdate,
        sendGratitude,
        reportRequest,
        updateProfile,
        updateAssignmentMeta,
        resetDemoData,
        getPublicProfile,
        getUserMetrics,
        getUserReturnMetrics,
        getUserTimeline,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export { DEMO_USER };
