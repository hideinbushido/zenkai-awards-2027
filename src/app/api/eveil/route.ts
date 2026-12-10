// Garde la base Supabase éveillée : le plan gratuit met en pause un projet sans activité pendant 7 jours,
// et plus personne ne peut se connecter. Vercel appelle cette route une fois par jour (vercel.json).
export const dynamic = "force-dynamic";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://ngqhmyiugcxosjalrjsl.supabase.co";
const CLE = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_si9C7ApjTBcAwpde9R2_qA_BKMKky9U";

export async function GET() {
  try {
    const r = await fetch(`${URL}/rest/v1/zenkai_ouvertures?select=membre&limit=1`, { headers: { apikey: CLE, Authorization: `Bearer ${CLE}` }, cache: "no-store" });
    return Response.json({ ok: r.ok, statut: r.status, le: new Date().toISOString() });
  } catch (e) {
    return Response.json({ ok: false, erreur: String(e) }, { status: 502 });
  }
}
