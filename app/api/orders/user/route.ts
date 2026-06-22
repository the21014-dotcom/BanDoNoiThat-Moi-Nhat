import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "secret";

/////////////////////////////////////
// 🔐 GET USER
/////////////////////////////////////
function getUser(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: string;
    };

    return decoded;
  } catch {
    return null;
  }
}

/////////////////////////////////////
// 📦 GET: DANH SÁCH ĐƠN HÀNG
/////////////////////////////////////
export async function GET(req: Request) {
  const user = getUser(req);

  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: user.userId },
    orderBy: { createdAt: "desc" },

    include: {
      items: {
        include: {
          product: {
            include: { images: true },
          },
          variant: true,
        },
      },
      payment: true,
      shipping: true,
      voucher: true,
    },
  });

  return NextResponse.json({ orders });
}