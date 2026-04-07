import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const studentName = formData.get("studentName") as string;
    const parentImage = formData.get("parentImage") as File | null;

    if (!studentName || !studentName.trim()) {
      return NextResponse.json(
        { success: false, message: "يرجى إدخال اسم الطالبة" },
        { status: 400 }
      );
    }

    if (!parentImage) {
      return NextResponse.json(
        { success: false, message: "يرجى رفع صورة الهوية" },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(parentImage.type)) {
      return NextResponse.json(
        { success: false, message: "نوع الملف غير مسموح. يُرجى رفع صورة (JPG, PNG, WebP, GIF)" },
        { status: 400 }
      );
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (parentImage.size > maxSize) {
      return NextResponse.json(
        { success: false, message: "حجم الصورة كبير جداً. الحد الأقصى 5 ميجابايت" },
        { status: 400 }
      );
    }

    // Save the image
    const bytes = await parentImage.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const ext = parentImage.name.split(".").pop();
    const fileName = `${timestamp}_${randomStr}.${ext}`;

    const uploadDir = path.join(process.cwd(), "public", "uploads");

    // Ensure upload directory exists
    await mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, fileName);
    await writeFile(filePath, buffer);

    // Save to database
    const checkoutRequest = await db.checkoutRequest.create({
      data: {
        studentName: studentName.trim(),
        parentImage: `/uploads/${fileName}`,
        status: "pending",
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم إرسال الطلب بنجاح",
      data: checkoutRequest,
    });
  } catch (error) {
    console.error("Error creating request:", error);
    return NextResponse.json(
      { success: false, message: "حدث خطأ أثناء معالجة الطلب" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const requests = await db.checkoutRequest.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Error fetching requests:", error);
    return NextResponse.json(
      { success: false, message: "حدث خطأ أثناء جلب الطلبات" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { success: false, message: "بيانات غير مكتملة" },
        { status: 400 }
      );
    }

    if (!["pending", "approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "حالة غير صالحة" },
        { status: 400 }
      );
    }

    const updatedRequest = await db.checkoutRequest.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث الحالة بنجاح",
      data: updatedRequest,
    });
  } catch (error) {
    console.error("Error updating request:", error);
    return NextResponse.json(
      { success: false, message: "حدث خطأ أثناء تحديث الحالة" },
      { status: 500 }
    );
  }
}
