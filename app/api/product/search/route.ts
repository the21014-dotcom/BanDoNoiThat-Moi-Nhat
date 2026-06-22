import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

//////////////////////////////////////////////////
// GET: search product by name
//////////////////////////////////////////////////
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const keyword = searchParams.get("keyword") || "";

    if (!keyword) {
      return NextResponse.json([]);
    }

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        name: {
          contains: keyword,
        },
      },

      take: 10,

      include: {
        images: true,
        variants: true,
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(products);

  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}