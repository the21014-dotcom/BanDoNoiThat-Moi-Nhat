import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

//////////////////////////////////////////////////
// GET
//////////////////////////////////////////////////
export async function GET(req: NextRequest) {
  try {
    const data = await prisma.purchaseOrder.findMany({
      include: {
        supplier: true,

        items: {
          include: {
            product: true,

            // thêm variant
            variant: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(data);
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Lỗi GET",
      },
      {
        status: 500,
      }
    );
  }
}

//////////////////////////////////////////////////
// POST
//////////////////////////////////////////////////
//////////////////////////////////////////////////
// POST
//////////////////////////////////////////////////
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    //////////////////////////////////////////////////
    // VALIDATE
    //////////////////////////////////////////////////
    if (!body.supplierId) {
      return NextResponse.json(
        {
          message:
            'Vui lòng chọn nhà cung cấp',
        },
        {
          status: 400,
        }
      );
    }

    if (
      !body.items ||
      body.items.length === 0
    ) {
      return NextResponse.json(
        {
          message:
            'Danh sách sản phẩm trống',
        },
        {
          status: 400,
        }
      );
    }

    //////////////////////////////////////////////////
    // TÍNH TỔNG TIỀN
    //////////////////////////////////////////////////
    let totalAmount = 0;

    //////////////////////////////////////////////////
    // CHECK TỪNG ITEM
    //////////////////////////////////////////////////
    for (const item of body.items) {
      //////////////////////////////////////////////////
      // VALIDATE
      //////////////////////////////////////////////////
      if (!item.productId) {
        return NextResponse.json(
          {
            message:
              'Thiếu sản phẩm',
          },
          {
            status: 400,
          }
        );
      }

      if (!item.variantId) {
        return NextResponse.json(
          {
            message:
              'Thiếu phiên bản sản phẩm',
          },
          {
            status: 400,
          }
        );
      }

      //////////////////////////////////////////////////
      // ÉP KIỂU
      //////////////////////////////////////////////////
      const quantity = Number(
        item.quantity
      );

      const importPrice = Number(
        item.importPrice
      );

      //////////////////////////////////////////////////
      // CHECK SỐ LƯỢNG
      //////////////////////////////////////////////////
      if (quantity <= 0) {
        return NextResponse.json(
          {
            message:
              'Số lượng phải lớn hơn 0',
          },
          {
            status: 400,
          }
        );
      }

      //////////////////////////////////////////////////
      // CHECK GIÁ NHẬP
      //////////////////////////////////////////////////
      if (importPrice <= 0) {
        return NextResponse.json(
          {
            message:
              'Giá nhập phải lớn hơn 0',
          },
          {
            status: 400,
          }
        );
      }

      //////////////////////////////////////////////////
      // LẤY PRODUCT
      //////////////////////////////////////////////////
      const product =
        await prisma.product.findUnique({
          where: {
            id: item.productId,
          },
        });

      if (!product) {
        return NextResponse.json(
          {
            message:
              'Không tìm thấy sản phẩm',
          },
          {
            status: 404,
          }
        );
      }

      //////////////////////////////////////////////////
      // LẤY VARIANT
      //////////////////////////////////////////////////
      const variant =
        await prisma.productVariant.findUnique({
          where: {
            id: item.variantId,
          },
        });

      if (!variant) {
        return NextResponse.json(
          {
            message:
              'Không tìm thấy phiên bản sản phẩm',
          },
          {
            status: 404,
          }
        );
      }

      //////////////////////////////////////////////////
      // CHECK VARIANT CÓ THUỘC PRODUCT KHÔNG
      //////////////////////////////////////////////////
      if (
        variant.productId !== product.id
      ) {
        return NextResponse.json(
          {
            message:
              'Phiên bản không thuộc sản phẩm',
          },
          {
            status: 400,
          }
        );
      }

      //////////////////////////////////////////////////
      // GIÁ BÁN THỰC TẾ
      //////////////////////////////////////////////////

      // Nếu variant có giá riêng
      // thì lấy giá variant
      // không thì lấy giá product

      const sellPrice =
        variant.price &&
        variant.price > 0
          ? Number(variant.price)
          : Number(product.price);

      //////////////////////////////////////////////////
      // CHECK GIÁ NHẬP
      //////////////////////////////////////////////////
      if (importPrice >= sellPrice) {
        return NextResponse.json(
          {
            message: `Giá nhập của ${product.name} (${variant.name}: ${variant.value}) phải nhỏ hơn giá bán ${sellPrice.toLocaleString(
              'vi-VN'
            )}đ`,
          },
          {
            status: 400,
          }
        );
      }

      //////////////////////////////////////////////////
      // CỘNG TỔNG TIỀN
      //////////////////////////////////////////////////
      totalAmount +=
        quantity * importPrice;
    }

    //////////////////////////////////////////////////
    // CREATE PURCHASE ORDER
    //////////////////////////////////////////////////
    const purchaseOrder =
      await prisma.purchaseOrder.create({
        data: {
          supplierId: body.supplierId,

          note: body.note,

          totalAmount,

          items: {
            create: body.items.map(
              (item: any) => ({
                productId:
                  item.productId,

                variantId:
                  item.variantId,

                quantity: Number(
                  item.quantity
                ),

                importPrice: Number(
                  item.importPrice
                ),

                totalPrice:
                  Number(item.quantity) *
                  Number(
                    item.importPrice
                  ),
              })
            ),
          },
        },

        include: {
          supplier: true,

          items: {
            include: {
              product: true,

              variant: true,
            },
          },
        },
      });

    //////////////////////////////////////////////////
    // UPDATE STOCK
    //////////////////////////////////////////////////
    for (const item of body.items) {
      //////////////////////////////////////////////////
      // UPDATE STOCK VARIANT
      //////////////////////////////////////////////////
      await prisma.productVariant.update({
        where: {
          id: item.variantId,
        },

        data: {
          stock: {
            increment: Number(
              item.quantity
            ),
          },
        },
      });

      //////////////////////////////////////////////////
      // TÍNH TOTAL STOCK PRODUCT
      //////////////////////////////////////////////////
      const variants =
        await prisma.productVariant.findMany({
          where: {
            productId:
              item.productId,
          },
        });

      const totalStock =
        variants.reduce(
          (sum, variant) =>
            sum +
            Number(
              variant.stock || 0
            ),
          0
        );

      //////////////////////////////////////////////////
      // UPDATE STOCK PRODUCT
      //////////////////////////////////////////////////
      await prisma.product.update({
        where: {
          id: item.productId,
        },

        data: {
          stock: totalStock,
        },
      });
    }

    //////////////////////////////////////////////////
    // RESPONSE
    //////////////////////////////////////////////////
    return NextResponse.json({
      message:
        'Tạo phiếu nhập thành công',

      purchaseOrder,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: 'Lỗi POST',
      },
      {
        status: 500,
      }
    );
  }
}

//////////////////////////////////////////////////
// PUT
//////////////////////////////////////////////////
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    const purchaseOrder =
      await prisma.purchaseOrder.update({
        where: {
          id: body.id,
        },

        data: {
          status: body.status,
        },
      });

    return NextResponse.json({
      message: "Cập nhật thành công",

      purchaseOrder,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Lỗi PUT",
      },
      {
        status: 500,
      }
    );
  }
}

