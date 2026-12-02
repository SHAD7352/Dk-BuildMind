import { z } from "zod";

const serverEnvSchema = z.object({
  API_BASE_URL: z.string().url().default("http://localhost:8080"),
  SESSION_COOKIE_DOMAIN: z.string().min(1).default("localhost"),
  SESSION_SECRET: z
    .string()
    .min(16)
    .default("dev-only-buildmind-session-secret-change-in-prod"),
});

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("DK BuildMind"),
  NEXT_PUBLIC_DATA_MODE: z.enum(["mock", "api"]).default("mock"),
  NEXT_PUBLIC_MOCK_LATENCY_MS: z.coerce.number().int().min(0).max(10_000).default(150),
  NEXT_PUBLIC_SIGNALR_URL: z.string().url().default("http://localhost:8080/hubs/project"),
});

export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_DATA_MODE: process.env.NEXT_PUBLIC_DATA_MODE,
  NEXT_PUBLIC_MOCK_LATENCY_MS: process.env.NEXT_PUBLIC_MOCK_LATENCY_MS,
  NEXT_PUBLIC_SIGNALR_URL: process.env.NEXT_PUBLIC_SIGNALR_URL,
});

export function getServerEnv() {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() must only be called on the server.");
  }
  return serverEnvSchema.parse({
    API_BASE_URL: process.env.API_BASE_URL,
    SESSION_COOKIE_DOMAIN: process.env.SESSION_COOKIE_DOMAIN,
    SESSION_SECRET: process.env.SESSION_SECRET,
  });
}
