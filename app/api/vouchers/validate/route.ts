import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { code, cartItems, totalAmount } = await req.json();

    const now = new Date();

    const voucher = await prisma.voucher.findUnique({
      where: { code },
      include: {
        products: true,
        categories: true,
      },
    });

    if (!voucher) {
      return NextResponse.json({ message: "Mã không tồn tại" }, { status: 400 });
    }

    // ❌ check trạng thái
    if (!voucher.isActive) {
      return NextResponse.json({ message: "Voucher không hoạt động" }, { status: 400 });
    }

    if (voucher.startDate > now || voucher.endDate < now) {
      return NextResponse.json({ message: "Voucher hết hạn" }, { status: 400 });
    }

    if (
      voucher.usageLimit &&
      voucher.usedCount >= voucher.usageLimit
    ) {
      return NextResponse.json({ message: "Voucher đã hết lượt" }, { status: 400 });
    }

    // ❌ check min order
    if (voucher.minOrderValue && totalAmount < voucher.minOrderValue) {
      return NextResponse.json(
        { message: `Đơn tối thiểu ${voucher.minOrderValue}` },
        { status: 400 }
      );
    }

    // 🎯 kiểm tra áp dụng sản phẩm / category
    let valid = true;

    if (voucher.products.length > 0) {
      const productIds = voucher.products.map(p => p.productId);

      valid = cartItems.some((item: any) =>
        productIds.includes(item.productId)
      );
    }

    if (voucher.categories.length > 0) {
      const categoryIds = voucher.categories.map(c => c.categoryId);

      valid = cartItems.some((item: any) =>
        item.product.categories.some((pc: any) =>
          categoryIds.includes(pc.categoryId)
        )
      );
    }

    if (!valid) {
      return NextResponse.json(
        { message: "Voucher không áp dụng cho sản phẩm này" },
        { status: 400 }
      );
    }

    // 🎯 tính discount
    let discount = 0;

    if (voucher.discountType === "PERCENT") {
      discount = (totalAmount * voucher.discountValue) / 100;

      if (voucher.maxDiscount) {
        discount = Math.min(discount, voucher.maxDiscount);
      }
    } else {
      discount = voucher.discountValue;
    }

    return NextResponse.json({
      voucher,
      discount,
      finalTotal: totalAmount - discount,
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Lỗi server" }, { status: 500 });
  }
}