import { NextResponse } from "next/server";
import {
  PrismaClient,
  OrderStatus,
  PaymentStatus,
} from "@prisma/client";

const prisma = new PrismaClient();

////////////////////////////////////////////////////
// 📦 GET: DANH SÁCH ORDER
////////////////////////////////////////////////////
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const orderId = searchParams.get("orderId");
    const customer = searchParams.get("customer");
    const paymentStatus = searchParams.get("paymentStatus");
    const status = searchParams.get("status");

    const orders = await prisma.order.findMany({
      where: {
        ////////////////////////////////////////////
        // 🔍 TÌM THEO MÃ ĐƠN
        ////////////////////////////////////////////
        ...(orderId && {
          id: {
            contains: orderId,
          },
        }),

        ////////////////////////////////////////////
        // 🔍 TÌM THEO KHÁCH HÀNG
        ////////////////////////////////////////////
        ...(customer && {
          user: {
            fullName: {
              contains: customer,
            },
          },
        }),

        ////////////////////////////////////////////
        // 📦 FILTER STATUS
        ////////////////////////////////////////////
        ...(status && {
          status: status as OrderStatus,
        }),

        ////////////////////////////////////////////
        // 💳 FILTER PAYMENT STATUS
        ////////////////////////////////////////////
        ...(paymentStatus && {
          paymentStatus: paymentStatus as PaymentStatus,
        }),
      },

      orderBy: {
        createdAt: "desc",
      },

      include: {
        user: true,

        items: {
          include: {
            product: {
              include: {
                images: true,
              },
            },

            variant: true,
          },
        },

        shipping: true,
        payment: true,
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Lỗi khi lấy danh sách order",
      },
      {
        status: 500,
      }
    );
  }
}

////////////////////////////////////////////////////
// 🔍 POST: CHI TIẾT ORDER
////////////////////////////////////////////////////
export async function POST(req: Request) {
  try {
    const { orderId } = await req.json();

    const order = await prisma.order.findUnique({
      where: {
        id: orderId,
      },

      include: {
        user: true,

        items: {
          include: {
            product: {
              include: {
                images: true,
              },
            },

            variant: true,
          },
        },

        shipping: true,
        payment: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        {
          message: "Không tìm thấy order",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Lỗi khi lấy chi tiết order",
      },
      {
        status: 500,
      }
    );
  }
}

////////////////////////////////////////////////////
// ✏️ PATCH: UPDATE STATUS / HUỶ ĐƠN
////////////////////////////////////////////////////
export async function PATCH(req: Request) {
  try {
    const { orderId, status } = await req.json();

    ////////////////////////////////////////////
    // CHECK ORDER
    ////////////////////////////////////////////
    const existingOrder = await prisma.order.findUnique({
      where: {
        id: orderId,
      },
    });

    if (!existingOrder) {
      return NextResponse.json(
        {
          message: "Order không tồn tại",
        },
        {
          status: 404,
        }
      );
    }

    ////////////////////////////////////////////
    // UPDATE STATUS
    ////////////////////////////////////////////
    const updated = await prisma.order.update({
      where: {
        id: orderId,
      },

      data: {
        status,
      },
    });

    return NextResponse.json({
      message:
        status === "CANCELLED"
          ? "Huỷ đơn thành công"
          : "Cập nhật trạng thái thành công",

      order: updated,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Lỗi khi cập nhật trạng thái",
      },
      {
        status: 500,
      }
    );
  }
}

////////////////////////////////////////////////////
// 💳 PUT: UPDATE PAYMENT STATUS
////////////////////////////////////////////////////
export async function PUT(req: Request) {
  try {
    const { orderId, paymentStatus } = await req.json();

    ////////////////////////////////////////////
    // CHECK ORDER
    ////////////////////////////////////////////
    const existingOrder = await prisma.order.findUnique({
      where: {
        id: orderId,
      },
    });

    if (!existingOrder) {
      return NextResponse.json(
        {
          message: "Order không tồn tại",
        },
        {
          status: 404,
        }
      );
    }

    ////////////////////////////////////////////
    // UPDATE PAYMENT
    ////////////////////////////////////////////
    const updated = await prisma.order.update({
      where: {
        id: orderId,
      },

      data: {
        paymentStatus,
      },
    });

    return NextResponse.json({
      message: "Cập nhật thanh toán thành công",
      order: updated,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Lỗi khi cập nhật thanh toán",
      },
      {
        status: 500,
      }
    );
  }
}

////////////////////////////////////////////////////
// ❌ DELETE: XOÁ VĨNH VIỄN ORDER
////////////////////////////////////////////////////
export async function DELETE(req: Request) {
  try {
    const { orderId } = await req.json();

    ////////////////////////////////////////////
    // CHECK ORDER
    ////////////////////////////////////////////
    const existingOrder = await prisma.order.findUnique({
      where: {
        id: orderId,
      },
    });

    if (!existingOrder) {
      return NextResponse.json(
        {
          message: "Order không tồn tại",
        },
        {
          status: 404,
        }
      );
    }

    ////////////////////////////////////////////
    // XOÁ ORDER ITEMS
    ////////////////////////////////////////////
    await prisma.orderItem.deleteMany({
      where: {
        orderId,
      },
    });

    ////////////////////////////////////////////
    // XOÁ PAYMENT
    ////////////////////////////////////////////
    await prisma.payment.deleteMany({
      where: {
        orderId,
      },
    });

    ////////////////////////////////////////////
    // XOÁ SHIPPING
    ////////////////////////////////////////////
    await prisma.shipping.deleteMany({
      where: {
        orderId,
      },
    });

    ////////////////////////////////////////////
    // XOÁ ORDER
    ////////////////////////////////////////////
    await prisma.order.delete({
      where: {
        id: orderId,
      },
    });

    return NextResponse.json({
      message: "Đã xoá order vĩnh viễn",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Lỗi khi xoá order",
      },
      {
        status: 500,
      }
    );
  }
}