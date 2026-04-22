import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword, createSession, createSessionCookie, ensureAdminExists } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    // Ensure default admin exists
    await ensureAdminExists();

    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { success: false, message: "يرجى إدخال اسم المستخدم وكلمة المرور" },
        { status: 400 }
      );
    }

    // Find admin by username
    const admin = await db.admin.findUnique({
      where: { username: username.trim() },
    });

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "اسم المستخدم أو كلمة المرور غير صحيحة" },
        { status: 401 }
      );
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, admin.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, message: "اسم المستخدم أو كلمة المرور غير صحيحة" },
        { status: 401 }
      );
    }

    // Create session
    const token = await createSession(admin.id);
    const cookie = createSessionCookie(token);

    return NextResponse.json(
      {
        success: true,
        message: "تم تسجيل الدخول بنجاح",
        data: {
          id: admin.id,
          username: admin.username,
        },
      },
      {
        headers: { "Set-Cookie": cookie },
      }
    );
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, message: "حدث خطأ أثناء تسجيل الدخول" },
      { status: 500 }
    );
  }
}
