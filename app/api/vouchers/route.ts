import { NextResponse } from "next/server";
import { PrismaClient, DiscountType } from "@prisma/client";

const prisma = new PrismaClient();

//////////////////////////////////////////////////
// Helper
//////////////////////////////////////////////////
function cleanData(obj: any) {
  return Object.fromEntries(
    Object.entries(obj).filter(([_, v]) => v !== undefined)
  );
}

//////////////////////////////////////////////////
// GET - Lấy danh sách voucher
//////////////////////////////////////////////////
export async function GET() {
  try {
    const vouchers = await prisma.voucher.findMany({
      include: {
        products: true,
        categories: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(vouchers);
  } catch (err) {
    return NextResponse.json({ error: "Lỗi GET" }, { status: 500 });
  }
}

//////////////////////////////////////////////////
// POST - CREATE | APPLY
//////////////////////////////////////////////////
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    //////////////////////////////////////////
    // 1. CREATE VOUCHER
    //////////////////////////////////////////
    if (action === "create") {
      const {
        code,
        description,
        discountType,
        discountValue,
        minOrderValue,
        maxDiscount,
        usageLimit,
        startDate,
        endDate,
        productIds,
        categoryIds,
      } = body;

      if (!code || !discountType || !discountValue) {
        return NextResponse.json({ error: "Thiếu dữ liệu" }, { status: 400 });
      }

      const voucher = await prisma.voucher.create({
        data: {
          code,
          description,
          discountType,
          discountValue,
          minOrderValue,
          maxDiscount,
          usageLimit,
          startDate: new Date(startDate),
          endDate: new Date(endDate),

          products: productIds
            ? {
                create: productIds.map((id: string) => ({
                  productId: id,
                })),
              }
            : undefined,

          categories: categoryIds
            ? {
                create: categoryIds.map((id: string) => ({
                  categoryId: id,
                })),
              }
            : undefined,
        },
      });

      return NextResponse.json(voucher);
    }

    //////////////////////////////////////////
    // 2. APPLY VOUCHER
    //////////////////////////////////////////
    if (action === "apply") {
      const { code, cartItems, totalAmount } = body;

      const voucher = await prisma.voucher.findUnique({
        where: { code },
        include: {
          products: true,
          categories: true,
        },
      });

      if (!voucher || !voucher.isActive) {
        return NextResponse.json(
          { error: "Voucher không tồn tại" },
          { status: 400 }
        );
      }

      const now = new Date();

      // Check thời gian
      if (now < voucher.startDate || now > voucher.endDate) {
        return NextResponse.json(
          { error: "Voucher hết hạn" },
          { status: 400 }
        );
      }

      // Check usage
      if (voucher.usageLimit && voucher.usedCount >= voucher.usageLimit) {
        return NextResponse.json(
          { error: "Voucher đã hết lượt" },
          { status: 400 }
        );
      }

      // Check min order
      if (voucher.minOrderValue && totalAmount < voucher.minOrderValue) {
        return NextResponse.json(
          { error: `Đơn >= ${voucher.minOrderValue}` },
          { status: 400 }
        );
      }

      //////////////////////////////////////////
      // CHECK PRODUCT
      //////////////////////////////////////////
      let valid = false;

      if (voucher.products.length === 0 && voucher.categories.length === 0) {
        valid = true;
      }

      const productIds = voucher.products.map((p) => p.productId);

      if (productIds.length > 0) {
        valid = cartItems.some((item: any) =>
          productIds.includes(item.productId)
        );
      }

      if (!valid) {
        return NextResponse.json(
          { error: "Không áp dụng cho sản phẩm này" },
          { status: 400 }
        );
      }

      //////////////////////////////////////////
      // TÍNH GIẢM GIÁ
      //////////////////////////////////////////
      let discount = 0;

      if (voucher.discountType === DiscountType.PERCENT) {
        discount = (totalAmount * voucher.discountValue) / 100;

        if (voucher.maxDiscount) {
          discount = Math.min(discount, voucher.maxDiscount);
        }
      }

      if (voucher.discountType === DiscountType.FIXED) {
        discount = voucher.discountValue;
      }

      const finalAmount = Math.max(totalAmount - discount, 0);

      return NextResponse.json({
        success: true,
        discount,
        finalAmount,
        voucherId: voucher.id,
      });
    }

    return NextResponse.json({ error: "Action không hợp lệ" }, { status: 400 });

  } catch (err) {
    console.log(err);
    return NextResponse.json({ error: "Lỗi POST" }, { status: 500 });
  }
}

//////////////////////////////////////////////////
// PUT - UPDATE
//////////////////////////////////////////////////
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, ...data } = body;

    if (!id) {
      return Response.json({ error: "Thiếu ID" }, { status: 400 });
    }

    const updated = await prisma.voucher.update({
      where: { id },
      data: {
        code: data.code,
        description: data.description,
        discountType: data.discountType,
        discountValue: Number(data.discountValue),

        minOrderValue: data.minOrderValue
          ? Number(data.minOrderValue)
          : null,

        maxDiscount: data.maxDiscount
          ? Number(data.maxDiscount)
          : null,

        usageLimit: data.usageLimit
          ? Number(data.usageLimit)
          : null,

        startDate: data.startDate
          ? new Date(data.startDate)
          : undefined,

        endDate: data.endDate
          ? new Date(data.endDate)
          : undefined,

        isActive: data.isActive,
      },
    });

    return Response.json(updated);
  } catch (err: any) {
    console.log("UPDATE ERROR:", err);
    return Response.json(
      { error: err.message },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// DELETE
//////////////////////////////////////////////////
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();

    await prisma.voucher.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: "Lỗi DELETE" }, { status: 500 });
  }
}