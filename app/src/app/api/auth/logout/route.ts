import { endSession, route } from "@/server/auth";
export async function POST() { return route(async () => { await endSession(); return { ok: true }; }); }
