import { NextResponse } from "next/server";
import { destroySession, createClearSessionCookie, getSessionToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const token = getSessionToken(request);

    if (token) {
      await destroySession(token);
    }

    return NextResponse.json(
      { success: true, message: "تم تسجيل الخروج بنجاح" },
      {
        headers: { "Set-Cookie": createClearSessionCookie() },
      }
    );
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      { success: false, message: "حدث خطأ أثناء تسجيل الخروج" },
      { status: 500 }
    );
  }
}
