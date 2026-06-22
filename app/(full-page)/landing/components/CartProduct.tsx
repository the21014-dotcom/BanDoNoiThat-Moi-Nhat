"use client";

import Image from "next/image";
import { useState } from "react";
import { Trash2 } from "lucide-react";

interface CartProductProps {
  item: any;
  onRefresh: () => void;
}

export default function CartProduct({ item, onRefresh }: CartProductProps) {
  const [loading, setLoading] = useState(false);

  const product = item.product;
  const variant = item.variant;

  const price = variant?.price || product.salePrice || product.price;

  const updateQuantity = async (newQty: number) => {
    if (newQty < 1) return;

    try {
      setLoading(true);

      await fetch("/api/cart", {
        method: "PUT",
        body: JSON.stringify({
          cartItemId: item.id,
          quantity: newQty,
        }),
      });

      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async () => {
    try {
      setLoading(true);

      await fetch(`/api/cart?cartItemId=${item.id}`, {
        method: "DELETE",
      });

      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="cart-card">
        {/* IMAGE */}
        <div className="image-wrapper">
          <Image
            src={product.images?.[0]?.url || "/placeholder.png"}
            alt={product.name}
            fill
            className="image"
          />
        </div>

        {/* INFO */}
        <div className="info">
          <h3 className="name">{product.name}</h3>

          {variant && <p className="variant">{variant.name}</p>}

          <p className="price">{price.toLocaleString()} VNĐ</p>

          {/* QUANTITY */}
          <div className="quantity">
            <button
              disabled={loading}
              onClick={() => updateQuantity(item.quantity - 1)}
            >
              −
            </button>

            <span>{item.quantity}</span>

            <button
              disabled={loading}
              onClick={() => updateQuantity(item.quantity + 1)}
            >
              +
            </button>
          </div>
        </div>

        {/* ACTION */}
        <div className="actions">
          <button
            className="deleteBtn"
            onClick={removeItem}
            disabled={loading}
            title="Xóa sản phẩm"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* STYLE */}
      <style jsx>{`
        .cart-card {
          display: flex;
          gap: 16px;
          padding: 16px;
          border-radius: 16px;
          background: #fffaf3;
          border: 1px solid #eadfce;
          box-shadow: 0 10px 25px rgba(90, 60, 40, 0.08);
          align-items: center;
          transition: all 0.25s ease;
        }

        .cart-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 35px rgba(90, 60, 40, 0.12);
        }

        /* IMAGE */
        .image-wrapper {
          position: relative;
          width: 96px;
          height: 96px;
          flex-shrink: 0;
          border-radius: 12px;
          overflow: hidden;
          background: #f3e7d3;
        }

        .image {
          object-fit: cover;
          transition: transform 0.35s ease;
        }

        .cart-card:hover .image {
          transform: scale(1.05);
        }

        /* INFO */
        .info {
          flex: 1;
        }

        .name {
          font-size: 16px;
          font-weight: 600;
          margin: 0;
          color: #4a3b2f;
        }

        .variant {
          font-size: 13px;
          color: #8a7866;
          margin-top: 4px;
        }

        .price {
          color: #7a5c3b;
          font-weight: 600;
          margin-top: 8px;
        }

        /* QUANTITY */
        .quantity {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 12px;
          background: #f8f1e6;
          padding: 4px 10px;
          border-radius: 999px;
          width: fit-content;
          border: 1px solid #e6d7c3;
        }

        .quantity button {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: none;
          background: #e7d8c3;
          color: #5a4632;
          cursor: pointer;
          transition: 0.2s;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .quantity button:hover {
          background: #d8c2a6;
        }

        .quantity span {
          min-width: 20px;
          text-align: center;
          font-size: 14px;
          color: #4a3b2f;
        }

        /* ACTION */
        .actions {
          display: flex;
          align-items: center;
        }

        .deleteBtn {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          border: 1px solid #e6d7c3;
          background: #fff7ed;
          color: #8b5e3c;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .deleteBtn:hover {
          background: #f3e2cc;
          transform: scale(1.05);
        }
      `}</style>
    </>
  );
}