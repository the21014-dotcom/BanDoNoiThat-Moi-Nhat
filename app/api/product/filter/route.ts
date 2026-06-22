import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    //////////////////////////////////////////////////////
    // PARAMS
    //////////////////////////////////////////////////////

    const keyword = searchParams.get("keyword")?.trim();

    const categoryIds = searchParams.get("categoryIds");
    const materials = searchParams.get("materials");

    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");

    const sort = searchParams.get("sort");

    //////////////////////////////////////////////////////
    // WHERE
    //////////////////////////////////////////////////////

    const where: any = {
      isActive: true,
      AND: [],
    };

    //////////////////////////////////////////////////////
    // KEYWORD (SEARCH)
    //////////////////////////////////////////////////////

    if (keyword) {
      where.AND.push({
        OR: [
          {
            name: {
              contains: keyword,
            },
          },
          {
            description: {
              contains: keyword,
            },
          },
        ],
      });
    }

    //////////////////////////////////////////////////////
    // CATEGORY FILTER
    //////////////////////////////////////////////////////

    if (categoryIds) {
      const ids = categoryIds.split(",");

      where.AND.push({
        categories: {
          some: {
            categoryId: {
              in: ids,
            },
          },
        },
      });
    }

    //////////////////////////////////////////////////////
    // MATERIAL FILTER
    //////////////////////////////////////////////////////

    if (materials) {
      const list = materials.split(",");

      where.AND.push({
        material: {
          in: list,
        },
      });
    }

    //////////////////////////////////////////////////////
    // PRICE FILTER
    //////////////////////////////////////////////////////

    if (minPrice || maxPrice) {
      const price: any = {};

      if (minPrice) price.gte = Number(minPrice);
      if (maxPrice) price.lte = Number(maxPrice);

      where.AND.push({ price });
    }

    //////////////////////////////////////////////////////
    // CLEAN WHERE (QUAN TRỌNG)
    //////////////////////////////////////////////////////

    if (where.AND.length === 0) {
      delete where.AND;
    }

    //////////////////////////////////////////////////////
    // SORT
    //////////////////////////////////////////////////////

    let orderBy: any = { createdAt: "desc" };

    switch (sort) {
      case "price-asc":
        orderBy = { price: "asc" };
        break;

      case "price-desc":
        orderBy = { price: "desc" };
        break;

      case "name-asc":
        orderBy = { name: "asc" };
        break;

      case "name-desc":
        orderBy = { name: "desc" };
        break;

      case "newest":
      default:
        orderBy = { createdAt: "desc" };
    }

    //////////////////////////////////////////////////////
    // QUERY
    //////////////////////////////////////////////////////

    const products = await prisma.product.findMany({
      where,
      orderBy,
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

    //////////////////////////////////////////////////////
    // RESPONSE
    //////////////////////////////////////////////////////

    return NextResponse.json({
      success: true,
      data: products,
      total: products.length,
    });

  } catch (error: any) {
    console.error("API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}