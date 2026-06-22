import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(
  req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;

    //////////////////////////////////////////////////
    // 1. PRODUCT
    //////////////////////////////////////////////////
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        images: true,
        variants: true,

        categories: {
          include: {
            category: true,
          },
        },

        reviews: {
          include: {
            user: {
              select: { fullName: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },

        voucherProducts: {
          include: {
            voucher: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Sản phẩm không tồn tại" },
        { status: 404 }
      );
    }

    //////////////////////////////////////////////////
    // 2. VOUCHER HỢP LỆ
    //////////////////////////////////////////////////
    const now = new Date();

    const validVouchers = product.voucherProducts
      .map((vp) => vp.voucher)
      .filter((v) => {
        if (!v) return false;

        return (
          v.isActive &&
          new Date(v.startDate) <= now &&
          new Date(v.endDate) >= now &&
          (!v.usageLimit || v.usedCount < v.usageLimit)
        );
      });

    //////////////////////////////////////////////////
    // 3. RELATED PRODUCTS
    //////////////////////////////////////////////////
    const categoryIds = product.categories.map(
      (c) => c.categoryId
    );

    const relatedProducts = await prisma.product.findMany({
      where: {
        id: { not: product.id },
        categories: {
          some: {
            categoryId: {
              in: categoryIds,
            },
          },
        },
      },
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        images: { take: 1 },
        variants: true,
      },
    });

    //////////////////////////////////////////////////
    // 4. RATING
    //////////////////////////////////////////////////
    const totalReviews = product.reviews.length;

    const avgRating =
      totalReviews > 0
        ? product.reviews.reduce(
            (sum, r) => sum + r.rating,
            0
          ) / totalReviews
        : 0;

    // 🔥 THÊM: thống kê số sao
    const ratingStats = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    };

    product.reviews.forEach((r) => {
      ratingStats[r.rating as 1 | 2 | 3 | 4 | 5]++;
    });

    //////////////////////////////////////////////////
    // 5. PRICE
    //////////////////////////////////////////////////
    const variantPrices = product.variants
      .map((v) => v.price)
      .filter((p) => p !== null);

    const basePrice =
      variantPrices.length > 0
        ? Math.min(...variantPrices)
        : product.price;

    const finalPrice = product.salePrice || basePrice;

    //////////////////////////////////////////////////
    // 6. STOCK
    //////////////////////////////////////////////////
    const totalStock = product.variants.reduce(
      (sum, v) => sum + (v.stock || 0),
      0
    );

    //////////////////////////////////////////////////
    // 7. RESPONSE
    //////////////////////////////////////////////////
    return NextResponse.json({
      ...product,

      stock: totalStock,
      finalPrice,

      // ⭐ NEW
      avgRating,
      totalReviews,
      ratingStats,

      vouchers: validVouchers,
      relatedProducts,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Lỗi khi lấy chi tiết sản phẩm" },
      { status: 500 }
    );
  }
}