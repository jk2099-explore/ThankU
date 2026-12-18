import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DisclosureBanner } from '../components/DisclosureBanner';

const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Create a request',
    desc: 'Publish an individual or group support request with a clear purpose and optional story.',
  },
  {
    step: '2',
    title: 'Explore community needs',
    desc: 'Browse requests by category, amount, or progress—with no judgement on necessity or aspiration.',
  },
  {
    step: '3',
    title: 'Contribute voluntarily',
    desc: 'Support any request from ₹1 upward, publicly or anonymously, with zero repayment obligations.',
  },
  {
    step: '4',
    title: 'Track & share gratitude',
    desc: 'Monitor live funding progress, view activity records, and send optional gratitude acknowledgements.',
  },
];

const PRINCIPLES = [
  'No repayment promise required',
  'Optional personal return commitments',
  'Voluntary additional returns allowed',
  'All contributions are unsecured',
  'Public or anonymous privacy',
  'ThankU does not guarantee returns',
];

export const LandingPage: React.FC = () => {
  const { loginDemo } = useApp();
  const navigate = useNavigate();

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

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:py-12">
        {/* Hero & Fixed Assignment Panel */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              Community-Powered Financial Support Platform
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                People helping people. Support without boundaries.
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                ThankU connects people seeking financial support with people willing to contribute voluntarily. Whether you need support for an essential expense, an opportunity or a personal aspiration, you can ask the community for help. Receive support without making a return commitment, or personally commit to returning the amount received, with or without an additional amount. Give freely. Live fully.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <ShieldCheck className="mb-2 h-5 w-5 text-emerald-600" />
                <div className="text-sm font-semibold text-slate-900">
                  No repayment promise required
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Seek support for necessities, opportunities, or aspirations—with optional anonymity.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <HeartHandshake className="mb-2 h-5 w-5 text-emerald-600" />
                <div className="text-sm font-semibold text-slate-900">
                  Flexible personal commitments
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Requesters may choose no return commitment, returning the original amount, or proposing an additional return.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <Users className="mb-2 h-5 w-5 text-emerald-600" />
                <div className="text-sm font-semibold text-slate-900">
                  Unsecured &amp; voluntary
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Contributors review terms upfront. ThankU facilitates records and does not guarantee any return.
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
                to="/vision"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition-colors hover:bg-amber-300"
              >
                <Sparkles className="h-4 w-4" />
                Why We Believe in This
              </Link>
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

          {/* Fixed Assignment Introduction Panel */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  MBA Fintech Prototype
                </div>
                <h2 className="mt-0.5 text-lg font-semibold text-slate-900">
                  Assignment Introduction
                </h2>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex flex-col gap-0.5 border-b border-slate-100 pb-2.5 sm:flex-row sm:justify-between">
                  <span className="text-slate-500">Student Name:</span>
                  <span className="font-semibold text-slate-900">Jampana Karthik</span>
                </div>

                <div className="flex justify-between border-b border-slate-100 pb-2.5">
                  <span className="text-slate-500">Programme:</span>
                  <span className="font-semibold text-slate-900">PGPM</span>
                </div>

                <div className="flex justify-between border-b border-slate-100 pb-2.5">
                  <span className="text-slate-500">Student ID:</span>
                  <span className="font-mono font-semibold text-slate-900">FT273024</span>
                </div>

                <div className="flex flex-col gap-0.5 border-b border-slate-100 pb-2.5 sm:flex-row sm:justify-between">
                  <span className="text-slate-500">Institution:</span>
                  <span className="font-semibold text-slate-900 sm:text-right">
                    Great Lakes Institute of Management, Chennai
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">Project:</span>
                  <span className="font-bold text-slate-900">ThankU</span>
                </div>
              </div>
            </div>

            {/* Key Principles */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-sm font-semibold text-slate-900">
                Core Platform Principles
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PRINCIPLES.map((item) => (
                  <div key={item} className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Business Problem & Proposed Solution */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              The Business Problem
            </div>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              Why conventional finance leaves gaps
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              People often need financial support to meet essential needs, pursue opportunities or fulfil personal aspirations. However, conventional financial systems are primarily structured around creditworthiness, repayment capacity and financial returns. This can leave certain needs and aspirations unsupported.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              The ThankU Solution
            </div>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              Community-powered voluntary support
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              ThankU is an alternative social fintech platform where anyone can create an individual or group support request, and anyone can contribute voluntarily from ₹1 upward. Requesters can receive support without making a return commitment, or personally commit to returning the amount received—with or without an additional amount—while ThankU acts transparently as a facilitator, not a guarantor.
            </p>
          </div>
        </section>

        {/* How It Works */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Platform Framework
            </div>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              How ThankU Works
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-100 bg-slate-50 p-4"
              >
                <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                  {item.step}
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <DisclosureBanner />
      </main>
    </div>
  );
};
