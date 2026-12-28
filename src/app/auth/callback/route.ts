import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

function getSafeNextPath(value: string | null, origin: string) {
  if (!value || !value.startsWith("/")) {
    return "/compte";
  }
  const destination = new URL(value, origin);
  if (destination.origin !== origin) {
    return "/compte";
  }
  return `${destination.pathname}${destination.search}${destination.hash}`;
}

function getSafeRedirectPath(value: string | null, origin: string) {
  if (!value) {
    return "/compte";
  }
  if (value.startsWith("/")) {
    return getSafeNextPath(value, origin);
  }

  try {
    const redirectUrl = new URL(value);
    if (redirectUrl.origin !== origin) {
      return "/compte";
    }
    return getSafeNextPath(redirectUrl.searchParams.get("next"), origin);
  } catch {
    return "/compte";
  }
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const code = searchParams.get("code");

  if (tokenHash) {
    if (type !== "email" && type !== "recovery") {
      return NextResponse.redirect(new URL("/auth/erreur", origin));
    }

    const nextPath = getSafeRedirectPath(searchParams.get("redirect_to"), origin);
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });

    if (error) {
      console.error(`Supabase auth callback failed (${error.name}).`);
      return NextResponse.redirect(new URL("/auth/erreur", origin));
    }

    return NextResponse.redirect(new URL(nextPath, origin));
  }

  if (!code) {
    return NextResponse.redirect(new URL("/auth/erreur", origin));
  }

  const nextPath = getSafeNextPath(searchParams.get("next"), origin);
  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error(`Supabase auth callback failed (${error.name}).`);
    return NextResponse.redirect(new URL("/auth/erreur", origin));
  }

  return NextResponse.redirect(new URL(nextPath, origin));
}
