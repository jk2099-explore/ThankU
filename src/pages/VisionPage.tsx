import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Globe,
  HeartHandshake,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DisclosureBanner } from '../components/DisclosureBanner';

const FIVE_BELIEFS = [
  {
    num: '01',
    title: 'Human Potential Should Not Be Limited by Money',
    body: 'People should have the freedom to explore their interests, ambitions and talents without every decision being determined by immediate financial returns.',
    accent: 'border-amber-200 bg-amber-50/50',
    badge: 'bg-amber-100 text-amber-900',
  },
  {
    num: '02',
    title: 'Help Should Not Create Debt',
    body: 'Receiving voluntary support should not automatically create a financial obligation to repay someone.',
    accent: 'border-emerald-200 bg-emerald-50/50',
    badge: 'bg-emerald-100 text-emerald-900',
  },
  {
    num: '03',
    title: 'Everyone Deserves the Freedom to Ask',
    body: 'A request for support should not require someone to prove that their dream or aspiration is sufficiently important to deserve consideration.',
    accent: 'border-slate-200 bg-white',
    badge: 'bg-slate-100 text-slate-800',
  },
  {
    num: '04',
    title: 'Everyone Can Be Both a Giver and a Receiver',
    body: 'Life circumstances change. Someone who contributes today may need support tomorrow. These roles should never define a person’s worth.',
    accent: 'border-emerald-200 bg-emerald-50/50',
    badge: 'bg-emerald-100 text-emerald-900',
  },
  {
    num: '05',
    title: 'Small Acts Can Create Collective Impact',
    body: 'A small contribution may seem insignificant individually. But when many people participate voluntarily, their combined support can create meaningful opportunities.',
    accent: 'border-amber-200 bg-amber-50/50',
    badge: 'bg-amber-100 text-amber-900',
  },
];

const WORKFLOW_STEPS = [
  {
    actor: 'Person A',
    action: 'Creates a request',
    detail: 'Individual or group, public or anonymous',
    tone: 'bg-slate-900 text-white',
  },
  {
    actor: 'Person B',
    action: 'Discovers it',
    detail: 'Explores by category, need, or aspiration',
    tone: 'bg-slate-100 text-slate-900',
  },
  {
    actor: 'Person B',
    action: 'Contributes voluntarily',
    detail: '₹1, ₹10, ₹100 or any comfortable amount',
    tone: 'bg-amber-100 text-amber-950',
  },
  {
    actor: 'ThankU',
    action: 'Progress updates',
    detail: 'Transparent funding progress in real time',
    tone: 'bg-emerald-100 text-emerald-950',
  },
  {
    actor: 'Person A',
    action: 'Receives support',
    detail: 'Zero debt, zero interest, optional gratitude',
    tone: 'bg-emerald-600 text-white',
  },
];

