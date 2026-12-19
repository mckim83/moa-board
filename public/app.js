// 모든 페이지가 같이 쓰는 함수 모음 (Supabase 연동)

// Supabase 프로젝트 설정 (공개 키: RLS가 데이터를 보호하므로 브라우저에 두어도 안전합니다)
const SUPABASE_URL = "https://iwakkshesndzhnnrxwbk.supabase.co";
const SUPABASE_KEY = "sb_publishable_qRb-yJilxjrmSvjCW4RdSQ_vx9q2di7";
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

// 카드 색: CSS 클래스 이름 → 화면에 보이는 이름
const CARD_COLORS = {
  butter: "노랑", peach: "살구", mint: "민트",
  sky: "하늘", lilac: "라벤더", paper: "흰색",
};

// 태그를 만든다. 글자는 textContent로 넣어서 HTML로 해석되지 않게 한다.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function toast(message) {
  let box = document.querySelector(".toast");
  if (!box) box = document.body.appendChild(el("div", "toast"));
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), 2600);
}

// Supabase 영어 오류 메시지를 한국어로 바꾼다
function koError(err) {
  const m = (err?.message || String(err || "")).toLowerCase();
  if (m.includes("invalid login credentials")) return new Error("이메일 또는 비밀번호가 맞지 않습니다.");
  if (m.includes("user already registered")) return new Error("이미 가입된 이메일입니다. 로그인 탭에서 들어오세요.");
  if (m.includes("password should be at least")) return new Error("비밀번호를 6자 이상으로 정해 주세요.");
  if (m.includes("unable to validate email") || m.includes("invalid format")) return new Error("올바른 이메일 주소를 입력해 주세요.");
  if (m.includes("email not confirmed")) return new Error("이메일 인증이 필요합니다.");
  if (m.includes("rate limit")) return new Error("요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.");
  if (m.includes("row-level security")) return new Error("권한이 없습니다.");
  if (m.includes("maximum allowed size") || m.includes("payload too large")) return new Error("사진 파일이 너무 큽니다. 1MB 이하로 올려 주세요.");
  return new Error(err?.message || "알 수 없는 오류가 발생했습니다.");
}

// ---------- 계정 (Supabase Auth) ----------

async function signUp(email, password) {
  email = email.trim().toLowerCase();
  if (password.length < 6) throw new Error("비밀번호를 6자 이상으로 정해 주세요.");
  const { data, error } = await sb.auth.signUp({ email, password });
  if (error) throw koError(error);
  if (!data.session) throw new Error("가입은 되었지만 로그인 세션을 받지 못했습니다. 잠시 후 로그인해 주세요.");
  return { id: data.user.id, email: data.user.email };
}

async function signIn(email, password) {
  email = email.trim().toLowerCase();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw koError(error);
  return { id: data.user.id, email: data.user.email };
}

async function signOut() {
  const { error } = await sb.auth.signOut();
  if (error) throw koError(error);
}

async function currentUser() {
  if (!sb) return null;
  const { data: { user } } = await sb.auth.getUser();
  return user ? { id: user.id, email: user.email } : null;
}

// ---------- 보드 (Supabase Database) ----------

// 내 보드, 최신순. 보드마다 card_count(카드 수)를 붙인다
async function listMyBoards(userId) {
  const { data, error } = await sb
    .from("boards")
    .select("*, cards(count)")
    .eq("owner", userId)
    .order("created_at", { ascending: false });
  if (error) throw koError(error);
  return (data || []).map(b => ({
    ...b,
    card_count: b.cards?.[0]?.count ?? 0,
  }));
}

async function createBoard({ title, description }) {
  const user = await currentUser();
  if (!user) throw new Error("로그인이 필요합니다");
  const { data, error } = await sb
    .from("boards")
    .insert({ owner: user.id, title, description: description || null })
    .select()
    .single();
  if (error) throw koError(error);
  return data;
}

async function getBoard(id) {
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await sb
    .from("boards")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw koError(error);
  return data || null;
}

// ---------- 카드 (Supabase Database + Storage + Realtime) ----------

// 최근 300장만 돌려준다
async function listCards(boardId) {
  const { data, error } = await sb
    .from("cards")
    .select("*")
    .eq("board_id", boardId)
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw koError(error);
  return data || [];
}

async function uploadCardImage(boardId, blob) {
  const name = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)) + ".jpg";
  const path = boardId + "/" + name;
  const { error } = await sb.storage
    .from("card-images")
    .upload(path, blob, { contentType: "image/jpeg", cacheControl: "3600", upsert: false });
  if (error) throw koError(error);
  const { data } = sb.storage.from("card-images").getPublicUrl(path);
  return data.publicUrl;
}

async function addCard({ board_id, author_name, content, color, image_url }) {
  const { data, error } = await sb
    .from("cards")
    .insert({ board_id, author_name, content, color, image_url: image_url || null })
    .select()
    .single();
  if (error) throw koError(error);
  return data;
}

// 보드 주인만 지울 수 있다 (RLS로 DB에서도 강제됨)
async function deleteCard(id) {
  const { error } = await sb
    .from("cards")
    .delete()
    .eq("id", id);
  if (error) throw koError(error);
}

// 보드의 카드 추가·삭제를 실시간으로 구독한다
function watchCards(boardId, { onInsert, onDelete, onStatus } = {}) {
  const channel = sb
    .channel("board:" + boardId)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "cards", filter: "board_id=eq." + boardId },
      payload => onInsert?.(payload.new)
    )
    .on(
      "postgres_changes",
      { event: "DELETE", schema: "public", table: "cards", filter: "board_id=eq." + boardId },
      payload => onDelete?.(payload.old?.id)
    )
    .subscribe(status => onStatus?.(status));

  return () => sb.removeChannel(channel);
}

// ---------- 공통 유틸 ----------

function boardLink(id) {
  return new URL("board.html?id=" + id, location.href).href;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("링크를 복사했습니다");
  } catch {
    prompt("아래 링크를 복사하세요", text);
  }
}

function timeAgo(iso) {
  const sec = Math.round((new Date(iso) - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("ko", { numeric: "auto" });
  for (const [unit, size] of [["day", 86400], ["hour", 3600], ["minute", 60]]) {
    if (Math.abs(sec) >= size) return rtf.format(Math.round(sec / size), unit);
  }
  return "방금";
}
