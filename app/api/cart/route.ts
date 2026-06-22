import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

//////////////////////////////////////////////////
// GET CART
//////////////////////////////////////////////////
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "Missing userId" },
        { status: 400 }
      );
    }

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true,
              },
            },
            variant: true,
          },
        },
      },
    });

    return NextResponse.json(cart);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// ADD TO CART
//////////////////////////////////////////////////
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      userId,
      productId,
      variantId,
      quantity = 1,
    } = body;

    if (!userId || !productId) {
      return NextResponse.json(
        { error: "Missing data" },
        { status: 400 }
      );
    }

    //////////////////////////////////////////////////
    // 1. FIND OR CREATE CART
    //////////////////////////////////////////////////
    let cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
      });
    }

    //////////////////////////////////////////////////
    // 2. CHECK EXISTING ITEM
    //////////////////////////////////////////////////
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
        variantId: variantId || null,
      },
    });

    //////////////////////////////////////////////////
    // 3. UPDATE OR CREATE
    //////////////////////////////////////////////////
    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: existingItem.quantity + Number(quantity),
        },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          variantId: variantId || null,
          quantity: Number(quantity),
        },
      });
    }

    return NextResponse.json({ message: "Added to cart" });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// UPDATE QUANTITY
//////////////////////////////////////////////////
export async function PUT(req: Request) {
  try {
    const body = await req.json();

    const { cartItemId, quantity } = body;

    if (!cartItemId) {
      return NextResponse.json(
        { error: "Missing cartItemId" },
        { status: 400 }
      );
    }

    if (quantity <= 0) {
      await prisma.cartItem.delete({
        where: { id: cartItemId },
      });

      return NextResponse.json({ message: "Item removed" });
    }

    const updated = await prisma.cartItem.update({
      where: { id: cartItemId },
      data: {
        quantity: Number(quantity),
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

//////////////////////////////////////////////////
// DELETE ITEM
//////////////////////////////////////////////////
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const cartItemId = searchParams.get("cartItemId");

    if (!cartItemId) {
      return NextResponse.json(
        { error: "Missing cartItemId" },
        { status: 400 }
      );
    }

    await prisma.cartItem.delete({
      where: { id: cartItemId },
    });

    return NextResponse.json({ message: "Deleted" });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}