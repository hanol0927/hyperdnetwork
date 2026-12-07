import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * 관리자 인증
 *
 * 비밀번호는 코드에 넣지 않고 ADMIN_PASSWORD 환경 변수에서 읽습니다 (GitHub 저장소가 공개라서).
 * 로컬 개발(npm run dev)에서만 환경 변수가 없을 때 기본값을 씁니다.
 * 로그인하면 서명된 httpOnly 쿠키(12시간)를 발급합니다. 비밀번호를 바꾸면 기존 로그인은 모두 풀립니다.
 */

export const SESSION_COOKIE = "hyperd_admin";
/** 화면이 관리자 UI를 띄울지 판단하는 표시용 쿠키 (권한 없음, 서버는 항상 SESSION_COOKIE로 검증) */
export const UI_COOKIE = "hyperd_admin_ui";
const MAX_AGE = 60 * 60 * 12;

function adminPassword(): string | null {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  if (process.env.NODE_ENV === "development") return "hihihyperd";
  return null;
}

export function adminConfigured() {
  return adminPassword() !== null;
}

function secret(): string {
  const pw = adminPassword() ?? "";
  return process.env.ADMIN_SESSION_SECRET ?? createHash("sha256").update(`hyperd-wiki:${pw}`).digest("hex");
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function checkPassword(input: string) {
  const pw = adminPassword();
  if (!pw) return false;
  // 길이 차이로 정보가 새지 않도록 해시끼리 비교
  const h = (s: string) => createHash("sha256").update(s).digest("hex");
  return safeEqual(h(input), h(pw));
}

export function createSessionToken() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `admin.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined) {
  if (!token || !adminConfigured()) return false;
  const i = token.lastIndexOf(".");
  if (i < 0) return false;
  const payload = token.slice(0, i);
  const sig = token.slice(i + 1);
  if (!safeEqual(sig, sign(payload))) return false;
  const exp = Number(payload.split(".")[1]);
  return Number.isFinite(exp) && exp > Date.now() / 1000;
}

export async function isAdmin() {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookies() {
  const jar = await cookies();
  const secure = process.env.NODE_ENV === "production";
  jar.set(SESSION_COOKIE, createSessionToken(), { httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: MAX_AGE });
  jar.set(UI_COOKIE, "1", { httpOnly: false, secure, sameSite: "strict", path: "/", maxAge: MAX_AGE });
}

export async function clearSessionCookies() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(UI_COOKIE);
}

/** 관리자 API 공통: 권한이 없으면 401 응답을 돌려줍니다. */
export async function requireAdmin(): Promise<Response | null> {
  if (await isAdmin()) return null;
  return Response.json({ error: "관리자 로그인이 필요합니다." }, { status: 401 });
}
