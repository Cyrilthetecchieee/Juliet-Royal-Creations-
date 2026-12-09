import { NextRequest } from "next/server";

export function verifyAdminPasscode(req: NextRequest): boolean {
  const expected = process.env.ADMIN_CONSOLE_PASSCODE || "JRC-ADMIN-2026";
  const provided = req.headers.get("x-admin-passcode") ?? "";
  return provided.trim() === expected;
}
