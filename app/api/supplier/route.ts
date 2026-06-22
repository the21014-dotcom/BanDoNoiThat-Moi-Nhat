import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

//////////////////////////////////////////////////
// GET: LẤY DANH SÁCH / CHI TIẾT
//////////////////////////////////////////////////
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const id = searchParams.get("id");
    const keyword = searchParams.get("keyword") || "";

    //////////////////////////////////////////////////
    // GET DETAIL
    //////////////////////////////////////////////////
    if (id) {
      const supplier = await prisma.supplier.findUnique({
        where: {
          id,
        },
        include: {
          products: true,
          purchaseOrders: true,
          _count: {
            select: {
              products: true,
              purchaseOrders: true,
            },
          },
        },
      });

      if (!supplier) {
        return NextResponse.json(
          {
            message: "Không tìm thấy nhà cung cấp",
          },
          {
            status: 404,
          }
        );
      }

      return NextResponse.json(supplier);
    }

    //////////////////////////////////////////////////
    // GET ALL
    //////////////////////////////////////////////////
    const suppliers = await prisma.supplier.findMany({
      where: {
        OR: [
          {
            name: {
              contains: keyword,
            },
          },
          {
            email: {
              contains: keyword,
            },
          },
          {
            phone: {
              contains: keyword,
            },
          },
        ],
      },

      include: {
        _count: {
          select: {
            products: true,
            purchaseOrders: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(suppliers);
  } catch (error) {
    console.log("GET SUPPLIER ERROR:", error);

    return NextResponse.json(
      {
        message: "Lỗi khi lấy nhà cung cấp",
      },
      {
        status: 500,
      }
    );
  }
}

//////////////////////////////////////////////////
// POST: THÊM NHÀ CUNG CẤP
//////////////////////////////////////////////////
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      name,
      email,
      phone,
      address,
      description,
    } = body;

    //////////////////////////////////////////////////
    // VALIDATE
    //////////////////////////////////////////////////
    if (!name) {
      return NextResponse.json(
        {
          message:
            "Tên nhà cung cấp không được để trống",
        },
        {
          status: 400,
        }
      );
    }

    //////////////////////////////////////////////////
    // CREATE
    //////////////////////////////////////////////////
    const supplier = await prisma.supplier.create({
      data: {
        name,
        email,
        phone,
        address,
        description,
      },
    });

    return NextResponse.json(
      {
        message: "Thêm nhà cung cấp thành công",
        supplier,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.log("CREATE SUPPLIER ERROR:", error);

    return NextResponse.json(
      {
        message: "Lỗi khi thêm nhà cung cấp",
      },
      {
        status: 500,
      }
    );
  }
}

//////////////////////////////////////////////////
// PUT: CẬP NHẬT NHÀ CUNG CẤP
//////////////////////////////////////////////////
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      id,
      name,
      email,
      phone,
      address,
      description,
    } = body;

    //////////////////////////////////////////////////
    // VALIDATE
    //////////////////////////////////////////////////
    if (!id) {
      return NextResponse.json(
        {
          message: "Thiếu id nhà cung cấp",
        },
        {
          status: 400,
        }
      );
    }

    //////////////////////////////////////////////////
    // CHECK EXIST
    //////////////////////////////////////////////////
    const checkSupplier =
      await prisma.supplier.findUnique({
        where: {
          id,
        },
      });

    if (!checkSupplier) {
      return NextResponse.json(
        {
          message:
            "Nhà cung cấp không tồn tại",
        },
        {
          status: 404,
        }
      );
    }

    //////////////////////////////////////////////////
    // UPDATE
    //////////////////////////////////////////////////
    const supplier = await prisma.supplier.update({
      where: {
        id,
      },

      data: {
        name,
        email,
        phone,
        address,
        description,
      },
    });

    return NextResponse.json({
      message:
        "Cập nhật nhà cung cấp thành công",
      supplier,
    });
  } catch (error) {
    console.log("UPDATE SUPPLIER ERROR:", error);

    return NextResponse.json(
      {
        message:
          "Lỗi khi cập nhật nhà cung cấp",
      },
      {
        status: 500,
      }
    );
  }
}

//////////////////////////////////////////////////
// DELETE: XÓA NHÀ CUNG CẤP
//////////////////////////////////////////////////
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const id = searchParams.get("id");

    //////////////////////////////////////////////////
    // VALIDATE
    //////////////////////////////////////////////////
    if (!id) {
      return NextResponse.json(
        {
          message: "Thiếu id nhà cung cấp",
        },
        {
          status: 400,
        }
      );
    }

    //////////////////////////////////////////////////
    // CHECK PRODUCT
    //////////////////////////////////////////////////
    const productCount =
      await prisma.product.count({
        where: {
          supplierId: id,
        },
      });

    if (productCount > 0) {
      return NextResponse.json(
        {
          message:
            "Không thể xóa vì còn sản phẩm liên kết",
        },
        {
          status: 400,
        }
      );
    }

    //////////////////////////////////////////////////
    // DELETE
    //////////////////////////////////////////////////
    await prisma.supplier.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      message:
        "Xóa nhà cung cấp thành công",
    });
  } catch (error) {
    console.log("DELETE SUPPLIER ERROR:", error);

    return NextResponse.json(
      {
        message:
          "Lỗi khi xóa nhà cung cấp",
      },
      {
        status: 500,
      }
    );
  }
}