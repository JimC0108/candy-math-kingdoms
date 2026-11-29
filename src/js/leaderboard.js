import { leaderRow } from "./storage.js";

function weekId(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

function localList(profiles, scope) {
  return Object.values(profiles)
    .map((profile) => leaderRow(profile, scope))
    .sort((a, b) => b.stars - a.stars || b.gems - a.gems)
    .slice(0, 50);
}

async function readJson(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

export function createLeaderboard(config, getProfiles) {
  const supabaseUrl = (config.supabaseUrl || "").replace(/\/$/, "");
  const supabaseAnonKey = config.supabaseAnonKey || "";
  const online = Boolean(supabaseUrl && supabaseAnonKey);

  function anonHeaders() {
    // Publishable keys are not JWTs. Auth and public reads send apikey only.
    return { apikey: supabaseAnonKey, "Content-Type": "application/json" };
  }

  async function signIn(profile) {
    const now = Date.now();
    if (profile.remote?.access && profile.remote.exp > now + 60000) return profile.remote;
    const headers = anonHeaders();
    if (profile.remote?.refresh) {
      const refreshed = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST",
        headers,
        body: JSON.stringify({ refresh_token: profile.remote.refresh }),
      });
      const body = await readJson(refreshed);
      if (refreshed.ok && body?.access_token && body?.user?.id) {
        return { userId: body.user.id, access: body.access_token, refresh: body.refresh_token, exp: now + body.expires_in * 1000 };
      }
    }
    const created = await fetch(`${supabaseUrl}/auth/v1/signup`, { method: "POST", headers, body: "{}" });
    const body = await readJson(created);
    const access = body?.access_token || body?.session?.access_token;
    const refresh = body?.refresh_token || body?.session?.refresh_token;
    const userId = body?.user?.id || body?.id;
    const expires = body?.expires_in || body?.session?.expires_in || 3600;
    if (!created.ok || !access || !userId) {
      const message = body?.msg || body?.error_description || body?.message || "Could not sign in";
      throw new Error(message);
    }
    return { userId, access, refresh, exp: now + expires * 1000 };
  }

  return {
    mode: online ? "supabase" : "local",
    async submit(profile) {
      if (!online) return { ok: true, mode: "local" };
      const remote = await signIn(profile);
      profile.remote = remote;
      const row = leaderRow(profile, "all");
      const payload = {
        user_id: remote.userId,
        player_name: row.name.slice(0, 16),
        rank_title: row.rank,
        stars: Math.max(0, Math.min(200, row.stars)),
        gems: Math.max(0, Math.min(100000, row.gems)),
        world1_stars: Math.max(0, Math.min(200, row.world1)),
        world2_stars: Math.max(0, Math.min(200, row.world2)),
        week_id: weekId(),
        week_stars: Math.max(0, Math.min(200, row.weekStars)),
        updated_at: new Date().toISOString(),
      };
      const response = await fetch(`${supabaseUrl}/rest/v1/leaderboard?on_conflict=user_id`, {
        method: "POST",
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${remote.access}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const body = await readJson(response);
        throw new Error(body?.message || body?.hint || "Could not save score");
      }
      return { ok: true, mode: "supabase" };
    },
    async list(scope = "all") {
      const local = localList(getProfiles(), scope);
      if (!online) return { ok: true, mode: "local", rows: local };
      const order = scope === "world1" ? "world1_stars.desc" : scope === "world2" ? "world2_stars.desc" : scope === "week" ? "week_stars.desc" : "stars.desc";
      let url = `${supabaseUrl}/rest/v1/leaderboard?select=player_name,rank_title,stars,gems,world1_stars,world2_stars,week_id,week_stars&order=${order}&limit=50`;
      if (scope === "week") url += `&week_id=eq.${encodeURIComponent(weekId())}`;
      const response = await fetch(url, { headers: { apikey: supabaseAnonKey } });
      const body = await readJson(response);
      if (!response.ok || !Array.isArray(body)) {
        return { ok: false, mode: "local", rows: local, error: body?.message || "Online board is unavailable" };
      }
      const rows = body.filter((row) => row.player_name !== "TestBot").map((row) => ({
        name: row.player_name,
        rank: row.rank_title,
        stars: scope === "world1" ? row.world1_stars : scope === "world2" ? row.world2_stars : scope === "week" ? row.week_stars : row.stars,
        gems: row.gems,
      }));
      return { ok: true, mode: "supabase", rows };
    },
  };
}
