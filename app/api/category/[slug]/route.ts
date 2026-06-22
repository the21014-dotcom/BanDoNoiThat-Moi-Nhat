import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

//////////////////////////////////////////////////
// hàm lấy tất cả category con (đệ quy)
//////////////////////////////////////////////////
async function getChildCategoryIds(parentId: string): Promise<string[]> {
  const children = await prisma.category.findMany({
    where: { parentId },
    select: { id: true }
  });

  let ids: string[] = [];

  for (const child of children) {
    ids.push(child.id);

    const sub = await getChildCategoryIds(child.id);
    ids = ids.concat(sub);
  }

  return ids;
}

//////////////////////////////////////////////////
// GET: /api/categories/:slug/products
//////////////////////////////////////////////////
export async function GET(
  req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const slug = params.slug;

    // 1. Lấy category cha
    const category = await prisma.category.findUnique({
      where: { slug }
    });

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    // 2. Lấy danh mục con trực tiếp (KHÔNG đệ quy)
    const children = await prisma.category.findMany({
      where: { parentId: category.id }
    });

    // 3. Lấy sản phẩm (chỉ theo category hiện tại + con trực tiếp)
    const categoryIds = [category.id, ...children.map(c => c.id)];

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        categories: {
          some: {
            categoryId: {
              in: categoryIds
            }
          }
        }
      },
      include: {
        images: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return NextResponse.json({
      category,
      children,
      products
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}