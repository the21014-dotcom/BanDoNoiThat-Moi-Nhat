import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import { PaymentStatus, OrderStatus } from "@prisma/client";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "secret";

//////////////////////////////////////
// 🚚 SHIPPING CONFIG
//////////////////////////////////////
const SHIPPING_FEE = 30000;

function calcShipping(total: number) {
  return total > 500000 ? 0 : SHIPPING_FEE;
}

//////////////////////////////////////
// 🔐 GET USER FROM TOKEN
//////////////////////////////////////
function getUser(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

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

//////////////////////////////////////
// 🛒 GET CART
//////////////////////////////////////
export async function GET(req: Request) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const cart = await prisma.cart.findUnique({
    where: { userId: user.userId },
    include: {
      items: {
        include: {
          product: { include: { images: true } },
          variant: true,
        },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    return NextResponse.json({ message: "Cart empty" }, { status: 400 });
  }

  let total = 0;

  const items = cart.items.map((item) => {
    const price =
      item.variant?.price ||
      item.product.salePrice ||
      item.product.price;

    const subtotal = price * item.quantity;
    total += subtotal;

    return { ...item, price, subtotal };
  });

  const shippingFee = calcShipping(total);

  return NextResponse.json({
    items,
    total,
    shippingFee,
    finalTotal: total + shippingFee,
  });
}

//////////////////////////////////////
// 🎟️ APPLY VOUCHER
//////////////////////////////////////
export async function PATCH(req: Request) {
  try {
    const user = getUser(req);
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { code } = await req.json();

    //////////////////////////////////////
    // 🛒 GET CART
    //////////////////////////////////////
    const cart = await prisma.cart.findUnique({
      where: { userId: user.userId },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        { message: "Giỏ hàng trống" },
        { status: 400 }
      );
    }

    //////////////////////////////////////
    // 💰 TÍNH TOTAL
    //////////////////////////////////////
    let total = 0;

    for (const item of cart.items) {
      const price =
        item.variant?.price ||
        item.product.salePrice ||
        item.product.price;

      total += price * item.quantity;
    }

    //////////////////////////////////////
    // 🎟️ GET VOUCHER
    //////////////////////////////////////
    const voucher = await prisma.voucher.findUnique({
      where: { code },
    });

    if (!voucher || !voucher.isActive) {
      return NextResponse.json(
        { message: "Voucher không hợp lệ" },
        { status: 400 }
      );
    }

    //////////////////////////////////////
    // 🔥 CHECK USER ĐÃ DÙNG CHƯA
    //////////////////////////////////////
    const used = await prisma.order.findFirst({
      where: {
        userId: user.userId,
        voucherId: voucher.id,
        NOT: {
          paymentStatus: "FAILED", // bỏ qua đơn fail
        },
      },
    });

    if (used) {
      return NextResponse.json(
        { message: "Bạn đã sử dụng mã này rồi" },
        { status: 400 }
      );
    }

    //////////////////////////////////////
    // ⏰ CHECK DATE
    //////////////////////////////////////
    const now = new Date();

    if (now < voucher.startDate || now > voucher.endDate) {
      return NextResponse.json(
        { message: "Voucher đã hết hạn" },
        { status: 400 }
      );
    }

    //////////////////////////////////////
    // 🔢 CHECK LIMIT
    //////////////////////////////////////
    if (voucher.usageLimit && voucher.usedCount >= voucher.usageLimit) {
      return NextResponse.json(
        { message: "Voucher đã hết lượt sử dụng" },
        { status: 400 }
      );
    }

    //////////////////////////////////////
    // 💸 CHECK MIN ORDER
    //////////////////////////////////////
    if (voucher.minOrderValue && total < voucher.minOrderValue) {
      return NextResponse.json(
        { message: "Đơn hàng chưa đủ điều kiện áp dụng" },
        { status: 400 }
      );
    }

    //////////////////////////////////////
    // 💵 CALC DISCOUNT
    //////////////////////////////////////
    let discount = 0;

    if (voucher.discountType === "PERCENT") {
      discount = (total * voucher.discountValue) / 100;

      if (voucher.maxDiscount) {
        discount = Math.min(discount, voucher.maxDiscount);
      }
    } else {
      discount = voucher.discountValue;
    }

    //////////////////////////////////////
    // 🚚 SHIPPING
    //////////////////////////////////////
    const shippingFee = calcShipping(total);

    //////////////////////////////////////
    // 🎯 FINAL TOTAL
    //////////////////////////////////////
    const finalTotal = Math.max(total - discount + shippingFee, 0);

    //////////////////////////////////////
    // ✅ RESPONSE
    //////////////////////////////////////
    return NextResponse.json({
      discount,
      shippingFee,
      finalTotal,
      voucherId: voucher.id,
      code: voucher.code,
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Lỗi server" },
      { status: 500 }
    );
  }
}

//////////////////////////////////////
// 📦 CREATE ORDER
//////////////////////////////////////
export async function POST(req: Request) {
  try {
    const user = getUser(req);
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { address, city, voucherId } = await req.json();

    if (!address || !city) {
      return NextResponse.json({ message: "Thiếu địa chỉ" }, { status: 400 });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: user.userId },
      include: {
        items: { include: { product: true, variant: true } },
      },
    });

    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ message: "Cart empty" }, { status: 400 });
    }

    ////////////////////////////////////////
    // CHECK STOCK
    ////////////////////////////////////////
    for (const item of cart.items) {
      if (item.variantId) {
        const variant = await prisma.productVariant.findUnique({
          where: { id: item.variantId },
        });

        if (!variant || (variant.stock ?? 0) < item.quantity) {
          return NextResponse.json(
            { message: `Không đủ hàng: ${item.product.name}` },
            { status: 400 }
          );
        }
      } else {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
        });

        if (!product || product.stock < item.quantity) {
          return NextResponse.json(
            { message: `Không đủ hàng: ${product?.name}` },
            { status: 400 }
          );
        }
      }
    }

    ////////////////////////////////////////
    // TOTAL
    ////////////////////////////////////////
    let total = 0;

    const orderItems = cart.items.map((item) => {
      const price =
        item.variant?.price ||
        item.product.salePrice ||
        item.product.price;

      total += price * item.quantity;

      return {
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
        price,
      };
    });

    ////////////////////////////////////////
    // VOUCHER
    ////////////////////////////////////////
    let discount = 0;
    let validVoucher: any = null;

    if (voucherId) {
      const voucher = await prisma.voucher.findUnique({
        where: { id: voucherId },
      });

      if (voucher && voucher.isActive) {
        if (voucher.discountType === "PERCENT") {
          discount = (total * voucher.discountValue) / 100;
          if (voucher.maxDiscount) {
            discount = Math.min(discount, voucher.maxDiscount);
          }
        } else {
          discount = voucher.discountValue;
        }

        validVoucher = voucher;
      }
    }

    ////////////////////////////////////////
    // SHIPPING + FINAL TOTAL
    ////////////////////////////////////////
    const shippingFee = calcShipping(total);
    const finalTotal = Math.max(total - discount + shippingFee, 0);

    ////////////////////////////////////////
    // TRANSACTION
    ////////////////////////////////////////
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId: user.userId,
          totalAmount: finalTotal,
          discount,
          voucherId: validVoucher?.id,
          items: { create: orderItems },
          shipping: {
            create: {
              address,
              city,
              status: "PENDING",
            },
          },
        },
      });

      if (voucherId) {
        await tx.voucher.update({
          where: { id: voucherId },
          data: { usedCount: { increment: 1 } },
        });
      }

      for (const item of cart.items) {
        if (item.variantId) {
          await tx.productVariant.updateMany({
            where: { id: item.variantId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
        } else {
          await tx.product.updateMany({
            where: { id: item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
        }
      }

      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return newOrder;
    });

    return NextResponse.json({
      message: "Đặt hàng thành công",
      order,
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Lỗi server" },
      { status: 500 }
    );
  }
}

//////////////////////////////////////
// 💳 PAYMENT
//////////////////////////////////////
export async function PUT(req: Request) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { orderId, method } = await req.json();

  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!order) {
    return NextResponse.json({ message: "Order not found" }, { status: 404 });
  }

  let paymentStatus: PaymentStatus =
    method === "BANK" ? PaymentStatus.PAID : PaymentStatus.PENDING;

  const payment = await prisma.payment.create({
    data: {
      orderId,
      method,
      amount: order.totalAmount, 
      status: paymentStatus,
    },
  });

  await prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus,
      status: OrderStatus.PENDING,
    },
  });

  return NextResponse.json({
    message: "Thanh toán thành công",
    payment,
  });
}