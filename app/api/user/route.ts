import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

//////////////////////////////////////////////////
// GET: Lấy danh sách user (search)
//////////////////////////////////////////////////
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const keyword = searchParams.get("keyword") || "";

    const users = await prisma.user.findMany({
      where: {
        OR: [
          {
            email: {
              contains: keyword,
            },
          },
          {
            fullName: {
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
      orderBy: { createdAt: "desc" },

      // ❗ Không trả password ra ngoài
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi lấy user" },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// POST: Tạo user
//////////////////////////////////////////////////
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, fullName, phone, role } = body;

    if (!email || !password || !fullName) {
      return NextResponse.json(
        { error: "Thiếu dữ liệu" },
        { status: 400 }
      );
    }

    // check email tồn tại
    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Email đã tồn tại" },
        { status: 400 }
      );
    }

    // 🔐 hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        phone,
        role: role || "CUSTOMER",
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi tạo user" },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// PUT: Cập nhật user
//////////////////////////////////////////////////
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, email, fullName, phone, role, password } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Thiếu id" },
        { status: 400 }
      );
    }

    // check email trùng
    if (email) {
      const existing = await prisma.user.findFirst({
        where: {
          email,
          NOT: { id },
        },
      });

      if (existing) {
        return NextResponse.json(
          { error: "Email đã tồn tại" },
          { status: 400 }
        );
      }
    }

    let data: any = {
      email,
      fullName,
      phone,
      role,
    };

    // nếu có đổi password
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      data.password = hashedPassword;
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi cập nhật user" },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// DELETE: Xoá user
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

    // check user có order không
    const hasOrder = await prisma.order.findFirst({
      where: { userId: id },
    });

    if (hasOrder) {
      return NextResponse.json(
        { error: "User đã có đơn hàng, không thể xoá" },
        { status: 400 }
      );
    }

    await prisma.user.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Xoá thành công" });
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi xoá user" },
      { status: 500 }
    );
  }
}