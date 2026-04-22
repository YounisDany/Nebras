import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentName = searchParams.get("studentName");

    if (!studentName || !studentName.trim()) {
      return NextResponse.json(
        { success: false, message: "يرجى إدخال اسم الطالبة" },
        { status: 400 }
      );
    }

    const requests = await db.checkoutRequest.findMany({
      where: {
        studentName: {
          contains: studentName.trim(),
        },
      },
      orderBy: { createdAt: "desc" },
    });

    if (requests.length === 0) {
      return NextResponse.json({
        success: true,
        message: "لم يتم العثور على طلبات",
        data: [],
      });
    }

    return NextResponse.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Error searching requests:", error);
    return NextResponse.json(
      { success: false, message: "حدث خطأ أثناء البحث" },
      { status: 500 }
    );
  }
}
