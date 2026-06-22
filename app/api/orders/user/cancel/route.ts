import { NextResponse } from "next/server";
import { PrismaClient, OrderStatus } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "secret";

function getUser(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) return null;

    const token = authHeader.split(" ")[1];
    return jwt.verify(token, JWT_SECRET) as { userId: string };
  } catch {
    return null;
  }
}

/////////////////////////////////////////////////
// ❌ HỦY ĐƠN + HOÀN STOCK
/////////////////////////////////////////////////
export async function PATCH(req: Request) {
  const user = getUser(req);

  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { orderId } = await req.json();

  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      userId: user.userId,
    },
    include: {
      items: true,
    },
  });

  if (!order) {
    return NextResponse.json({ message: "Order not found" }, { status: 404 });
  }

  if (order.status !== "PENDING" && order.status !== "CONFIRMED") {
    return NextResponse.json(
      { message: "Không thể hủy đơn này" },
      { status: 400 }
    );
  }

  /////////////////////////////////////////////
  // 🔥 TRANSACTION (QUAN TRỌNG)
  /////////////////////////////////////////////
  await prisma.$transaction(async (tx) => {
    // 1. Hoàn stock
    for (const item of order.items) {
      if (item.variantId) {
        // 👉 có variant
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      } else {
        // 👉 không có variant
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }
    }

    // 2. Update trạng thái đơn
    await tx.order.update({
      where: { id: orderId },
      data: {
        status: OrderStatus.CANCELLED,
      },
    });
  });

  return NextResponse.json({ message: "Đã hủy đơn hàng" });
}