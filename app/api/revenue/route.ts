import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const type = searchParams.get("type") || "day";

    const preset = searchParams.get("preset"); 
    const keyword = searchParams.get("keyword"); // 🔍 search product

    const dateFilter: any = {};

    ////////////////////////////////////////
    // 📅 FILTER NHANH (preset)
    ////////////////////////////////////////

    const now = new Date();

    if (preset === "today") {
      const start = new Date();
      start.setHours(0, 0, 0, 0);

      dateFilter.createdAt = {
        gte: start,
        lte: new Date(),
      };
    }

    if (preset === "month") {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);

      dateFilter.createdAt = {
        gte: start,
        lte: new Date(),
      };
    }

    if (preset === "year") {
      const start = new Date(now.getFullYear(), 0, 1);

      dateFilter.createdAt = {
        gte: start,
        lte: new Date(),
      };
    }

    ////////////////////////////////////////
    // 📅 FILTER CUSTOM DATE
    ////////////////////////////////////////

    if (from && to) {
      dateFilter.createdAt = {
        gte: new Date(from),
        lte: new Date(to),
      };
    }

    ////////////////////////////////////////
    // 1. LẤY ORDER
    ////////////////////////////////////////

    const orders = await prisma.order.findMany({
  where: {
    ...dateFilter,

    status: {
      not: "CANCELLED",
    },

    paymentStatus: "PAID", 
  },

  include: {
    items: {
      include: {
        product: {
          include: {
            images: true,
          },
        },
      },
    },
  },
});

    ////////////////////////////////////////
    // 2. SUMMARY
    ////////////////////////////////////////

    let totalRevenue = 0;
    let totalDiscount = 0;
    let totalOrders = orders.length;

    orders.forEach((order) => {
      totalRevenue += order.totalAmount;
      totalDiscount += order.discount || 0;
    });

    ////////////////////////////////////////
    // 3. DOANH THU THEO THỜI GIAN
    ////////////////////////////////////////

    const revenueByTime: any = {};

    orders.forEach((order) => {
      const date = new Date(order.createdAt);
      let key = "";

      if (type === "day") {
        key = date.toISOString().split("T")[0];
      } else if (type === "month") {
        key = `${date.getFullYear()}-${date.getMonth() + 1}`;
      } else {
        key = `${date.getFullYear()}`;
      }

      if (!revenueByTime[key]) {
        revenueByTime[key] = 0;
      }

      revenueByTime[key] += order.totalAmount;
    });

    ////////////////////////////////////////
    // 4. PRODUCT STATS (CÓ SEARCH)
    ////////////////////////////////////////

    const productStats: any = {};

    orders.forEach((order) => {
      order.items.forEach((item: any) => {
        const name = item.product?.name || "";

        // 🔍 filter theo keyword
        if (keyword && !name.toLowerCase().includes(keyword.toLowerCase())) {
          return;
        }

        if (!productStats[item.productId]) {
          productStats[item.productId] = {
            productId: item.productId,
            name,
            image: item.product?.images?.[0]?.url || null,
            quantity: 0,
            revenue: 0,
          };
        }

        productStats[item.productId].quantity += item.quantity;
        productStats[item.productId].revenue +=
          item.price * item.quantity;
      });
    });

    const topProducts = Object.values(productStats)
      .sort((a: any, b: any) => b.quantity - a.quantity)
      .slice(0, 10);

    ////////////////////////////////////////
    // 5. CATEGORY
    ////////////////////////////////////////

    const categories = await prisma.category.findMany({
      include: {
        products: {
          include: {
            product: {
              include: {
                orderItems: true,
              },
            },
          },
        },
      },
    });

    const categoryStats = categories.map((cat) => {
      let revenue = 0;

      cat.products.forEach((pc) => {
        pc.product.orderItems.forEach((item) => {
          revenue += item.price * item.quantity;
        });
      });

      return {
        categoryId: cat.id,
        name: cat.name,
        revenue,
      };
    });

    ////////////////////////////////////////
    // 6. STATUS
    ////////////////////////////////////////

    const statusStats = await prisma.order.groupBy({
      by: ["status"],
      _count: true,
      _sum: {
        totalAmount: true,
      },
      where: {
        ...dateFilter,
      },
    });

    ////////////////////////////////////////
    // RESPONSE
    ////////////////////////////////////////

    return NextResponse.json({
      summary: {
        totalRevenue,
        totalDiscount,
        finalRevenue: totalRevenue - totalDiscount,
        totalOrders,
      },

      revenueByTime,

      topProducts,

      categoryStats,

      statusStats,
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Lỗi server" },
      { status: 500 }
    );
  }
}