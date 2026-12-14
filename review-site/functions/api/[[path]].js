// 쇼츠 검토 사이트 백엔드 (Cloudflare Pages Functions)
// 필요한 환경 변수 (Cloudflare Pages > 설정 > 변수):
//   GITHUB_TOKEN  : 이 저장소 전용 토큰 (Contents 읽기/쓰기, Actions 읽기/쓰기)
//   SITE_PASSWORD : 사이트 비밀번호
//   REPO          : (선택) 기본값 Seonghwa0905/reels-planning-sources
//   BRANCH        : (선택) 기본값 main

const CATALOG = "03-자동화/shorts-studio/auto/videos.json";
const WORKFLOW = "upload.yml";
const MAKE_WORKFLOW = "daily-short.yml";
const TOPICS = "03-자동화/shorts-studio/auto/topics.json";
const TOPIC_WORKFLOW = "topics.yml";
const TOPIC_RE = /^t-\d{8}-\d{4,6}-\d{1,2}$/;
const SESSION_DAYS = 30;
const TAG_RE = /^short-\d{8}-\d{4}$/;

// 실패한 제작 작업이 남긴 이유 (::error title=제작 실패::…) 읽기
async function failReason(env, runId) {
  const j = await gh(env, `/repos/${repo(env)}/actions/runs/${runId}/jobs`);
  if (!j.ok) return "";
  for (const job of (await j.json()).jobs || []) {
    const a = await gh(env, `/repos/${repo(env)}/check-runs/${job.id}/annotations`);
    if (!a.ok) continue;
    const hit = (await a.json()).find((x) => x.title === "제작 실패");
    if (hit) return hit.message || "";
  }
  return "";
}

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

const repo = (env) => env.REPO || "Seonghwa0905/reels-planning-sources";
const branch = (env) => env.BRANCH || "main";
const catalogUrl = (env) =>
  `https://api.github.com/repos/${repo(env)}/contents/${CATALOG.split("/").map(encodeURIComponent).join("/")}`;

function gh(env, url, init = {}) {
  return fetch(url.startsWith("http") ? url : `https://api.github.com${url}`, {
    ...init,
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "shorts-review-site",
      ...(init.headers || {}),
    },
  });
}

