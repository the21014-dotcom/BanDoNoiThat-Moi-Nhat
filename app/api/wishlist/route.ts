import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

//////////////////////
// GET: Lấy wishlist
//////////////////////
export async function GET(req: Request) {
  try {
    const userId = req.headers.get('user-id');

    if (!userId) {
      return NextResponse.json({ message: 'Chưa đăng nhập' }, { status: 401 });
    }

    const wishlist = await prisma.wishlist.findUnique({
      where: { userId },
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

    return NextResponse.json(wishlist || { items: [] });
  } catch (err) {
    return NextResponse.json({ message: 'Lỗi server' }, { status: 500 });
  }
}

//////////////////////
// POST: Thêm vào wishlist
//////////////////////
export async function POST(req: Request) {
  try {
    const { userId, productId } = await req.json();

    if (!userId || !productId) {
      return NextResponse.json({ message: 'Thiếu dữ liệu' }, { status: 400 });
    }

    // 1. Tìm wishlist
    let wishlist = await prisma.wishlist.findUnique({
      where: { userId },
    });

    // 2. Nếu chưa có thì tạo
    if (!wishlist) {
      wishlist = await prisma.wishlist.create({
        data: { userId },
      });
    }

    // 3. Thêm sản phẩm
    const item = await prisma.wishlistItem.create({
      data: {
        wishlistId: wishlist.id,
        productId,
      },
    });

    return NextResponse.json(item);
  } catch (err: any) {
    if (err.code === 'P2002') {
      return NextResponse.json(
        { message: 'Sản phẩm đã có trong wishlist' },
        { status: 400 }
      );
    }

    return NextResponse.json({ message: 'Lỗi server' }, { status: 500 });
  }
}

//////////////////////
// DELETE: Xoá khỏi wishlist
//////////////////////
export async function DELETE(req: Request) {
  try {
    const { userId, productId } = await req.json();

    if (!userId || !productId) {
      return NextResponse.json({ message: 'Thiếu dữ liệu' }, { status: 400 });
    }

    const wishlist = await prisma.wishlist.findUnique({
      where: { userId },
    });

    if (!wishlist) {
      return NextResponse.json({ message: 'Không tìm thấy wishlist' }, { status: 404 });
    }

    await prisma.wishlistItem.delete({
      where: {
        wishlistId_productId: {
          wishlistId: wishlist.id,
          productId,
        },
      },
    });

    return NextResponse.json({ message: 'Đã xoá khỏi wishlist' });
  } catch (err) {
    return NextResponse.json({ message: 'Lỗi server' }, { status: 500 });
  }
}