import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "secret";

//////////////////////////////
// 🔐 GET USER FROM TOKEN
//////////////////////////////
function getUser(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: string;
      role: string;
    };

    return decoded;
  } catch {
    return null;
  }
}

//////////////////////////////
// 💳 GET: LẤY ORDER ĐỂ THANH TOÁN
//////////////////////////////
export async function GET(req: Request) {
  try {
    const user = getUser(req);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("orderId");

    if (!orderId) {
      return NextResponse.json(
        { message: "Thiếu orderId" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
        shipping: true,
        payment: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { message: "Order không tồn tại" },
        { status: 404 }
      );
    }

    // ❗ Bảo mật: chỉ cho xem order của chính user
    if (order.userId !== user.userId) {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403 }
      );
    }

    return NextResponse.json({
      id: order.id,
      items: order.items,
      total: order.totalAmount,
      discount: order.discount,
      paymentStatus: order.paymentStatus,
      shipping: order.shipping,
    });
  } catch (err) {
    console.error("PAYMENT GET ERROR:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}

//////////////////////////////
// 🔄 (OPTIONAL) CHECK PAYMENT STATUS
//////////////////////////////
export async function POST(req: Request) {
  try {
    const user = getUser(req);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { orderId } = await req.json();

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { message: "Order không tồn tại" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      paymentStatus: order.paymentStatus,
      orderStatus: order.status,
    });
  } catch (err) {
    console.error("CHECK PAYMENT ERROR:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}