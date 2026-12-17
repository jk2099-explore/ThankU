import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppState,
  AssignmentMeta,
  Category,
  Contribution,
  GroupInfo,
  PublicProfile,
  SupportRequest,
  UserProfile,
} from '../types';
import { DEMO_USER, getInitialState } from '../data/mockData';
import { generateReferenceNumber, getInitials } from '../utils/format';

const STORAGE_KEY = 'project_common_state_v1';

interface CreateRequestInput {
  type: 'individual' | 'group';
  title: string;
  category: Category;
  amountRequired: number;
  shortDescription: string;
  detailedStory?: string;
  city: string;
  isAnonymous: boolean;
  groupInfo?: Omit<GroupInfo, 'representativeId' | 'representativeName'>;
}

interface AppContextValue {
  state: AppState;
  totalGiven: number;
  totalReceived: number;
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
    isAnonymous: boolean
  ) => Contribution | null;
  createRequest: (input: CreateRequestInput) => SupportRequest;
  sendGratitude: (contributionId: string, message: string) => void;
  reportRequest: (requestId: string, reason: string) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  updateAssignmentMeta: (meta: AssignmentMeta) => void;
  resetDemoData: () => void;
  getPublicProfile: (userId: string) => PublicProfile | null;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.requests) || !parsed.currentUser) {
      return getInitialState();
    }
    return parsed;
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
      gratitudeShared: 0,
      gratitudeReceived: 0,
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
    isAnonymous: boolean
  ): Contribution | null => {
    const target = state.requests.find((r) => r.id === requestId);
    if (!target || amount < 1) return null;

    const newContribution: Contribution = {
      id: `contrib-${Date.now()}`,
      requestId: target.id,
      requestTitle: target.title,
      contributorId: state.currentUser.id,
      contributorName: state.currentUser.displayName,
      contributorInitials: state.currentUser.initials,
      isAnonymous,
      amount,
      referenceNumber: generateReferenceNumber(),
      date: new Date().toISOString().slice(0, 10),
      status: 'Completed',
      gratitudeSent: false,
    };

    setState((prev) => {
      const updatedRequests = prev.requests.map((req) => {
        if (req.id !== requestId) return req;
        const nextReceived = req.amountReceived + amount;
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
    const newReq: SupportRequest = {
      id: `req-${Date.now()}`,
      title: input.title.trim(),
      category: input.category,
      shortDescription: input.shortDescription.trim(),
      detailedStory: input.detailedStory?.trim() || undefined,
      amountRequired: input.amountRequired,
      amountReceived: 0,
      contributorCount: 0,
      datePublished: new Date().toISOString().slice(0, 10),
      status: 'Active',
      city: input.city.trim() || currentUser.city,
      type: input.type,
      isAnonymous: input.isAnonymous,
      featured: false,
      requesterId: currentUser.id,
      requesterName: currentUser.displayName,
      requesterInitials: currentUser.initials,
      requesterCity: currentUser.city,
      requesterGratitudeShared: currentUser.gratitudeShared,
      requesterGratitudeReceived: currentUser.gratitudeReceived,
      requesterPreviousRequests: myRequests.length,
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
    };

    setState((prev) => ({
      ...prev,
      requests: [newReq, ...prev.requests],
    }));

    return newReq;
  };

  const sendGratitude = (contributionId: string, message: string) => {
    setState((prev) => {
      const targetItem = prev.supportReceived.find((c) => c.id === contributionId);
      if (!targetItem || targetItem.gratitudeSent) return prev;

      return {
        ...prev,
        currentUser: {
          ...prev.currentUser,
          gratitudeShared: prev.currentUser.gratitudeShared + 1,
        },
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

  const getPublicProfile = (userId: string): PublicProfile | null => {
    if (userId === state.currentUser.id) {
      return {
        id: state.currentUser.id,
        displayName: state.currentUser.displayName,
        initials: state.currentUser.initials,
        city: state.currentUser.showCityPublicly ? state.currentUser.city : undefined,
        bio: state.currentUser.bio,
        memberSince: state.currentUser.memberSince,
        gratitudeShared: state.currentUser.gratitudeShared,
        gratitudeReceived: state.currentUser.gratitudeReceived,
        previousRequestsCount: state.requests.filter(
          (r) => r.requesterId === state.currentUser.id && !r.isAnonymous
        ).length,
      };
    }

    const publicReq = state.requests.find(
      (r) => r.requesterId === userId && !r.isAnonymous
    );
    if (!publicReq) return null;

    return {
      id: publicReq.requesterId,
      displayName: publicReq.requesterName,
      initials: publicReq.requesterInitials,
      city: publicReq.requesterCity,
      bio: 'Community member on ThankU.',
      memberSince: '2026-07-01',
      gratitudeShared: publicReq.requesterGratitudeShared,
      gratitudeReceived: publicReq.requesterGratitudeReceived,
      previousRequestsCount: publicReq.requesterPreviousRequests,
    };
  };

  return (
    <AppContext.Provider
      value={{
        state,
        totalGiven,
        totalReceived,
        myRequests,
        loginDemo,
        loginWithMobile,
        createAccount,
        logout,
        contributeToRequest,
        createRequest,
        sendGratitude,
        reportRequest,
        updateProfile,
        updateAssignmentMeta,
        resetDemoData,
        getPublicProfile,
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