// ---------------------------------------------------------------- 로그인 (쿠키)

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function sameText(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function loggedIn(request, env) {
  const m = (request.headers.get("cookie") || "").match(/(?:^|;\s*)sess=([^;]+)/);
  if (!m) return false;
  const [exp, sig] = decodeURIComponent(m[1]).split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return sameText(sig, await hmac(env.SITE_PASSWORD, `sess:${exp}`));
}

async function login(request, env) {
  const { password = "" } = await request.json().catch(() => ({}));
  if (!sameText(String(password), env.SITE_PASSWORD)) {
    await new Promise((r) => setTimeout(r, 800));
    return json({ error: "비밀번호가 맞지 않아요." }, 401);
  }
  const exp = Date.now() + SESSION_DAYS * 864e5;
  const val = `${exp}.${await hmac(env.SITE_PASSWORD, `sess:${exp}`)}`;
  return json({ ok: true }, 200, {
    "set-cookie": `sess=${encodeURIComponent(val)}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`,
  });
}

// ---------------------------------------------------------------- 영상 목록 (videos.json)

const b64decode = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, "")), (c) => c.charCodeAt(0)));
function b64encode(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

async function readCatalog(env) {
  const r = await gh(env, `${catalogUrl(env)}?ref=${encodeURIComponent(branch(env))}`);
  if (r.status === 404) return { items: [], sha: null };
  if (!r.ok) throw new Error(`GitHub 읽기 실패 ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  return { items: JSON.parse(b64decode(d.content) || "[]"), sha: d.sha };
}

// 한 영상의 항목을 바꿔 저장. 동시에 다른 저장이 있으면 최대 3번 다시 시도.
async function updateEntry(env, id, fields, message) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { items, sha } = await readCatalog(env);
    const it = items.find((x) => x.id === id);
    if (!it) throw new Error("목록에 없는 영상이에요.");
    Object.assign(it, fields);
    const r = await gh(env, catalogUrl(env), {
      method: "PUT",
      body: JSON.stringify({
        message,
        branch: branch(env),
        sha,
        content: b64encode(JSON.stringify(items, null, 1)),
        committer: { name: "shorts-review-site", email: "41898282+github-actions[bot]@users.noreply.github.com" },
      }),
    });
    if (r.ok) return it;
    if (r.status !== 409 && r.status !== 422) throw new Error(`GitHub 저장 실패 ${r.status}: ${(await r.text()).slice(0, 200)}`);
  }
  throw new Error("저장이 겹쳤어요. 잠시 뒤 다시 눌러 주세요.");
}

// 목록에서 한 영상을 빼고 저장 (동시 저장 시 최대 3번 다시 시도)
async function removeEntry(env, id) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { items, sha } = await readCatalog(env);
    const rest = items.filter((x) => x.id !== id);
    if (rest.length === items.length) return;
    const r = await gh(env, catalogUrl(env), {
      method: "PUT",
      body: JSON.stringify({
        message: `삭제: ${id}`,
        branch: branch(env),
        sha,
        content: b64encode(JSON.stringify(rest, null, 1)),
        committer: { name: "shorts-review-site", email: "41898282+github-actions[bot]@users.noreply.github.com" },
      }),
    });
    if (r.ok) return;
    if (r.status !== 409 && r.status !== 422) throw new Error(`GitHub 저장 실패 ${r.status}`);
  }
  throw new Error("저장이 겹쳤어요. 잠시 뒤 다시 눌러 주세요.");
}

// 영상 파일(Release)과 태그까지 지우기
async function deleteRelease(env, tag) {
  const r = await gh(env, `/repos/${repo(env)}/releases/tags/${encodeURIComponent(tag)}`);
  if (r.ok) {
    const rel = await r.json();
    const d = await gh(env, `/repos/${repo(env)}/releases/${rel.id}`, { method: "DELETE" });
    if (!d.ok && d.status !== 404) throw new Error(`영상 파일 삭제 실패 (${d.status})`);
  }
  await gh(env, `/repos/${repo(env)}/git/refs/tags/${encodeURIComponent(tag)}`, { method: "DELETE" });
}

// ---------------------------------------------------------------- 주제 후보 (topics.json)

const topicsUrl = (env) =>
  `https://api.github.com/repos/${repo(env)}/contents/${TOPICS.split("/").map(encodeURIComponent).join("/")}`;

async function readTopics(env) {
  const r = await gh(env, `${topicsUrl(env)}?ref=${encodeURIComponent(branch(env))}`);
  if (r.status === 404) return { items: [], sha: null };
  if (!r.ok) throw new Error(`GitHub 읽기 실패 ${r.status}`);
  const d = await r.json();
  return { items: JSON.parse(b64decode(d.content) || "[]"), sha: d.sha };
}

// topics.json 을 고쳐서 저장. change(items)가 결과를 돌려줌. 동시 저장이면 최대 3번 다시 시도.
async function editTopics(env, change, message) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { items, sha } = await readTopics(env);
    const result = change(items);
    const body = { message, branch: branch(env), content: b64encode(JSON.stringify(items, null, 1)),
      committer: { name: "shorts-review-site", email: "41898282+github-actions[bot]@users.noreply.github.com" } };
    if (sha) body.sha = sha;
    const r = await gh(env, topicsUrl(env), { method: "PUT", body: JSON.stringify(body) });
    if (r.ok) return result;
    if (r.status !== 409 && r.status !== 422) throw new Error(`GitHub 저장 실패 ${r.status}`);
  }
  throw new Error("저장이 겹쳤어요. 잠시 뒤 다시 눌러 주세요.");
}

const nowKst = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16) + "+09:00";

async function topicApi(env, path, request) {
  if (path === "topics") {
    const { items } = await readTopics(env);
    const r = await gh(env, `/repos/${repo(env)}/actions/workflows/${TOPIC_WORKFLOW}/runs?per_page=3`);
    const runs = r.ok ? (await r.json()).workflow_runs || [] : [];
    return json({ items, suggesting: runs.some((x) => x.status !== "completed") });
  }
  const body = await request.json().catch(() => ({}));
  if (path === "topic") {
    const { id, action } = body;
    const to = { approve: "approved", reject: "rejected", reset: "proposed" }[action];
    if (!TOPIC_RE.test(id || "") || !to) return json({ error: "요청이 이상해요." }, 400);
    const it = await editTopics(env, (items) => {
      const t = items.find((x) => x.id === id);
      if (!t) throw new Error("목록에 없는 주제예요.");
      if (t.status === "made") throw new Error("이미 영상으로 만든 주제예요.");
      t.status = to; t.decided_at = nowKst();
      return t;
    }, `주제 ${{ approved: "확정", rejected: "빼기", proposed: "되돌리기" }[to]}: ${id}`);
    return json({ item: it });
  }
  if (path === "topic-add") {
    const title = String(body.title || "").trim().slice(0, 80);
    if (title.length < 4) return json({ error: "주제를 조금 더 길게 적어 주세요." }, 400);
    const it = await editTopics(env, (items) => {
      if (items.some((x) => x.title === title)) throw new Error("이미 있는 주제예요.");
      const k = nowKst(), id = `t-${k.slice(0, 10).replace(/-/g, "")}-${k.slice(11, 16).replace(":", "")}${String(Date.now() % 100).padStart(2, "0")}-0`;
      const t = { id, title, why: "직접 추가한 주제", score: null, status: "approved", by: "me", created_at: k, decided_at: k };
      items.push(t);
      return t;
    }, `주제 직접 추가: ${title}`);
    return json({ item: it });
  }
  if (path === "topics-more") {
    const r = await gh(env, `/repos/${repo(env)}/actions/workflows/${TOPIC_WORKFLOW}/dispatches`, {
      method: "POST",
      body: JSON.stringify({ ref: branch(env), inputs: { hint: String(body.hint || "").slice(0, 200) } }),
    });
    if (!r.ok) return json({ error: `후보를 부르지 못했어요 (${r.status}).` }, 502);
    return json({ ok: true });
  }
  return null;
}