//////////////////////////////////////////////////
// DELETE
//////////////////////////////////////////////////
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } =
      new URL(req.url);

    const id =
      searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        {
          message: "Thiếu id",
        },
        {
          status: 400,
        }
      );
    }

    //////////////////////////////////////////////////
    // LẤY ĐƠN NHẬP
    //////////////////////////////////////////////////
    const purchaseOrder =
      await prisma.purchaseOrder.findUnique({
        where: {
          id,
        },

        include: {
          items: true,
        },
      });

    if (!purchaseOrder) {
      return NextResponse.json(
        {
          message: "Không tìm thấy đơn nhập",
        },
        {
          status: 404,
        }
      );
    }

    //////////////////////////////////////////////////
    // TRỪ STOCK
    //////////////////////////////////////////////////
    for (const item of purchaseOrder.items) {
      //////////////////////////////////////////////////
      // TRỪ STOCK VARIANT
      //////////////////////////////////////////////////
      if (item.variantId) {
        await prisma.productVariant.update({
          where: {
            id: item.variantId,
          },

          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      //////////////////////////////////////////////////
      // UPDATE STOCK PRODUCT
      //////////////////////////////////////////////////
      const variants =
        await prisma.productVariant.findMany({
          where: {
            productId: item.productId,
          },
        });

      const totalStock =
        variants.reduce(
          (sum, variant) =>
            sum + Number(variant.stock || 0),
          0
        );

      await prisma.product.update({
        where: {
          id: item.productId,
        },

        data: {
          stock: totalStock,
        },
      });
    }

    //////////////////////////////////////////////////
    // DELETE
    //////////////////////////////////////////////////
    await prisma.purchaseOrder.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      message: "Xóa thành công",
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Lỗi DELETE",
      },
      {
        status: 500,
      }
    );
  }
}