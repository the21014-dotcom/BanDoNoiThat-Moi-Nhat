import { NextResponse } from "next/server";
import crypto from "crypto";
import qs from "qs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

//////////////////////////////////////
// ⚙️ CONFIG VNPAY (SANDBOX)
//////////////////////////////////////
const vnp_TmnCode = "YOUR_TMN_CODE";
const vnp_HashSecret = "YOUR_SECRET_KEY";
const vnp_Url = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
const vnp_ReturnUrl = "http://localhost:3000/landing/payment/result";

//////////////////////////////////////
// 🧠 SORT OBJECT
//////////////////////////////////////
function sortObject(obj: any) {
  const sorted: any = {};
  const keys = Object.keys(obj).sort();

  for (const key of keys) {
    sorted[key] = obj[key];
  }

  return sorted;
}

//////////////////////////////////////
// 💳 POST: TẠO LINK THANH TOÁN
//////////////////////////////////////
export async function POST(req: Request) {
  try {
    const { orderId } = await req.json();

    //////////////////////////////////////
    // 🔍 LẤY ORDER
    //////////////////////////////////////
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { message: "Order không tồn tại" },
        { status: 404 }
      );
    }

    //////////////////////////////////////
    // ⚙️ DATA
    //////////////////////////////////////
    const date = new Date();

    const createDate =
      date.getFullYear().toString() +
      (date.getMonth() + 1).toString().padStart(2, "0") +
      date.getDate().toString().padStart(2, "0") +
      date.getHours().toString().padStart(2, "0") +
      date.getMinutes().toString().padStart(2, "0") +
      date.getSeconds().toString().padStart(2, "0");

    const ipAddr = "127.0.0.1";

    let vnp_Params: any = {
      vnp_Version: "2.1.0",
      vnp_Command: "pay",
      vnp_TmnCode: vnp_TmnCode,
      vnp_Locale: "vn",
      vnp_CurrCode: "VND",

      vnp_TxnRef: order.id,
      vnp_OrderInfo: `Thanh toan don hang ${order.id}`,
      vnp_OrderType: "other",

      vnp_Amount: order.totalAmount * 100, // 🔥 nhân 100
      vnp_ReturnUrl: vnp_ReturnUrl,
      vnp_IpAddr: ipAddr,
      vnp_CreateDate: createDate,
    };

    //////////////////////////////////////
    // 🔀 SORT
    //////////////////////////////////////
    vnp_Params = sortObject(vnp_Params);

    //////////////////////////////////////
    // 🔐 SIGN
    //////////////////////////////////////
    const signData = qs.stringify(vnp_Params, { encode: false });

    const hmac = crypto.createHmac("sha512", vnp_HashSecret);
    const signed = hmac.update(signData, "utf-8").digest("hex");

    vnp_Params["vnp_SecureHash"] = signed;

    //////////////////////////////////////
    // 🔗 URL
    //////////////////////////////////////
    const paymentUrl =
      vnp_Url + "?" + qs.stringify(vnp_Params, { encode: true });

    return NextResponse.json({
      url: paymentUrl,
    });
  } catch (err) {
    console.error("VNPAY ERROR:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}