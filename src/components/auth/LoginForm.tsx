'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useLogin } from '@/hooks/useAuth';
import { APP_NAME } from '@/lib/constants';
import { loginSchema, type LoginFormValues } from '@/schemas/auth.schema';

const DEMO_EMAIL = 'admin@doctortracker.com';
const DEMO_PASSWORD = 'ChangeMe123!';

interface ClinicalHighlight {
  quote: string;
  author: string;
  role: string;
  initials: string;
  meta: readonly [string, string, string];
}

const CLINICAL_HIGHLIGHTS: readonly ClinicalHighlight[] = [
  {
    quote:
      '“Tracking physician caseloads and patient registrations used to mean juggling disconnected spreadsheets. Now our administrators see indexed directories, condition distributions, and live 30-day trends in a single calm workspace.”',
    author: 'Dr. Ayesha Rahman',
    role: 'Chief Medical Coordinator',
    initials: 'AR',
    meta: ['Cardiology Division', 'Square Hospital', 'Active since 2024'],
  },
  {
    quote:
      '“Server-side filtering and instant patient reassignment save our operations team hours every week. Every doctor profile stays cleanly synchronized with their assigned patient count.”',
    author: 'Dr. Tanvir Hasan',
    role: 'Hospital Operations Lead',
    initials: 'TH',
    meta: ['Internal Medicine', 'Evercare Hospital', '30+ Specialists'],
  },
  {
    quote:
      '“From daily intake curves to specialization capacity, the analytics dashboard turns raw MongoDB clinical records into clear, actionable insights without slowing down the team.”',
    author: 'Nadia Karim',
    role: 'Clinical Data Administrator',
    initials: 'NK',
    meta: ['Healthcare Analytics', 'United Hospital', 'Real-time KPIs'],
  },
] as const;

