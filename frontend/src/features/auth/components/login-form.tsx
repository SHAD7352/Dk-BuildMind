"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { AlertCircle, Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginFormValues } from "../schemas/auth-schemas";
import { sanitizeRedirectPath } from "@/lib/auth/redirect";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const tAuth = useTranslations("auth");
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const errorAlertRef = React.useRef<HTMLDivElement>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const emailErrorMsg = errors.email?.message ? tAuth(errors.email.message) : null;
  const passwordErrorMsg = errors.password?.message ? tAuth(errors.password.message) : null;
  const fieldErrorList = [emailErrorMsg, passwordErrorMsg].filter(Boolean);

  React.useEffect(() => {
    if (serverError || (submitCount > 0 && (emailErrorMsg || passwordErrorMsg))) {
      errorAlertRef.current?.focus();
    }
  }, [serverError, submitCount, emailErrorMsg, passwordErrorMsg]);

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { detail?: string } | null;
        setServerError(
          response.status === 401
            ? tAuth("invalidCredentials")
            : (body?.detail ?? tAuth("networkError")),
        );
        return;
      }

      const target = sanitizeRedirectPath(nextPath, "/dashboard");
      router.push(target);
      router.refresh();
    } catch {
      setServerError(tAuth("networkError"));
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-bold tracking-tight text-foreground">{tAuth("signInTitle")}</h2>
        <p className="text-xs text-muted-foreground">{tAuth("signInSubtitle")}</p>
      </div>

      {(serverError || fieldErrorList.length > 0) && (
        <div
          ref={errorAlertRef}
          tabIndex={-1}
          role="alert"
          className="flex items-start gap-2 rounded-sm border border-status-critical-border bg-status-critical-bg p-3 text-xs text-status-critical focus:outline-none"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            {serverError ? <span className="font-semibold">{serverError}</span> : null}
            {fieldErrorList.length > 0 ? (
              <span>
                {tAuth("errorSummaryPrefix")} {fieldErrorList.join(" ")}
              </span>
            ) : null}
          </div>
        </div>
      )}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="login-email">{tAuth("emailLabel")}</Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder={tAuth("emailPlaceholder")}
            aria-invalid={Boolean(emailErrorMsg)}
            aria-describedby={emailErrorMsg ? "login-email-error" : undefined}
            {...register("email")}
          />
          {emailErrorMsg ? (
            <p id="login-email-error" className="text-xs font-medium text-status-critical">
              {emailErrorMsg}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="login-password">{tAuth("passwordLabel")}</Label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary hover:underline"
            >
              {tAuth("forgotLink")}
            </Link>
          </div>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className="pe-10"
              aria-invalid={Boolean(passwordErrorMsg)}
              aria-describedby={passwordErrorMsg ? "login-password-error" : undefined}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? tAuth("hidePassword") : tAuth("showPassword")}
              aria-pressed={showPassword}
              className="absolute end-1.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-sm p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {passwordErrorMsg ? (
            <p id="login-password-error" className="text-xs font-medium text-status-critical">
              {passwordErrorMsg}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <Controller
            name="rememberMe"
            control={control}
            render={({ field }) => (
              <Checkbox
                id="login-remember"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
              />
            )}
          />
          <Label htmlFor="login-remember" className="cursor-pointer font-normal text-muted-foreground">
            {tAuth("rememberMe")}
          </Label>
        </div>

        <Button type="submit" disabled={isSubmitting} className="h-10 w-full text-xs font-semibold">
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>{tAuth("signingIn")}</span>
            </>
          ) : (
            <>
              <LogIn className="size-4" aria-hidden="true" />
              <span>{tAuth("signInAction")}</span>
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
