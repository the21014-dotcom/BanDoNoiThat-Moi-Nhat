import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "secret";

function getUser(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }

    const token = authHeader.split(" ")[1];

    return jwt.verify(token, JWT_SECRET) as { userId: string };
  } catch {
    return null;
  }
}

/////////////////////////////////////
// 📦 GET: CHI TIẾT 1 ĐƠN (UPGRADE)
/////////////////////////////////////
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = getUser(req);

  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const order = await prisma.order.findFirst({
    where: {
      id: params.id,
      userId: user.userId,
    },
    include: {
      user: {
        select: {
          fullName: true,
          phone: true,
          email: true,
        },
      },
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

  if (!order) {
    return NextResponse.json({ message: "Order not found" }, { status: 404 });
  }

  /////////////////////////////////////
  // 🎯 FORMAT DATA CHO FRONTEND
  /////////////////////////////////////
  const response = {
    ...order,

    customer: {
      name: order.user.fullName,
      phone: order.user.phone,
      email: order.user.email,
    },

    shippingInfo: {
      address: order.shipping?.address,
      city: order.shipping?.city,
      fullAddress: `${order.shipping?.address || ""}, ${
        order.shipping?.city || ""
      }`,
    },
  };

  return NextResponse.json({ order: response });
}