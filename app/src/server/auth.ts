import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { sql } from "./db";

const COOKIE = "be_session";
type Session = { kind: "student" | "teacher"; id: string };

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET 환경 변수(32자 이상)가 필요합니다.");
  return new TextEncoder().encode(s);
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 10);
export const checkPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export async function startSession(s: Session) {
  const token = await new SignJWT(s).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("180d").sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 180 });
}
export async function endSession() { (await cookies()).delete(COOKIE); }

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if ((payload.kind === "student" || payload.kind === "teacher") && typeof payload.id === "string") return { kind: payload.kind, id: payload.id };
  } catch {}
  return null;
}

export type Student = { id: string; login_id: string; nickname: string; class_id: string | null };
export type Teacher = { id: string; email: string; name: string; role: "teacher" | "super" };

export async function currentStudent(): Promise<Student | null> {
  const s = await getSession();
  if (!s || s.kind !== "student") return null;
  const [st] = await sql<Student[]>`select id, login_id, nickname, class_id from students where id = ${s.id}`;
  return st ?? null;
}
export async function currentTeacher(): Promise<Teacher | null> {
  const s = await getSession();
  if (!s || s.kind !== "teacher") return null;
  const [t] = await sql<Teacher[]>`select id, email, name, role from teachers where id = ${s.id}`;
  return t ?? null;
}

/** JSON API 용: 로그인한 학생이 없으면 401 */
export class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }
export async function needStudent() { const s = await currentStudent(); if (!s) throw new HttpError(401, "로그인이 필요해요"); return s; }
export async function needTeacher() { const t = await currentTeacher(); if (!t) throw new HttpError(401, "교사 로그인이 필요해요"); return t; }

/** 라우트 공통 오류 처리 */
export function route<T>(fn: () => Promise<T>) {
  return fn().then(
    (data) => Response.json(data ?? { ok: true }),
    (e: unknown) => {
      if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
      if (e && typeof e === "object" && "issues" in e) return Response.json({ error: "입력값을 확인해 주세요" }, { status: 400 });
      console.error(e);
      return Response.json({ error: "서버 오류가 났어요" }, { status: 500 });
    },
  );
}
