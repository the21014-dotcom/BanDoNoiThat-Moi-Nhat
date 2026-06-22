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
// ✅ HOÀN THÀNH ĐƠN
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
  });

  if (!order) {
    return NextResponse.json({ message: "Order not found" }, { status: 404 });
  }

  // ❗ chỉ cho xác nhận khi đang giao
  if (order.status !== "SHIPPING") {
    return NextResponse.json(
      { message: "Đơn chưa giao, không thể xác nhận" },
      { status: 400 }
    );
  }

  await prisma.order.update({
    where: { id: orderId },
    data: {
      status: OrderStatus.DELIVERED,
    },
  });

  return NextResponse.json({ message: "Đã nhận hàng thành công" });
}