export const VisionPage: React.FC = () => {
  const { state, loginDemo } = useApp();
  const navigate = useNavigate();

  const handleExploreClick = () => {
    if (!state.isAuthenticated) {
      loginDemo();
    }
    navigate('/explore');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white">
                <HeartHandshake className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold tracking-tight text-slate-900">
                ThankU
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExploreClick}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Explore Requests
            </button>
            <Link
              to="/auth?mode=signup"
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Join ThankU
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-16 px-4 py-12 sm:px-6 lg:py-16">
        {/* SECTION 1 – A DIFFERENT WAY TO LOOK AT THE WORLD */}
        <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Our Vision &amp; Belief
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
              A World That Takes Care of Its Own.
            </h1>

            <p className="text-lg font-medium leading-relaxed text-slate-700">
              What if the biggest safety net in the world wasn&apos;t built by governments, banks or corporations, but by people looking after one another?
            </p>

            <div className="space-y-3.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              <p>
                Imagine a world where pursuing what you love does not have to be a financial gamble.
              </p>
              <p>
                A world where someone can become an artist, build a small business, study something they believe in, travel, create something meaningful or simply take time to discover what they want to do with their life.
              </p>
              <p className="font-medium text-slate-800">
                Not every meaningful thing has to be profitable. Not every dream has to justify its existence through income. And not every person who needs help should have to take on debt to receive it.
              </p>
              <p>
                We believe that people should be able to support one another simply because they can, and because they believe in a world where nobody has to face every challenge alone.
              </p>
            </div>
          </div>

          {/* Hero Network Illustration */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-amber-50/40 to-emerald-50/60 p-6 shadow-sm">
              <svg
                viewBox="0 0 360 320"
                className="h-auto w-full"
                role="img"
                aria-label="People pursuing diverse ambitions connected through mutual support"
              >
                {/* Connecting support arcs */}
                <path
                  d="M70 95 Q180 40 290 95"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  opacity="0.55"
                />
                <path
                  d="M70 95 Q110 190 180 245"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="2"
                  opacity="0.5"
                />
                <path
                  d="M290 95 Q250 190 180 245"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2"
                  opacity="0.55"
                />
                <path
                  d="M70 95 L180 155 L290 95 M180 155 L180 245"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="1.5"
                  opacity="0.25"
                />

                {/* Center Hub */}
                <circle cx="180" cy="155" r="36" fill="#0F172A" />
                <text
                  x="180"
                  y="152"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="11"
                  fontWeight="700"
                >
                  ThankU
                </text>
                <text
                  x="180"
                  y="167"
                  textAnchor="middle"
                  fill="#FDE68A"
                  fontSize="8.5"
                >
                  Mutual Support
                </text>

                {/* Node 1: Art & Creativity */}
                <circle cx="70" cy="95" r="28" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
                <text x="70" y="92" textAnchor="middle" fill="#78350F" fontSize="10" fontWeight="700">
                  Create
                </text>
                <text x="70" y="105" textAnchor="middle" fill="#92400E" fontSize="8">
                  Art &amp; Film
                </text>

                {/* Node 2: Learning & Growth */}
                <circle cx="290" cy="95" r="28" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
                <text x="290" y="92" textAnchor="middle" fill="#064E3B" fontSize="10" fontWeight="700">
                  Learn
                </text>
                <text x="290" y="105" textAnchor="middle" fill="#065F46" fontSize="8">
                  Study &amp; Grow
                </text>

                {/* Node 3: Care & Ventures */}
                <circle cx="180" cy="245" r="30" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
                <text x="180" y="242" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="700">
                  Build
                </text>
                <text x="180" y="255" textAnchor="middle" fill="#475569" fontSize="8">
                  Life &amp; Dreams
                </text>
              </svg>
              <p className="mt-3 text-center text-xs text-slate-500">
                A human-centred network where support flows freely across ambitions, needs, and stages of life.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2 – THE FUTURE OF WORK IS CHANGING */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10">
          <div className="max-w-3xl space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              A Changing World
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              The Future of Work Is Changing. So Should Our Idea of Security.
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              <p>
                Artificial intelligence and automation are changing the nature of work. Many tasks that once required human effort can increasingly be performed by machines. Entire industries may change, and the relationship between employment, income and economic security may evolve.
              </p>
              <p className="font-medium text-slate-800">
                If technology allows society to produce more with less human labour, should our ability to live meaningful lives remain entirely dependent on our ability to earn?
              </p>
              <p>
                What happens to people who want to pursue art, music, research, entrepreneurship, caregiving, exploration or other meaningful activities that may not generate immediate financial returns?
              </p>
              <p>
                What if the future gave people more freedom to choose what they do, rather than forcing every decision to revolve around financial survival? We don&apos;t claim to have solved the future of work—but we believe that a more connected and supportive society can help people navigate it.
              </p>
            </div>
          </div>

          {/* Conceptual Split Illustration */}
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Clock className="h-4 w-4 text-slate-600" />
                Traditional Work-Centred World
              </div>
              <p className="text-sm font-semibold text-slate-900">
                Survival tied strictly to conventional employment
              </p>
              <ul className="mt-3 space-y-2 text-xs text-slate-600">
                <li>• Repetitive schedules and constant financial pressure</li>
                <li>• Worth measured primarily by immediate income</li>
                <li>• Non-commercial passions postponed or abandoned</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 to-amber-50/50 p-6">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                <Cpu className="h-4 w-4 text-emerald-700" />
                Human-Centred Future (Tech as Enabler)
              </div>
              <p className="text-sm font-semibold text-slate-900">
                Freedom to create, learn, care, and explore
              </p>
              <ul className="mt-3 space-y-2 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <Palette className="h-3.5 w-3.5 text-amber-600" />
                  Creativity, research, and entrepreneurship without fear
                </li>
                <li className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 text-emerald-700" />
                  Community safety nets complementing personal effort
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                  Technology enabling human flourishing, not replacing purpose
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* SECTION 3 – WHY GIVE WITHOUT EXPECTING ANYTHING BACK? */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="order-2 lg:order-1 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6">
              <svg
                viewBox="0 0 340 260"
                className="h-auto w-full"
                role="img"
                aria-label="Many small voluntary contributions supporting one person's goal"
              >
                {/* Lines from contributors to goal */}
                <line x1="65" y1="55" x2="235" y2="130" stroke="#059669" strokeWidth="2" opacity="0.5" />
                <line x1="55" y1="130" x2="235" y2="130" stroke="#F59E0B" strokeWidth="2" opacity="0.6" />
                <line x1="65" y1="205" x2="235" y2="130" stroke="#059669" strokeWidth="2" opacity="0.5" />

                {/* Contributor pills */}
                <rect x="20" y="36" width="84" height="36" rx="18" fill="#ECFDF5" stroke="#059669" strokeWidth="1.5" />
                <text x="62" y="58" textAnchor="middle" fill="#065F46" fontSize="11" fontWeight="700">₹10</text>

                <rect x="12" y="112" width="84" height="36" rx="18" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.5" />
                <text x="54" y="134" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="700">₹100</text>

                <rect x="20" y="187" width="84" height="36" rx="18" fill="#ECFDF5" stroke="#059669" strokeWidth="1.5" />
                <text x="62" y="209" textAnchor="middle" fill="#065F46" fontSize="11" fontWeight="700">₹1,000</text>

                {/* Goal circle */}
                <circle cx="255" cy="130" r="52" fill="#0F172A" />
                <text x="255" y="124" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
                  Shared
                </text>
                <text x="255" y="140" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="600">
                  Opportunity
                </text>
              </svg>
              <p className="mt-2 text-center text-xs text-slate-500">
                Small voluntary acts combine into meaningful support—with zero repayment expected.
              </p>
            </div>
          </div>

          <div className="order-1 space-y-4 lg:order-2 lg:col-span-7">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Because Not Everything Valuable Needs Something in Return.
            </h2>

            <div className="space-y-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              <p>
                Why would someone give money to a stranger without expecting repayment, interest or any financial benefit? Because people don&apos;t always act for financial returns.
              </p>
              <p>
                We help friends. We support family. We contribute to causes. We encourage strangers. There is value in knowing that someone else&apos;s life became a little easier because you were able to help—and in being part of something larger than ourselves.
              </p>
            </div>

            <blockquote className="rounded-2xl border-l-4 border-amber-400 bg-amber-50/70 px-5 py-4 text-base font-semibold text-slate-900">
              &ldquo;You don&apos;t have to know someone to care about them.&rdquo;
            </blockquote>

            <p className="text-sm leading-relaxed text-slate-600">
              A person may contribute ₹10, ₹100, ₹1,000 or whatever they are comfortable giving. They may never meet the person they support, and never receive anything in return. The contribution is voluntary, the decision is personal, and there is no repayment, interest, or financial obligation.
            </p>
          </div>
        </section>

        {/* SECTION 4 – ONE WORLD. ONE BIG FAMILY. */}
        <section className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 via-white to-amber-50/40 p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                <Globe className="h-4 w-4 text-emerald-700" />
                Voluntary Human Solidarity
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                What If We Started Looking at the World as One Big Family?
              </h2>
              <div className="space-y-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                <p>
                  We are all connected in ways we often overlook. Someone somewhere is trying to pay for education, dealing with a medical emergency, starting a small business, buying a camera to make films, or travelling to experience something they have always dreamed about.
                </p>
                <p>
                  These people may be strangers to us, but their hopes, fears, ambitions and challenges are not fundamentally different from our own. Imagine if we collectively believed that when one person falls behind, another person who has the means can help them move forward—not through obligation or hierarchy, but through voluntary human solidarity.
                </p>
              </div>
              <blockquote className="rounded-2xl border border-emerald-200 bg-white px-5 py-4 text-sm font-semibold text-slate-900 sm:text-base">
                &ldquo;We may not be able to take care of everyone individually. But together, we can take better care of one another.&rdquo;
              </blockquote>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <svg
                  viewBox="0 0 300 260"
                  className="h-auto w-full"
                  role="img"
                  aria-label="Connected global community across backgrounds and generations"
                >
                  <circle cx="150" cy="130" r="88" fill="none" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4 4" />
                  <circle cx="150" cy="130" r="52" fill="none" stroke="#A7F3D0" strokeWidth="2" />

                  {/* Community nodes */}
                  {[
                    { x: 150, y: 42, label: 'Students', fill: '#FEF3C7', stroke: '#F59E0B' },
                    { x: 234, y: 102, label: 'Creators', fill: '#D1FAE5', stroke: '#059669' },
                    { x: 204, y: 202, label: 'Families', fill: '#F1F5F9', stroke: '#0F172A' },
                    { x: 96, y: 202, label: 'Builders', fill: '#D1FAE5', stroke: '#059669' },
                    { x: 66, y: 102, label: 'Explorers', fill: '#FEF3C7', stroke: '#F59E0B' },
                  ].map((n) => (
                    <g key={n.label}>
                      <line x1="150" y1="130" x2={n.x} y2={n.y} stroke="#94A3B8" strokeWidth="1.5" />
                      <circle cx={n.x} cy={n.y} r="26" fill={n.fill} stroke={n.stroke} strokeWidth="2" />
                      <text x={n.x} y={n.y + 3} textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="600">
                        {n.label}
                      </text>
                    </g>
                  ))}

                  <circle cx="150" cy="130" r="24" fill="#0F172A" />
                  <text x="150" y="133" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700">
                    One Family
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5 – FIVE CORE BELIEFS */}
        <section className="space-y-6">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              What Guides Us
            </div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Five Beliefs. One Simple Idea.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FIVE_BELIEFS.map((belief) => (
              <div
                key={belief.num}
                className={`rounded-2xl border p-6 transition-shadow hover:shadow-sm ${belief.accent}`}
              >
                <span
                  className={`inline-block rounded-lg px-2.5 py-1 text-xs font-bold ${belief.badge}`}
                >
                  {belief.num}
                </span>
                <h3 className="mt-3 text-base font-semibold text-slate-900">
                  {belief.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {belief.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 6 – HOW THANKU TURNS THIS BELIEF INTO ACTION */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10">
          <div className="max-w-3xl space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Belief Into Action
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              A Belief Is Only Meaningful When We Act on It.
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              ThankU is our attempt to turn this belief into something practical. Whether a requester prefers unconditional support or chooses to make a personal return commitment, the platform does not decide whose dream is more deserving—people decide for themselves which requests they want to support and how much they are comfortable contributing.
            </p>

            <div className="grid gap-2.5 pt-2 sm:grid-cols-2">
              {[
                'Anyone can request support',
                'Anyone can voluntarily contribute',
                'Requests cover needs, opportunities, or aspirations',
                'Contribute publicly or anonymously',
                'Unconditional support or personal return commitments',
                'Unsecured arrangements—ThankU does not guarantee returns',
              ].map((point) => (
                <div key={point} className="flex items-center gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Workflow Illustration */}
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_STEPS.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${item.tone}`}>
                      {item.actor}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{item.action}</div>
                  <p className="mt-1 text-xs text-slate-600">{item.detail}</p>
                </div>
                {idx === 3 && (
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-3/4 rounded-full bg-emerald-600" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 7 – THE FUTURE WE ENVISION */}
        <section className="rounded-3xl bg-slate-900 p-8 text-white sm:p-12">
          <div className="mx-auto max-w-3xl space-y-5 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
              <TrendingUp className="h-3.5 w-3.5" />
              The Future We Envision
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
              Imagine What Becomes Possible.
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              <p>
                Imagine a future where people have greater freedom to pursue what makes them feel alive. Where a person can experiment with an idea without being paralysed by the fear of financial failure, and where people are not forced to measure the value of every human activity through its earning potential.
              </p>
              <p>
                We do not believe ThankU alone can create this future. We do believe that a world where people voluntarily support one another is a world worth building. Perhaps technology will change how we work, and society will change how we earn—but one thing should not change: our ability to look after one another.
              </p>
            </div>
            <p className="pt-2 text-lg font-semibold text-amber-300 sm:text-xl">
              &ldquo;Maybe the future doesn&apos;t need us to work more to prove our worth. Maybe it needs us to care more about each other&apos;s potential.&rdquo;
            </p>
            <div className="pt-2 text-sm font-bold tracking-wide text-emerald-400">
              ThankU – Give freely. Live fully.
            </div>
          </div>
        </section>

        {/* SECTION 8 – FINAL CALL TO ACTION */}
        <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center sm:p-12">
          <div className="mx-auto max-w-2xl space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Be Part of a World That Gives More Than It Takes.
            </h2>
            <p className="text-sm text-slate-600 sm:text-base">
              You don&apos;t need to change the world. Sometimes, helping one person move forward is a good place to start.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <button
                type="button"
                onClick={handleExploreClick}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <Compass className="h-4 w-4" />
                Explore Requests
              </button>
              <Link
                to="/auth?mode=signup"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Join ThankU
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Home
              </Link>
            </div>
          </div>
        </section>

        <DisclosureBanner />
      </main>
    </div>
  );
};
