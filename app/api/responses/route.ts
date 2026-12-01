import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { responseSchema } from "@/lib/schema";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";

function isValidAdminKey(provided: string | null): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !provided) return false;

  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Please fill both fields." },
      { status: 400 }
    );
  }

  const parsed = responseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fill both fields." },
      { status: 400 }
    );
  }

  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json({ id: "ok" }, { status: 201 });
  }

  try {
    const supabase = getSupabase();

    const { data: existing, error: checkError } = await supabase
      .from("responses")
      .select("id")
      .eq("name", parsed.data.name)
      .eq("answer", parsed.data.answer)
      .limit(1);

    if (checkError) {
      console.error("Supabase duplicate check failed:", checkError);
      return NextResponse.json(
        { error: "Something went wrong" },
        { status: 500 }
      );
    }

    if (existing && existing.length > 0) {
      return NextResponse.json(
        { error: "This name and response have already been recorded." },
        { status: 409 }
      );
    }

    const { data, error } = await supabase
      .from("responses")
      .insert({
        name: parsed.data.name,
        answer: parsed.data.answer,
      })
      .select("id")
      .single();

    if (error || !data) {
      console.error("Supabase insert failed:", error);
      return NextResponse.json(
        { error: "Something went wrong" },
        { status: 500 }
      );
    }

    return NextResponse.json({ id: data.id }, { status: 201 });
  } catch (err) {
    console.error("POST /api/responses error:", err);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  const key = req.headers.get("x-admin-key");
  if (!isValidAdminKey(key)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("responses")
      .select("id, name, answer, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase select failed:", error);
      return NextResponse.json(
        { error: "Something went wrong" },
        { status: 500 }
      );
    }

    return NextResponse.json(data ?? []);
  } catch (err) {
    console.error("GET /api/responses error:", err);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
