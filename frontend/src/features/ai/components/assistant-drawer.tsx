"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import {
  ArrowUpRight,
  Bot,
  Send,
  Sparkles,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import { useUiStore } from "@/stores/ui-store";
import { BdiText } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CitationLink {
  label: string;
  hrefSuffix: string;
}

interface AssistantTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  citations?: CitationLink[];
  metricsTable?: Array<{ metric: string; value: string }>;
}

const PROMPT_CHIPS_EN = [
  "Why is the critical path slipping?",
  "Explain highest cost overrun package",
  "How does Ramadan 0.75x affect schedule?",
];

const PROMPT_CHIPS_AR = [
  "ما سبب انزلاق المسار الحرج؟",
  "اشرح أعلى حزمة تجاوزاً للتكلفة",
  "كيف يؤثر معامل رمضان 0.75 على الجدول؟",
];

function buildDeterministicReply(question: string, isAr: boolean): Omit<AssistantTurn, "id" | "role"> {
  const q = question.toLowerCase();
  if (q.includes("cost") || q.includes("overrun") || q.includes("تكلف") || q.includes("انحراف")) {
    return {
      text: isAr
        ? "أعلى تباين مالي مرصود حالياً يتركز في حزم الأساسات والغرف النظيفة نتيجة تغيرات الضخ والعملات الأجنبية. يُنصح بمراجعة القيود متعددة العملات في سجل التكلفة."
        : "Primary cost pressure stems from substructure concrete pumping wastage and foreign-currency cleanroom panel shipments. Review multi-currency FX postings and reversal credits in the Cost Ledger.",
      citations: [
        { label: "Cost Code 03-100", hrefSuffix: "/cost" },
        { label: "Procurement IPC/RA", hrefSuffix: "/procurement" },
      ],
      metricsTable: [
        { metric: isAr ? "مؤشر الأداء CPI" : "CPI", value: "0.96" },
        { metric: isAr ? "حزمة المراجعة" : "Watch Package", value: "03-100 / 13-500" },
      ],
    };
  }

  if (q.includes("ramadan") || q.includes("calendar") || q.includes("رمضان") || q.includes("تقويم")) {
    return {
      text: isAr
        ? "تقلص فترة رمضان ساعات الإنتاجية الفعلية إلى 0.75 يوم عمل لكل يوم تقويمي وفق تقويم العمل الإقليمي، مما يمدد المسارات غير المحمية بفائض كافٍ."
        : "Configured WorkCalendar Ramadan exceptions apply a 0.75x capacity factor (6 effective hrs/day vs 8 hrs standard), adding ~33% calendar span to outdoor concrete & facade pours.",
      citations: [
        { label: "Gantt Calendar Bands", hrefSuffix: "/gantt" },
        { label: "WBS Plan Grid", hrefSuffix: "/plan" },
      ],
      metricsTable: [
        { metric: isAr ? "معامل رمضان" : "Ramadan Capacity", value: "0.75x" },
        { metric: isAr ? "مقارنة الموارد" : "Resource Window", value: "Pre-shift +11d saved" },
      ],
    };
  }

  return {
    text: isAr
      ? "نشاط المسار الحرج الرئيسي WBS 2.2 يملك سماحية صفرية (0d float). يمكن تقليص التأخير بمقدار 1–4 أيام عبر تداخل التثبيت المسبق للواجهات مع الصب."
      : "Critical path bottleneck sits on WBS 2.2 (0d total float). Fast-tracking pre-insulated brackets and rebar couplers in the AI Plan Wizard recovers up to 11 working days.",
    citations: [
      { label: "WBS 2.2 Critical", hrefSuffix: "/gantt" },
      { label: "Plan Diff Wizard", hrefSuffix: "/ai" },
    ],
    metricsTable: [
      { metric: isAr ? "السماحية الكلية" : "Total Float", value: "0d" },
      { metric: isAr ? "الاسترداد المقترح" : "Fast-Track Gain", value: "-4d to -11d" },
    ],
  };
}