// ---------------------------------------------------------------- 영상 파일 (Releases)

async function fileRedirect(env, request, tag, name, download = false) {
  const r = await gh(env, `/repos/${repo(env)}/releases/tags/${encodeURIComponent(tag)}`);
  if (!r.ok) return new Response("영상 파일을 찾지 못했어요.", { status: 404 });
  const asset = (await r.json()).assets.find((a) => a.name === name);
  if (!asset) return new Response("파일 없음", { status: 404 });
  const a = await gh(env, asset.url, { headers: { accept: "application/octet-stream" }, redirect: "manual" });
  const loc = a.headers.get("location");
  if (!loc) return new Response(`파일 주소를 받지 못했어요 (${a.status})`, { status: 502 });
  // GitHub 임시 주소는 "다운로드 파일(application/octet-stream)"로 내려줘서 아이폰 사파리가 재생을 못 함.
  // → 사이트가 대신 받아서 올바른 형식(video/mp4)과 구간 요청(Range)을 그대로 넘겨줌.
  const range = request.headers.get("range");
  const up = await fetch(loc, { headers: range ? { range } : {} });
  if (!up.ok && up.status !== 206) return new Response(`파일을 받지 못했어요 (${up.status})`, { status: 502 });
  const h = new Headers({
    "content-type": TYPES[name.split(".").pop()] || "application/octet-stream",
    "accept-ranges": "bytes",
    "cache-control": "private, max-age=300",
    // ?dl=1 이면 파일로 저장 (네이버 클립에 올릴 영상 내려받기)
    "content-disposition": download ? `attachment; filename="${tag}.mp4"; filename*=UTF-8''${encodeURIComponent(name === "final.mp4" ? tag + ".mp4" : name)}` : "inline",
  });
  for (const k of ["content-length", "content-range", "etag", "last-modified"]) {
    const v = up.headers.get(k);
    if (v) h.set(k, v);
  }
  return new Response(up.body, { status: up.status, headers: h });
}

const TYPES = { mp4: "video/mp4", jpg: "image/jpeg", png: "image/png" };

// ---------------------------------------------------------------- 예약

async function schedule(env, body) {
  const { id, publish_at } = body;
  if (!TAG_RE.test(id || "")) return json({ error: "영상 ID가 이상해요." }, 400);
  const now = publish_at === "now"; // 바로 공개
  const t = now ? new Date(Date.now() + 3600e3) : new Date(publish_at);
  if (!now && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/.test(publish_at || "") || isNaN(t)) {
    return json({ error: "시간 형식이 이상해요." }, 400);
  }
  if (!now && t - Date.now() < 15 * 60e3) return json({ error: "공개 시각은 지금부터 15분 뒤 이후로 정해 주세요." }, 400);
  if (t - Date.now() > 180 * 864e5) return json({ error: "6개월 안쪽으로 정해 주세요." }, 400);

  const it = await updateEntry(
    env,
    id,
    { status: "uploading", publish_at: now ? new Date().toISOString() : publish_at, error: "", requested_at: new Date().toISOString() },
    now ? `바로 올리기 요청: ${id}` : `예약 요청: ${id}`,
  );
  const r = await gh(env, `/repos/${repo(env)}/actions/workflows/${WORKFLOW}/dispatches`, {
    method: "POST",
    body: JSON.stringify({ ref: branch(env), inputs: { tag: id, publish_at } }),
  });
  if (!r.ok) {
    const msg = `업로드 작업을 시작하지 못했어요 (${r.status}). 토큰의 Actions 권한을 확인해 주세요.`;
    await updateEntry(env, id, { status: "failed", error: msg }, `예약 실패: ${id}`).catch(() => {});
    return json({ error: msg }, 502);
  }
  return json({ ok: true, item: it });
}

// ---------------------------------------------------------------- 라우터

