'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Activity, Eye, EyeOff, Loader2, Lock, Mail, Sparkles } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLogin } from '@/hooks/useAuth';
import { APP_NAME } from '@/lib/constants';
import { loginSchema, type LoginFormValues } from '@/schemas/auth.schema';

const DEMO_EMAIL = 'admin@doctortracker.com';
const DEMO_PASSWORD = 'ChangeMe123!';

export function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') ?? '/dashboard';
  const [showPassword, setShowPassword] = useState(false);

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

  return (
    <Card className="w-full max-w-md rounded-2xl border-border/80 shadow-lg">
      <CardHeader className="space-y-3 pb-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
          <Activity className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <CardTitle className="text-2xl font-semibold tracking-tight">{APP_NAME}</CardTitle>
          <CardDescription>
            Sign in with your administrator account to manage doctors, patients, and analytics.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email address</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="admin@doctortracker.com"
                className="h-10 pl-9"
                aria-invalid={Boolean(errors.email)}
                disabled={loginMutation.isPending}
                {...register('email')}
              />
            </div>
            {errors.email ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                className="h-10 pr-10 pl-9"
                aria-invalid={Boolean(errors.password)}
                disabled={loginMutation.isPending}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                tabIndex={0}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            size="lg"
            className="mt-2 h-10 w-full"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              'Sign in'
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 border-t border-border/60 bg-muted/30 pt-4">
        <div className="flex w-full items-center justify-between gap-2 text-xs">
          <div className="min-w-0 text-muted-foreground">
            <p className="font-medium text-foreground">Demo Admin Credentials</p>
            <p className="truncate">
              {DEMO_EMAIL} · {DEMO_PASSWORD}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleFillDemo}
            disabled={loginMutation.isPending}
            className="shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Fill demo</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