export function AiAssistantDrawerContent() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { activeProjectId, setAiDrawerOpen } = useUiStore();

  const [input, setInput] = React.useState("");
  const [turns, setTurns] = React.useState<AssistantTurn[]>(() => [
    {
      id: "welcome",
      role: "assistant",
      text: isAr
        ? "مرحباً! اسألني عن المسار الحرج، انحرافات القيمة المكتسبة EVM، أو أثر التقويم الإقليمي (الجمعة–السبت / رمضان). جميع الإجابات استشارية وتتطلب مراجعة المهندس."
        : "Ask about critical path slippage, EVM cost variances, or regional WorkCalendar impacts. All insights include navigable screen citations and require human verification.",
      citations: [
        { label: "Gantt CPM", hrefSuffix: "/gantt" },
        { label: "EVM Ledger", hrefSuffix: "/cost" },
      ],
    },
  ]);

  const askPrompt = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    const reply = buildDeterministicReply(trimmed, isAr);
    setTurns((prev) => [
      ...prev,
      { id: `u-${crypto.randomUUID().slice(0, 8)}`, role: "user", text: trimmed },
      { id: `a-${crypto.randomUUID().slice(0, 8)}`, role: "assistant", ...reply },
    ]);
    setInput("");
  };

  const chips = isAr ? PROMPT_CHIPS_AR : PROMPT_CHIPS_EN;

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      <div className="flex flex-col gap-3">
        {/* Suggested Prompt Chips */}
        <div className="flex flex-wrap gap-1.5">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => askPrompt(chip)}
              className="inline-flex items-center gap-1 rounded-xs border border-border bg-muted/40 px-2 py-1 text-start text-xs text-foreground transition-colors hover:bg-muted"
            >
              <Sparkles className="size-3 shrink-0 text-primary" aria-hidden="true" />
              <span>{chip}</span>
            </button>
          ))}
        </div>

        {/* Conversation Turns */}
        <div className="flex flex-col gap-2.5">
          {turns.map((turn) => (
            <div
              key={turn.id}
              className={
                turn.role === "user"
                  ? "ms-6 rounded-sm border border-primary/30 bg-primary/10 p-2.5 text-xs text-foreground"
                  : "rounded-sm border border-border bg-card p-3 text-xs text-foreground"
              }
            >
              {turn.role === "assistant" ? (
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    <Bot className="size-3.5" aria-hidden="true" />
                    <span>{isAr ? "مساعد BuildMind" : "BuildMind Copilots"}</span>
                  </span>
                  <Badge variant="muted">{isAr ? "استشاري" : "Cited Advisory"}</Badge>
                </div>
              ) : null}

              <p dir="auto" className="leading-relaxed">
                {turn.text}
              </p>

              {turn.metricsTable ? (
                <div className="mt-2 rounded-xs border border-border/70 bg-muted/20 p-2">
                  {turn.metricsTable.map((m) => (
                    <div
                      key={m.metric}
                      className="flex items-center justify-between py-0.5 tabular-nums"
                    >
                      <span className="text-muted-foreground">{m.metric}</span>
                      <span className="font-mono font-semibold text-foreground">
                        <BdiText>{m.value}</BdiText>
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}

              {turn.citations && turn.citations.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {turn.citations.map((cit) => (
                    <Link
                      key={`${turn.id}-${cit.label}`}
                      href={`/projects/${activeProjectId}${cit.hrefSuffix}`}
                      onClick={() => setAiDrawerOpen(false)}
                      className="inline-flex items-center gap-1 rounded-xs border border-primary/30 bg-primary/5 px-2 py-0.5 font-mono text-xs font-medium text-primary hover:bg-primary/15"
                    >
                      <BdiText>{cit.label}</BdiText>
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {/* Prompt Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          askPrompt(input);
        }}
        className="flex items-center gap-1.5 border-t border-border pt-2"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isAr ? "اسأل عن الجدول أو التكلفة..." : "Ask with WBS/cost code citations..."}
          aria-label={isAr ? "إدخال سؤال للذكاء الاصطناعي" : "Ask AI assistant"}
          className="h-9 text-xs"
        />
        <Button type="submit" size="icon" aria-label={isAr ? "إرسال" : "Send prompt"}>
          <Send className="size-4" aria-hidden="true" />
        </Button>
      </form>
    </div>
  );
}