export async function onRequest({ request, env, params }) {
  if (!env.GITHUB_TOKEN || !env.SITE_PASSWORD) {
    return json({ error: "사이트 설정이 덜 됐어요: Cloudflare에 GITHUB_TOKEN, SITE_PASSWORD를 넣어 주세요." }, 500);
  }
  const path = (params.path || []).join("/");
  const method = request.method;

  try {
    if (path === "login" && method === "POST") return await login(request, env);
    if (path === "logout" && method === "POST") {
      return json({ ok: true }, 200, { "set-cookie": "sess=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict" });
    }
    if (!(await loggedIn(request, env))) return json({ error: "로그인이 필요해요." }, 401);

    if (path === "videos" && method === "GET") {
      const { items } = await readCatalog(env);
      items.sort((a, b) => (b.id || "").localeCompare(a.id || ""));
      return json({ items, repo: repo(env) });
    }

    let m = path.match(/^file\/(short-\d{8}-\d{4})\/(final\.mp4|thumbnail\.jpg|scene\d{1,2}\.jpg)$/);
    if (m && method === "GET") return await fileRedirect(env, request, m[1], m[2], new URL(request.url).searchParams.has("dl"));

    // 지금 제작 중인 영상이 있는지 (자동 제작 작업 상태)
    if (path === "making" && method === "GET") {
      const r = await gh(env, `/repos/${repo(env)}/actions/workflows/${MAKE_WORKFLOW}/runs?per_page=5`);
      if (!r.ok) return json({ running: [], error: `상태 확인 실패 (${r.status})` });
      const runs = (await r.json()).workflow_runs || [];
      const last = runs
        .filter((x) => x.status === "completed")
        .slice(0, 1)
        .map((x) => ({ ok: x.conclusion === "success", at: x.updated_at, url: x.html_url, id: x.id }))[0] || null;
      if (last && !last.ok) last.reason = await failReason(env, last.id).catch(() => "");
      return json({
        running: runs
          .filter((x) => x.status !== "completed")
          .map((x) => ({ started: x.run_started_at || x.created_at, url: x.html_url })),
        last,
      });
    }

    // 새 영상 지금 만들기 (방향 힌트 선택)
    if (path === "make" && method === "POST") {
      const { hint = "", series = "" } = await request.json().catch(() => ({}));
      const r = await gh(env, `/repos/${repo(env)}/actions/workflows/${MAKE_WORKFLOW}/dispatches`, {
        method: "POST",
        body: JSON.stringify({ ref: branch(env), inputs: { hint: String(hint).slice(0, 200), series: String(series).slice(0, 60) } }),
      });
      if (!r.ok) return json({ error: `제작을 시작하지 못했어요 (${r.status}). 토큰의 Actions 권한을 확인해 주세요.` }, 502);
      return json({ ok: true });
    }

    if ((path === "topics" && method === "GET") || (["topic", "topic-add", "topics-more"].includes(path) && method === "POST")) {
      const res = await topicApi(env, path, request);
      if (res) return res;
    }

    if (path === "schedule" && method === "POST") return await schedule(env, await request.json());

    if (path === "delete" && method === "POST") {
      const { id } = await request.json();
      if (!TAG_RE.test(id || "")) return json({ error: "영상 ID가 이상해요." }, 400);
      const { items } = await readCatalog(env);
      const it = items.find((x) => x.id === id);
      const stuck = it && it.status === "uploading" && Date.now() - new Date(it.requested_at || 0) > 30 * 60e3;
      // 예약·공개된 영상도 지울 수 있음 (사이트 목록과 보관 파일만 지움, 유튜브 영상은 그대로)
      if (it && it.status === "uploading" && !stuck) {
        return json({ error: "지금 유튜브에 올리는 중이라 잠깐만 기다렸다가 지워 주세요." }, 400);
      }
      await deleteRelease(env, id);
      await removeEntry(env, id);
      return json({ ok: true });
    }

    // 네이버 클립에 올렸다고 표시 / 되돌리기 (클립은 공식 업로드 API가 없어 직접 올림)
    if (path === "naver" && method === "POST") {
      const { id, done } = await request.json();
      if (!TAG_RE.test(id || "")) return json({ error: "영상 ID가 이상해요." }, 400);
      const it = await updateEntry(env, id, { naver_clip_at: done ? new Date().toISOString() : "" },
        `${done ? "네이버 클립 올림" : "네이버 클립 표시 취소"}: ${id}`);
      return json({ ok: true, item: it });
    }

    if ((path === "reject" || path === "restore") && method === "POST") {
      const { id } = await request.json();
      if (!TAG_RE.test(id || "")) return json({ error: "영상 ID가 이상해요." }, 400);
      const it = await updateEntry(
        env,
        id,
        { status: path === "reject" ? "rejected" : "ready", error: "" },
        `${path === "reject" ? "보류" : "되살리기"}: ${id}`,
      );
      return json({ ok: true, item: it });
    }

    return json({ error: "없는 주소예요." }, 404);
  } catch (e) {
    return json({ error: String(e.message || e) }, 500);
  }
}
