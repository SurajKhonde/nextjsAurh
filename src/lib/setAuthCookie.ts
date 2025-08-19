import { cookies } from "next/headers";
import { generateToken } from "./jwt";

export async function setAuthCookie(userId: string, email: string) {
  const token = generateToken({ id: userId, email });

  const cookieStore = await cookies();
  cookieStore.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: "/",
  });

  return token;
}
