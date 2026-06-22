import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

// 🔐 Lấy user từ token
function getUserFromToken(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (!auth) return null;

  const token = auth.split(" ")[1];
const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);
console.log("DECODED:", decoded);
  try {
    const decoded: any = jwt.verify(
      token,
      process.env.JWT_SECRET!
    );
    return decoded;
    
  } catch {
    return null;
  }
  
}

// 🟢 POST: tạo review
export async function POST(req: NextRequest) {
  try {
    const user = getUserFromToken(req);

    if (!user) {
      return NextResponse.json(
        { message: "Chưa đăng nhập" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { productId, rating, comment } = body;

    if (!productId || !rating) {
      return NextResponse.json(
        { message: "Thiếu dữ liệu" },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { message: "Rating phải từ 1 đến 5" },
        { status: 400 }
      );
    }

    // 🔥 Check đã mua và đã giao
    const hasPurchased = await prisma.order.findFirst({
      where: {
        userId: user.userId,
        status: "DELIVERED",
        items: {
          some: {
            productId,
          },
        },
      },
    });

    if (!hasPurchased) {
      return NextResponse.json(
        { message: "Bạn chưa nhận sản phẩm này" },
        { status: 403 }
      );
    }

    // ❌ Check đã review chưa
    const existing = await prisma.review.findUnique({
      where: {
        userId_productId: {
          userId: user.userId,
          productId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { message: "Bạn đã đánh giá rồi" },
        { status: 400 }
      );
    }

    const review = await prisma.review.create({
      data: {
        userId: user.userId,
        productId,
        rating,
        comment,
      },
    });

    return NextResponse.json(review);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Lỗi server" },
      { status: 500 }
    );
  }
}