export function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') ?? '/dashboard';
  const [showPassword, setShowPassword] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  const loginMutation = useLogin(nextPath);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values);
  };

  const handleFillDemo = () => {
    setValue('email', DEMO_EMAIL, { shouldValidate: true });
    setValue('password', DEMO_PASSWORD, { shouldValidate: true });
  };

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev === 0 ? CLINICAL_HIGHLIGHTS.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev === CLINICAL_HIGHLIGHTS.length - 1 ? 0 : prev + 1));
  };

  const slide = CLINICAL_HIGHLIGHTS[activeSlide] ?? CLINICAL_HIGHLIGHTS[0];

  return (
    <main className="relative flex min-h-dvh flex-col bg-background text-foreground xl:flex-row">
      {/* Top-left brand emblem */}
      <div className="z-20 flex items-center gap-2.5 px-6 pt-6 sm:px-8 xl:absolute xl:top-8 xl:left-12 xl:p-0">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_4px_10px_rgba(47,125,126,0.22)]">
          <Activity className="size-5" strokeWidth={2.1} />
        </span>
        <div className="leading-tight">
          <span className="block font-nunito text-base font-bold tracking-tight text-foreground">
            {APP_NAME}
          </span>
          <span className="block font-manrope text-[11px] font-medium text-muted-foreground">
            Clinical Admin Portal
          </span>
        </div>
      </div>

      {/* Left Column — Borderless Editorial Form */}
      <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-10 sm:px-10 xl:w-1/2 xl:py-16">
        <div className="w-full max-w-110">
          <div className="mb-8 text-center xl:mb-10">
            <h1 className="font-nunito text-[32px] font-semibold leading-10 tracking-[-0.64px] text-foreground">
              Welcome Back
            </h1>
            <p className="mx-auto mt-1.5 max-w-85 font-manrope text-sm leading-5.5 text-muted-foreground">
              Enter your credentials below to access your clinical operations workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="w-full" noValidate>
            <div className="space-y-4 xl:space-y-5">
              <label
                htmlFor="email"
                className="block font-manrope text-sm font-medium leading-5 text-[#515b60] dark:text-muted-foreground"
              >
                Email Address <span className="text-[#ff6f61]">*</span>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@doctortracker.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  disabled={loginMutation.isPending}
                  {...register('email')}
                  className="mt-2 h-12 w-full rounded-xl border border-[#d5e5e5] bg-[#fafafa] px-3.5 font-manrope text-base font-normal text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-[#5e9999] focus:bg-white aria-invalid:border-[#ff6f61] disabled:opacity-60 dark:border-input dark:bg-card dark:focus:border-primary dark:focus:bg-card"
                />
                {errors.email ? (
                  <span
                    id="email-error"
                    role="alert"
                    className="mt-1.5 block font-manrope text-xs font-medium text-[#c94f45] dark:text-red-400"
                  >
                    {errors.email.message}
                  </span>
                ) : null}
              </label>

              <label
                htmlFor="password"
                className="block font-manrope text-sm font-medium leading-5 text-[#515b60] dark:text-muted-foreground"
              >
                Password <span className="text-[#ff6f61]">*</span>
                <span className="relative mt-2 block">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    disabled={loginMutation.isPending}
                    {...register('password')}
                    className="h-12 w-full rounded-xl border border-[#d5e5e5] bg-[#fafafa] px-3.5 pr-12 font-manrope text-base font-normal text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-[#5e9999] focus:bg-white aria-invalid:border-[#ff6f61] disabled:opacity-60 dark:border-input dark:bg-card dark:focus:border-primary dark:focus:bg-card"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </span>
                {errors.password ? (
                  <span
                    id="password-error"
                    role="alert"
                    className="mt-1.5 block font-manrope text-xs font-medium text-[#c94f45] dark:text-red-400"
                  >
                    {errors.password.message}
                  </span>
                ) : null}
              </label>
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              aria-busy={loginMutation.isPending}
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#accbcb] bg-[#2c7b7d] px-4 font-manrope text-sm font-semibold leading-5 text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition hover:bg-[#236a6c] disabled:opacity-65 xl:mt-8"
            >
              {loginMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Logging In…</span>
                </>
              ) : (
                'Log In'
              )}
            </button>
          </form>

          {/* Demo Admin Credentials Convenience Pill */}
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-border bg-muted px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 font-nunito text-xs font-bold tracking-wide text-foreground uppercase">
                <ShieldCheck className="size-3.5 text-primary" />
                Demo Admin Account
              </p>
              <p className="mt-0.5 truncate font-manrope text-xs text-muted-foreground">
                {DEMO_EMAIL} · {DEMO_PASSWORD}
              </p>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              disabled={loginMutation.isPending}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#accbcb] bg-card px-3.5 py-2 font-manrope text-xs font-semibold text-primary shadow-2xs transition-colors hover:bg-secondary disabled:opacity-50"
            >
              <Sparkles className="size-3.5" />
              <span>Fill Demo</span>
            </button>
          </div>
        </div>
      </section>

      {/* Right Column — Floating Sage Editorial Panel */}
      <aside className="hidden p-8 xl:flex xl:w-1/2">
        <div className="relative flex w-full flex-col items-center justify-between overflow-hidden rounded-2xl bg-[#e9f1ee] px-10 py-12 shadow-[0_4px_20px_rgba(38,50,56,0.08)] dark:bg-[#162527]">
          {/* Organic decorative botanical/clinical wave art */}
          <svg
            aria-hidden="true"
            viewBox="0 0 800 800"
            fill="none"
            className="pointer-events-none absolute inset-0 size-full object-cover opacity-80 dark:opacity-25"
            preserveAspectRatio="xMidYMid slice"
          >
            <circle cx="660" cy="110" r="220" fill="#d5e5e5" fillOpacity="0.55" />
            <circle cx="110" cy="690" r="260" fill="#8fb9a8" fillOpacity="0.24" />
            <path
              d="M-60 560C110 470 250 640 430 570C610 500 710 410 860 470V840H-60V560Z"
              fill="#d2e3dc"
              fillOpacity="0.7"
            />
            <path
              d="M-60 650C140 580 300 720 490 650C650 590 740 540 860 580V840H-60V650Z"
              fill="#2f7d7e"
              fillOpacity="0.1"
            />
          </svg>

          {/* Top subtle badge */}
          <div className="relative z-10 inline-flex items-center gap-2 rounded-full border border-[#d5e5e5] bg-white/80 px-3.5 py-1.5 font-manrope text-xs font-semibold text-[#2f7d7e] backdrop-blur-xs dark:border-border dark:bg-card/70 dark:text-primary">
            <span className="size-2 rounded-full bg-[#45ad56]" />
            <span>Secure Healthcare Administration</span>
          </div>

          {/* Center Testimonial Carousel */}
          {slide ? (
            <div className="relative z-10 mx-auto my-auto max-w-lg text-center">
              <div
                aria-label="Five star clinical reliability rating"
                className="flex items-center justify-center gap-1"
              >
                {Array.from({ length: 5 }, (_, idx) => (
                  <Star
                    key={idx}
                    className="size-4.5 fill-[#efb622] text-[#efb622]"
                    aria-hidden="true"
                  />
                ))}
              </div>

              <blockquote className="mt-6 font-lora text-lg italic leading-8 text-[#263238] dark:text-foreground">
                {slide.quote}
              </blockquote>

              <div className="mt-7 flex items-center justify-center">
                <span className="flex size-13 shrink-0 items-center justify-center rounded-full bg-[#2f7d7e] font-nunito text-base font-bold text-white shadow-xs">
                  {slide.initials}
                </span>
                <div className="ml-3 text-left font-manrope text-sm leading-5">
                  <p className="font-semibold text-[#263238] dark:text-foreground">
                    {slide.author}
                  </p>
                  <p className="text-[#515b60] dark:text-muted-foreground">{slide.role}</p>
                </div>
                <span aria-hidden="true" className="mx-4 h-13 w-px bg-[#b8cfca] dark:bg-border" />
                <div className="text-left font-manrope text-xs leading-5 text-[#515b60] dark:text-muted-foreground">
                  <p>{slide.meta[0]}</p>
                  <p>{slide.meta[1]}</p>
                  <p>{slide.meta[2]}</p>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label="Previous highlight"
                  className="flex size-11 items-center justify-center rounded-full border border-[#d5e5e5] bg-white/85 text-[#2f7d7e] shadow-2xs transition hover:bg-white dark:border-border dark:bg-card/80 dark:text-primary"
                >
                  <ChevronLeft className="size-5" />
                </button>

                <div className="flex items-center gap-2">
                  {CLINICAL_HIGHLIGHTS.map((item, idx) => (
                    <button
                      key={item.author}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`View highlight ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all ${
                        idx === activeSlide
                          ? 'w-7 bg-[#2f7d7e] dark:bg-primary'
                          : 'w-2.5 bg-[#accbcb] hover:bg-[#8fb9a8] dark:bg-muted-foreground/40'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label="Next highlight"
                  className="flex size-11 items-center justify-center rounded-full border border-[#d5e5e5] bg-white/85 text-[#2f7d7e] shadow-2xs transition hover:bg-white dark:border-border dark:bg-card/80 dark:text-primary"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>
          ) : null}

          {/* Bottom feature trust pills */}
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 font-manrope text-xs font-medium text-[#515b60] dark:text-muted-foreground">
            <span className="rounded-full bg-white/75 px-3 py-1 backdrop-blur-xs dark:bg-card/70">
              httpOnly JWT Security
            </span>
            <span className="rounded-full bg-white/75 px-3 py-1 backdrop-blur-xs dark:bg-card/70">
              Indexed MongoDB Queries
            </span>
            <span className="rounded-full bg-white/75 px-3 py-1 backdrop-blur-xs dark:bg-card/70">
              Real-Time Clinical KPIs
            </span>
          </div>
        </div>
      </aside>
    </main>
  );
}
