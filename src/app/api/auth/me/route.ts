import { NextResponse } from "next/server";
import { getSessionToken, validateSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const token = getSessionToken(request);

    if (!token) {
      return NextResponse.json(
        { success: false, message: "لم يتم تسجيل الدخول" },
        { status: 401 }
      );
    }

    const admin = await validateSession(token);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "انتهت صلاحية الجلسة" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      data: admin,
    });
  } catch (error) {
    console.error("Auth check error:", error);
    return NextResponse.json(
      { success: false, message: "حدث خطأ" },
      { status: 500 }
    );
  }
}
