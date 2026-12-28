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

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextPath = getSafeNextPath(searchParams.get("next"), origin);

  if (!code) {
    return NextResponse.redirect(new URL("/auth/erreur", origin));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error(`Supabase auth callback failed (${error.name}).`);
    return NextResponse.redirect(new URL("/auth/erreur", origin));
  }

  return NextResponse.redirect(new URL(nextPath, origin));
}
