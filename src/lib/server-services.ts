import "server-only";

import { createHash } from "node:crypto";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

const MAX_REQUEST_BYTES = 12_000;

export type JsonObject = Record<string, unknown>;

export function jsonError(message: string, status: number) {
  return Response.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } }
  );
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const host = request.headers.get("host");
  if (!host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function readJsonObject(
  request: Request
): Promise<{ data: JsonObject } | { response: Response }> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return { response: jsonError("La demande est trop volumineuse.", 413) };
  }

  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    return { response: jsonError("Le contenu doit être envoyé au format JSON.", 415) };
  }

  const reader = request.body?.getReader();
  if (!reader) {
    return { response: jsonError("Le corps de la demande est manquant.", 400) };
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_REQUEST_BYTES) {
        await reader.cancel().catch(() => undefined);
        return { response: jsonError("La demande est trop volumineuse.", 413) };
      }
      chunks.push(value);
    }
  } catch {
    return { response: jsonError("Le corps de la demande n’a pas pu être lu.", 400) };
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let value: unknown;
  try {
    value = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return { response: jsonError("Le corps de la demande doit être du JSON valide.", 400) };
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { response: jsonError("Le format de la demande est invalide.", 400) };
  }

  return { data: value as JsonObject };
}

export function textValue(value: unknown, maxLength: number) {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  return normalized.length > 0 && normalized.length <= maxLength
    ? normalized
    : null;
}

export function optionalText(value: unknown, maxLength: number) {
  if (value === undefined || value === null || value === "") return "";
  return textValue(value, maxLength);
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

export class ServiceConfigurationError extends Error {}

export class DatabaseRequestError extends Error {
  constructor(readonly status: number) {
    super("The database request failed.");
  }
}

export class DatabaseUnavailableError extends Error {}

export class AuthenticationUnavailableError extends Error {}

function getAuthFailureDetails(error: unknown) {
  if (!(error instanceof Error)) return "UnknownError";
  const status =
    "status" in error && typeof error.status === "number"
      ? `HTTP ${error.status}`
      : undefined;
  const code =
    "code" in error && typeof error.code === "string"
      ? `code ${error.code}`
      : undefined;
  return [error.name, status, code].filter(Boolean).join(" — ");
}

export async function requireVerifiedAccountResponse() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();

    if (error?.name === "AuthSessionMissingError") {
      return jsonError("Connectez-vous avec une adresse e-mail confirmée pour continuer.", 401);
    }
    if (error) {
      console.error(`Supabase account verification failed: ${getAuthFailureDetails(error)}`);
      throw new AuthenticationUnavailableError();
    }
    if (!data.user?.email_confirmed_at) {
      return jsonError("Confirmez votre adresse e-mail avant de continuer.", 401);
    }
    return null;
  } catch (error) {
    if (error instanceof AuthenticationUnavailableError) {
      return jsonError("La vérification de votre compte est temporairement indisponible.", 503);
    }
    console.error(`Supabase account verification failed: ${getAuthFailureDetails(error)}`);
    return jsonError("La vérification de votre compte est temporairement indisponible.", 503);
  }
}

async function supabaseFetch(url: string, init: RequestInit, operation: string) {
  try {
    return await fetch(url, init);
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "UnknownError";
    console.error(`Supabase ${operation} request failed (${errorType}).`);
    throw new DatabaseUnavailableError();
  }
}

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new ServiceConfigurationError("Supabase server credentials are missing.");
  }
  return {
    url: url.replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, ""),
    key,
  };
}

export async function checkSubmissionRateLimit(
  request: Request,
  scope: string,
  limit: number,
  windowSeconds: number
) {
  const { url, key } = getSupabaseConfig();
  const forwardedFor =
    request.headers.get("x-vercel-forwarded-for") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (!forwardedFor || forwardedFor.length > 64) return true;

  const keyHash = createHash("sha256")
    .update(`${key}:${scope}:${forwardedFor}`)
    .digest("hex");
  const response = await supabaseFetch(`${url}/rest/v1/rpc/check_submission_rate_limit`, {
    method: "POST",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      p_key_hash: keyHash,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    }),
    cache: "no-store",
  }, "rate-limit");

  if (!response.ok) {
    console.error(`Supabase rate-limit check failed: HTTP ${response.status}`);
    throw new DatabaseRequestError(response.status);
  }

  return (await response.json()) === true;
}

export async function insertRecord(
  table: "client_needs" | "formation_requests" | "comments",
  record: JsonObject
) {
  const { url, key } = getSupabaseConfig();
  const response = await supabaseFetch(`${url}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(record),
    cache: "no-store",
  }, `insert into ${table}`);

  if (!response.ok) {
    console.error(`Supabase insert failed for ${table}: HTTP ${response.status}`);
    throw new DatabaseRequestError(response.status);
  }
}

export async function getApprovedComments(articleSlug: string) {
  const { url, key } = getSupabaseConfig();
  const query = new URLSearchParams({
    select: "id,article_slug,author_name,body,created_at",
    article_slug: `eq.${articleSlug}`,
    approved: "eq.true",
    order: "created_at.desc",
    limit: "50",
  });
  const response = await supabaseFetch(`${url}/rest/v1/comments?${query}`, {
    headers: {
      apikey: key,
      Accept: "application/json",
    },
    cache: "no-store",
  }, "comment query");

  if (!response.ok) {
    console.error(`Supabase comment query failed: HTTP ${response.status}`);
    throw new DatabaseRequestError(response.status);
  }

  return (await response.json()) as Array<{
    id: string;
    article_slug: string;
    author_name: string;
    body: string;
    created_at: string;
  }>;
}

export function serviceErrorResponse(error: unknown) {
  if (error instanceof ServiceConfigurationError) {
    return jsonError("Le service n’est pas encore configuré sur le serveur.", 503);
  }
  if (error instanceof DatabaseRequestError) {
    if (error.status === 401) {
      return jsonError(
        "Supabase refuse la clé de service. Vérifiez que l’URL du projet et la clé secrète viennent du même projet.",
        503
      );
    }
    if (error.status === 403) {
      return jsonError(
        "Supabase refuse l’accès. Vérifiez les permissions de service et la configuration RLS.",
        502
      );
    }
    if (error.status === 404) {
      return jsonError(
        "Supabase ne trouve pas la table ou la fonction SQL attendue. Vérifiez le schéma du projet.",
        502
      );
    }
    return jsonError("Le service de données n’a pas pu traiter la demande.", 502);
  }
  if (error instanceof DatabaseUnavailableError) {
    return jsonError("La base de données est temporairement inaccessible. Réessayez plus tard.", 503);
  }

  console.error("Unexpected server integration failure.", error);
  return jsonError("Une erreur serveur inattendue est survenue.", 500);
}
