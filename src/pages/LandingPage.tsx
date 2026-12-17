import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
  Edit3,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DisclosureBanner } from '../components/DisclosureBanner';

export const LandingPage: React.FC = () => {
  const { state, loginDemo, updateAssignmentMeta } = useApp();
  const navigate = useNavigate();

  const [editingMeta, setEditingMeta] = useState(false);
  const [studentName, setStudentName] = useState(state.assignmentMeta.studentName);
  const [courseName, setCourseName] = useState(state.assignmentMeta.courseName);

  const handleSaveMeta = () => {
    updateAssignmentMeta({
      studentName: studentName.trim() || '[STUDENT NAME]',
      courseName: courseName.trim() || '[COURSE NAME]',
    });
    setEditingMeta(false);
  };

  const handleDemoStart = () => {
    loginDemo();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900">
      {/* Top Bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-slate-900">
                ThankU
              </div>
              <div className="text-[11px] text-slate-500">Give freely. Live fully.</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/auth?mode=login"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:text-sm"
            >
              Login
            </Link>
            <Link
              to="/auth?mode=signup"
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:text-sm"
            >
              Create Account
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:py-14">
        {/* Hero */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              Community-Powered Financial Support Platform
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Give freely. Live fully.
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Financial support without debt. A platform where people help people pursue what matters to them.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <ShieldCheck className="mb-2 h-5 w-5 text-emerald-600" />
                <div className="text-sm font-semibold text-slate-900">
                  Ask for support without judgement
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Necessities, aspirations, or personal milestones — with optional anonymity.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <HeartHandshake className="mb-2 h-5 w-5 text-emerald-600" />
                <div className="text-sm font-semibold text-slate-900">
                  Contribute any amount voluntarily
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Start from ₹1. Every contribution is freely given.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <Users className="mb-2 h-5 w-5 text-emerald-600" />
                <div className="text-sm font-semibold text-slate-900">
                  Give and receive without obligations
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  No repayment, no interest, and no financial returns.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleDemoStart}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Launch Interactive Demo
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/auth?mode=login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Login with Mobile / OTP
              </Link>
              <Link
                to="/auth?mode=signup"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Create Account
              </Link>
            </div>
          </div>

          {/* Assignment Introduction Panel */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    MBA Fintech Prototype
                  </div>
                  <h2 className="mt-0.5 text-lg font-semibold text-slate-900">
                    Assignment Introduction
                  </h2>
                </div>
                {!editingMeta ? (
                  <button
                    onClick={() => setEditingMeta(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                ) : (
                  <button
                    onClick={handleSaveMeta}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Save
                  </button>
                )}
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex flex-col gap-1 border-b border-slate-100 pb-2.5 sm:flex-row sm:justify-between">
                  <span className="text-slate-500">Student Name:</span>
                  {editingMeta ? (
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-right text-sm font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  ) : (
                    <span className="font-semibold text-slate-900">
                      {state.assignmentMeta.studentName}
                    </span>
                  )}
                </div>

                <div className="flex justify-between border-b border-slate-100 pb-2.5">
                  <span className="text-slate-500">Programme:</span>
                  <span className="font-semibold text-slate-900">PGPM</span>
                </div>

                <div className="flex flex-col gap-0.5 border-b border-slate-100 pb-2.5 sm:flex-row sm:justify-between">
                  <span className="text-slate-500">Institution:</span>
                  <span className="font-semibold text-slate-900 sm:text-right">
                    Great Lakes Institute of Management, Chennai
                  </span>
                </div>

                <div className="flex flex-col gap-1 border-b border-slate-100 pb-2.5 sm:flex-row sm:justify-between">
                  <span className="text-slate-500">Course:</span>
                  {editingMeta ? (
                    <input
                      type="text"
                      value={courseName}
                      onChange={(e) => setCourseName(e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-right text-sm font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  ) : (
                    <span className="font-semibold text-slate-900">
                      {state.assignmentMeta.courseName}
                    </span>
                  )}
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">Project:</span>
                  <span className="font-bold text-slate-900">ThankU</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-sm font-semibold text-slate-900">
                Alternative Finance & Social Fintech Concept
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                ThankU explores a non-debt, community-powered financial support model. Instead of credit underwriting or fixed obligations, participants exchange voluntary support with dignity, privacy controls, and optional expressions of gratitude.
              </p>
            </div>
          </div>
        </section>

        <DisclosureBanner />
      </main>
    </div>
  );
};
