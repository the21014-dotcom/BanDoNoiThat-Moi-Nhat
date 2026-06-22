import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

//////////////////////////////////////////////////
// Build Category Tree
//////////////////////////////////////////////////
function buildCategoryTree(categories: any[]) {
  const map = new Map();
  const roots: any[] = [];

  categories.forEach((cat) => {
    map.set(cat.id, { ...cat, children: [] });
  });

  categories.forEach((cat) => {
    if (cat.parentId) {
      map.get(cat.parentId)?.children.push(map.get(cat.id));
    } else {
      roots.push(map.get(cat.id));
    }
  });

  return roots;
}

//////////////////////////////////////////////////
// GET HOME
//////////////////////////////////////////////////
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const keyword = searchParams.get("keyword");

    //////////////////////////////////////////////////
    // SEARCH PRODUCT
    //////////////////////////////////////////////////
    if (keyword) {
      const products = await prisma.product.findMany({
        where: {
          isActive: true,
          OR: [
            {
              name: {
                contains: keyword,
              },
            },
          ],
        },
        take: 20,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          images: true,
          variants: true,
          categories: {
            include: {
              category: true,
            },
          },
        },
      });

      return NextResponse.json({
        search: true,
        products,
      });
    }

    //////////////////////////////////////////////////
    // CATEGORY TREE
    //////////////////////////////////////////////////
    const allCategories = await prisma.category.findMany({
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    const categories = buildCategoryTree(allCategories);

    //////////////////////////////////////////////////
    // NEW PRODUCTS
    //////////////////////////////////////////////////
    const newProducts = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      take: 12,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        images: true,
        variants: true,
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    //////////////////////////////////////////////////
    // SALE PRODUCTS
    //////////////////////////////////////////////////
    const saleProducts = await prisma.product.findMany({
      where: {
        isActive: true,
        salePrice: {
          not: null,
        },
      },
      take: 12,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        images: true,
        variants: true,
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    //////////////////////////////////////////////////
    // BEST SELLING
    //////////////////////////////////////////////////
    const bestSellingRaw = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      include: {
        images: true,
        variants: true,
        orderItems: true,
      },
    });

    const bestSelling = bestSellingRaw
      .map((p) => ({
        ...p,
        sold: p.orderItems.reduce(
          (sum, i) => sum + i.quantity,
          0
        ),
      }))
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 8);

    //////////////////////////////////////////////////
    // CATEGORY PRODUCTS
    //////////////////////////////////////////////////
    const rootCategories = await prisma.category.findMany({
      where: {
        parentId: null,
      },
      take: 4,
    });

    const categoryProducts = await Promise.all(
      rootCategories.map(async (cat) => {
        const products = await prisma.product.findMany({
          where: {
            isActive: true,
            categories: {
              some: {
                categoryId: cat.id,
              },
            },
          },
          take: 8,
          orderBy: {
            createdAt: "desc",
          },
          include: {
            images: true,
            variants: true,
          },
        });

        return {
          ...cat,
          products,
        };
      })
    );

    //////////////////////////////////////////////////
    // FLASH SALE
    //////////////////////////////////////////////////
    const flashSale = await prisma.product.findMany({
      where: {
        isActive: true,
        salePrice: {
          not: null,
        },
        stock: {
          gt: 0,
        },
      },
      take: 6,
      orderBy: {
        updatedAt: "desc",
      },
      include: {
        images: true,
        variants: true,
      },
    });

    //////////////////////////////////////////////////
    // RESPONSE
    //////////////////////////////////////////////////
    return NextResponse.json({
      search: false,
      categories,
      newProducts,
      saleProducts,
      bestSelling,
      categoryProducts,
      flashSale,
    });

  } catch (error: any) {
    console.log("HOME API ERROR:", error);

    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}