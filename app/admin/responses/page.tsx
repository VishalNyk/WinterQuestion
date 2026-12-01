import { cookies } from "next/headers";
import AdminLogin from "@/components/AdminLogin";
import ResponsesTable from "@/components/ResponsesTable";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/admin-auth";
import { QUESTION } from "@/lib/config";
import { getSupabase, type ResponseRow } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminResponsesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

  if (!verifyAdminSessionToken(token)) {
    return <AdminLogin />;
  }

  let rows: ResponseRow[] = [];
  let loadError = false;

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("responses")
      .select("id, name, answer, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Admin responses fetch error:", error);
      loadError = true;
    } else {
      rows = data ?? [];
    }
  } catch (err) {
    console.error("Admin responses error:", err);
    loadError = true;
  }

  return (
    <main className="fade-in mx-auto min-h-screen w-full max-w-4xl px-[24px] py-16">
      <h1 className="font-[family-name:var(--font-serif)] text-3xl font-normal text-[var(--text)]">
        {QUESTION}
      </h1>

      {loadError ? (
        <p className="mt-6 text-sm text-[var(--muted)]">
          Could not load responses. Check your database configuration.
        </p>
      ) : (
        <>
          <p className="mt-3 text-sm text-[var(--muted)]">
            {rows.length} {rows.length === 1 ? "response" : "responses"}
          </p>
          <ResponsesTable rows={rows} />
        </>
      )}
    </main>
  );
}
