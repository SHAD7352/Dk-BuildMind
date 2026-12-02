"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPasswordSchema, type ResetPasswordValues } from "../schemas/auth-schemas";

export function ResetPasswordForm({ token }: { token?: string }) {
  const tAuth = useTranslations("auth");
  const [completed, setCompleted] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  if (!token) {
    return (
      <div className="flex flex-col gap-4">
        <div
          role="alert"
          className="flex items-start gap-2 rounded-sm border border-status-critical-border bg-status-critical-bg p-3 text-xs text-status-critical"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{tAuth("resetTokenMissing")}</span>
        </div>
        <Button asChild variant="outline" className="w-full">
          <Link href="/forgot-password">{tAuth("forgotTitle")}</Link>
        </Button>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 text-status-on-track">
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          <h2 className="text-lg font-bold text-foreground">{tAuth("resetSuccessTitle")}</h2>
        </div>
        <p className="text-xs text-muted-foreground">{tAuth("resetSuccessBody")}</p>
        <Button asChild className="w-full">
          <Link href="/login">{tAuth("backToSignIn")}</Link>
        </Button>
      </div>
    );
  }

  const onSubmit = async (values: ResetPasswordValues) => {
    setServerError(null);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: values.password }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { detail?: string } | null;
        setServerError(body?.detail ?? tAuth("networkError"));
        return;
      }
      setCompleted(true);
    } catch {
      setServerError(tAuth("networkError"));
    }
  };

  const passErr = errors.password?.message ? tAuth(errors.password.message) : null;
  const confirmErr = errors.confirmPassword?.message ? tAuth(errors.confirmPassword.message) : null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-bold tracking-tight text-foreground">{tAuth("resetTitle")}</h2>
        <p className="text-xs text-muted-foreground">{tAuth("resetSubtitle")}</p>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-sm border border-status-critical-border bg-status-critical-bg p-3 text-xs text-status-critical"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="reset-password">{tAuth("newPasswordLabel")}</Label>
          <Input
            id="reset-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(passErr)}
            aria-describedby="reset-password-hint"
            {...register("password")}
          />
          <p
            id="reset-password-hint"
            className={`text-xs ${passErr ? "font-medium text-status-critical" : "text-muted-foreground"}`}
          >
            {passErr ?? tAuth("passwordRules")}
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="reset-confirm">{tAuth("confirmPasswordLabel")}</Label>
          <Input
            id="reset-confirm"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(confirmErr)}
            aria-describedby={confirmErr ? "reset-confirm-error" : undefined}
            {...register("confirmPassword")}
          />
          {confirmErr ? (
            <p id="reset-confirm-error" className="text-xs font-medium text-status-critical">
              {confirmErr}
            </p>
          ) : null}
        </div>

        <Button type="submit" disabled={isSubmitting} className="h-10 w-full">
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>{tAuth("updatingPassword")}</span>
            </>
          ) : (
            <>
              <KeyRound className="size-4" aria-hidden="true" />
              <span>{tAuth("updatePasswordAction")}</span>
            </>
          )}
        </Button>

        <Link
          href="/login"
          className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5 rtl:rotate-180" aria-hidden="true" />
          <span>{tAuth("backToSignIn")}</span>
        </Link>
      </form>
    </div>
  );
}
