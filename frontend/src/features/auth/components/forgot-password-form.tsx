"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordSchema, type ForgotPasswordValues } from "../schemas/auth-schemas";

export function ForgotPasswordForm() {
  const tAuth = useTranslations("auth");
  const [submitted, setSubmitted] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordValues) => {
    setServerError(null);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        setServerError(tAuth("networkError"));
        return;
      }
      setSubmitted(true);
    } catch {
      setServerError(tAuth("networkError"));
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 text-status-on-track">
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          <h2 className="text-lg font-bold text-foreground">{tAuth("forgotSuccessTitle")}</h2>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{tAuth("forgotSuccessBody")}</p>
        <Button asChild variant="outline" className="w-full">
          <Link href="/login">
            <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
            <span>{tAuth("backToSignIn")}</span>
          </Link>
        </Button>
      </div>
    );
  }

  const emailErrorMsg = errors.email?.message ? tAuth(errors.email.message) : null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-bold tracking-tight text-foreground">{tAuth("forgotTitle")}</h2>
        <p className="text-xs text-muted-foreground">{tAuth("forgotSubtitle")}</p>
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
          <Label htmlFor="forgot-email">{tAuth("emailLabel")}</Label>
          <Input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder={tAuth("emailPlaceholder")}
            aria-invalid={Boolean(emailErrorMsg)}
            aria-describedby={emailErrorMsg ? "forgot-email-error" : undefined}
            {...register("email")}
          />
          {emailErrorMsg ? (
            <p id="forgot-email-error" className="text-xs font-medium text-status-critical">
              {emailErrorMsg}
            </p>
          ) : null}
        </div>

        <Button type="submit" disabled={isSubmitting} className="h-10 w-full">
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>{tAuth("sendingReset")}</span>
            </>
          ) : (
            <>
              <Mail className="size-4" aria-hidden="true" />
              <span>{tAuth("sendResetAction")}</span>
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
