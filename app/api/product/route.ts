import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

//////////////////////////////////////////////////
// HELPER: tính tổng stock
//////////////////////////////////////////////////
const calcStock = (variants: any[]) => {
  return (
    variants?.reduce((sum, v) => sum + (Number(v.stock) || 0), 0) || 0
  );
};

//////////////////////////////////////////////////
// GET: Lấy danh sách sản phẩm (FULL FILTER)
//////////////////////////////////////////////////
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const keyword = searchParams.get("keyword") || "";
    const categoryId = searchParams.get("categoryId");
    const isActive = searchParams.get("isActive");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sort = searchParams.get("sort");

    const products = await prisma.product.findMany({
      where: {
        ...(keyword && {
          OR: [
            { name: { contains: keyword } },
            { sku: { contains: keyword } },
          ],
        }),
        ...(isActive !== null &&
          isActive !== undefined && {
            isActive: isActive === "true",
          }),
        ...(categoryId && {
          categories: {
            some: { categoryId },
          },
        }),
        ...((minPrice || maxPrice) && {
          price: {
            ...(minPrice && { gte: Number(minPrice) }),
            ...(maxPrice && { lte: Number(maxPrice) }),
          },
        }),
      },

      include: {
        images: true,
        variants: true,
        categories: {
          include: { category: true },
        },
      },

      orderBy:
        sort === "price_asc"
          ? { price: "asc" }
          : sort === "price_desc"
          ? { price: "desc" }
          : sort === "name_asc"
          ? { name: "asc" }
          : sort === "name_desc"
          ? { name: "desc" }
          : { createdAt: "desc" },
    });

    //////////////////////////////////////////////////
    // FIX STOCK
    //////////////////////////////////////////////////
    const formattedProducts = products.map((p) => ({
      ...p,
      stock: calcStock(p.variants),
    }));

    return NextResponse.json(formattedProducts);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// POST: CREATE PRODUCT
//////////////////////////////////////////////////
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      name,
      slug,
      description,
      price,
      salePrice,
      sku,
      brand,
      material,
      dimensions,
      weight,
      categoryIds,
      images,
      variants,
      isActive,
    } = body;

    if (!name || !slug || !price || !sku) {
      return NextResponse.json(
        { error: "Thiếu dữ liệu" },
        { status: 400 }
      );
    }

    const exist = await prisma.product.findUnique({
      where: { sku },
    });

    if (exist) {
      return NextResponse.json(
        { error: "SKU đã tồn tại" },
        { status: 400 }
      );
    }

    const totalStock = calcStock(variants);

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        price: Number(price),
        sku,
        stock: totalStock,
        isActive: isActive ?? true,

        ...(description && { description }),
        ...(salePrice && { salePrice: Number(salePrice) }),
        ...(brand && { brand }),
        ...(material && { material }),
        ...(dimensions && { dimensions }),
        ...(weight && { weight: Number(weight) }),

        //////////////////////////////////////////////////
        // CATEGORY
        //////////////////////////////////////////////////
        categories: {
          create:
            categoryIds?.map((id: string) => ({
              category: { connect: { id } },
            })) || [],
        },

        //////////////////////////////////////////////////
        // IMAGES
        //////////////////////////////////////////////////
        images: {
          create:
            images?.map((url: string) => ({ url })) || [],
        },

        //////////////////////////////////////////////////
        // VARIANTS
        //////////////////////////////////////////////////
        variants: {
          create:
            variants?.map((v: any) => ({
              name: v.name,
              value: v.value || "",
              price: v.price ? Number(v.price) : null,
              stock: Number(v.stock) || 0,
            })) || [],
        },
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

    return NextResponse.json(product);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// PUT: UPDATE PRODUCT (KHÔNG XOÁ VARIANT)
//////////////////////////////////////////////////
export async function PUT(req: Request) {
  try {
    const body = await req.json();

    const {
      id,
      name,
      slug,
      description,
      price,
      salePrice,
      sku,
      brand,
      material,
      dimensions,
      weight,
      categoryIds,
      images,
      variants,
      isActive,
    } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Thiếu id" },
        { status: 400 }
      );
    }

    //////////////////////////////////////////////////
    // UPDATE PRODUCT (KHÔNG ĐỤNG VARIANT)
    //////////////////////////////////////////////////
    await prisma.product.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(slug && { slug }),
        ...(description && { description }),
        ...(price && { price: Number(price) }),
        ...(salePrice && { salePrice: Number(salePrice) }),
        ...(sku && { sku }),
        ...(brand && { brand }),
        ...(material && { material }),
        ...(dimensions && { dimensions }),
        ...(weight && { weight: Number(weight) }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    //////////////////////////////////////////////////
    // SYNC CATEGORY
    //////////////////////////////////////////////////
    if (categoryIds) {
      await prisma.productCategory.deleteMany({
        where: { productId: id },
      });

      await prisma.productCategory.createMany({
        data: categoryIds.map((categoryId: string) => ({
          productId: id,
          categoryId,
        })),
      });
    }

    //////////////////////////////////////////////////
    // SYNC IMAGES
    //////////////////////////////////////////////////
    if (images) {
      await prisma.productImage.deleteMany({
        where: { productId: id },
      });

      await prisma.productImage.createMany({
        data: images.map((url: string) => ({
          url,
          productId: id,
        })),
      });
    }

    //////////////////////////////////////////////////
    // SYNC VARIANTS (KHÔNG XOÁ KHI TẠM ẨN)
    //////////////////////////////////////////////////
    if (variants) {
      for (const v of variants) {
        if (v.id) {
          await prisma.productVariant.update({
            where: { id: v.id },
            data: {
              name: v.name,
              value: v.value || "",
              price: v.price ? Number(v.price) : null,
              stock: Number(v.stock) || 0,
            },
          });
        } else {
          await prisma.productVariant.create({
            data: {
              productId: id,
              name: v.name,
              value: v.value || "",
              price: v.price ? Number(v.price) : null,
              stock: Number(v.stock) || 0,
            },
          });
        }
      }
    }

    //////////////////////////////////////////////////
    // UPDATE STOCK
    //////////////////////////////////////////////////
    const updatedVariants =
      await prisma.productVariant.findMany({
        where: { productId: id },
      });

    const totalStock = calcStock(updatedVariants);

    await prisma.product.update({
      where: { id },
      data: {
        stock: totalStock,
      },
    });

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        images: true,
        variants: true,
        categories: {
          include: { category: true },
        },
      },
    });

    return NextResponse.json(product);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// DELETE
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

    await prisma.productCategory.deleteMany({
      where: { productId: id },
    });

    await prisma.productImage.deleteMany({
      where: { productId: id },
    });

    await prisma.productVariant.deleteMany({
      where: { productId: id },
    });

    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Đã xoá" });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}