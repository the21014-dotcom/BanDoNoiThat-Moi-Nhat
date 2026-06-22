import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

//////////////////////////////////////////////////
// GET: Lấy danh sách category (có search)
//////////////////////////////////////////////////
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const keyword = searchParams.get("keyword") || "";

    const categories = await prisma.category.findMany({
      where: keyword
        ? {
            OR: [
              {
                name: {
                  contains: keyword,
                },
              },
              {
                slug: {
                  contains: keyword,
                },
              },
            ],
          }
        : {},
      include: {
        parent: true,
        children: true,
        _count: {
          select: {
            products: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi tìm category" },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// POST: Tạo category
//////////////////////////////////////////////////
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, slug, parentId } = body;

    if (!name || !slug) {
      return NextResponse.json(
        { error: "Thiếu name hoặc slug" },
        { status: 400 }
      );
    }

    const existing = await prisma.category.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Slug đã tồn tại" },
        { status: 400 }
      );
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        parentId: parentId || null,
      },
    });

    return NextResponse.json(category);
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi tạo category" },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// PUT: Cập nhật category
//////////////////////////////////////////////////
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, name, slug, parentId } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Thiếu id" },
        { status: 400 }
      );
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name,
        slug,
        parentId: parentId || null,
      },
    });

    return NextResponse.json(category);
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi cập nhật category" },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// DELETE: Xoá category
//////////////////////////////////////////////////
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Thiếu id" },
        { status: 400 }
      );
    }

    ////////////////////////////////////////////
    // check có product không (multi category)
    ////////////////////////////////////////////
    const hasProduct = await prisma.productCategory.findFirst({
      where: {
        categoryId: id,
      },
    });

    if (hasProduct) {
      return NextResponse.json(
        { error: "Category đang chứa sản phẩm, không thể xoá" },
        { status: 400 }
      );
    }

    ////////////////////////////////////////////
    // check category con
    ////////////////////////////////////////////
    const hasChild = await prisma.category.findFirst({
      where: { parentId: id },
    });

    if (hasChild) {
      return NextResponse.json(
        { error: "Category có danh mục con, không thể xoá" },
        { status: 400 }
      );
    }

    await prisma.category.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Xoá thành công" });

  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi xoá category" },
      { status: 500 }
    );
  }
}