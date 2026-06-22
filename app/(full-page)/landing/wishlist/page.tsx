'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import WishlistProductCard from '../components/WishlistProductCard';

export default function WishlistPage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const user =
    typeof window !== 'undefined'
      ? JSON.parse(localStorage.getItem('user') || 'null')
      : null;

  const fetchWishlist = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    try {
      const res = await fetch('/api/wishlist', {
        headers: { 'user-id': user.id },
      });

      const data = await res.json();
      setItems(data.items || []);
    } catch (err) {
      console.log(err);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const removeItem = async (productId: string) => {
    await fetch('/api/wishlist', {
      method: 'DELETE',
      body: JSON.stringify({
        userId: user.id,
        productId,
      }),
    });

    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  if (loading) {
    return (
      <div className="loadingWrap">
        <div className="spinner" />
        <p>Đang tải bộ sưu tập của bạn...</p>

        <style jsx>{`
          .loadingWrap {
            height: 60vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            font-family: 'Poppins', sans-serif;
            color: #7a6a58;
            background: #f7f1e7;
          }

          .spinner {
            width: 34px;
            height: 34px;
            border: 3px solid #e7dccb;
            border-top: 3px solid #8b6f47;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
            margin-bottom: 12px;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="page">
      {/* HEADER */}
      <div className="header">
        <h1>Bộ sưu tập yêu thích</h1>
        <p>Những sản phẩm mang phong cách của bạn</p>
      </div>

      {/* EMPTY */}
      {items.length === 0 ? (
        <div className="empty">
          <div className="box">
            <h2>Wishlist trống</h2>
            <p>Hãy khám phá thêm những sản phẩm phù hợp với bạn</p>
            <button onClick={() => router.push('/landing/home')}>
              Khám phá ngay
            </button>
          </div>
        </div>
      ) : (
        <div className="grid">
          {items.map((item) => (
            <WishlistProductCard
              key={item.id}
              product={item.product}
              onRemove={removeItem}
            />
          ))}
        </div>
      )}

      {/* STYLE */}
      <style jsx>{`
        .page {
          min-height: 100vh;
          padding: 50px 20px;
          max-width: 100%;
          margin: auto;
          font-family: 'Poppins', sans-serif;
          color: #3b2f2a;
          background: linear-gradient(180deg, #fefcf7 0%, #f4eee4 100%);
        }

        /* HEADER */
        .header {
          text-align: center;
          margin-bottom: 35px;
        }

        .header h1 {
          font-size: 30px;
          font-weight: 600;
          letter-spacing: 0.3px;
          color: #4a3b2f;
        }

        .header p {
          margin-top: 6px;
          font-size: 14px;
          color: #7a6a58;
        }

        /* GRID */
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
          gap: 22px;
        }

        /* EMPTY */
        .empty {
          display: flex;
          justify-content: center;
          align-items: center;
          margin-top: 80px;
        }

        .box {
          background: #fffaf3;
          border: 1px solid #eadfce;
          padding: 40px 30px;
          border-radius: 18px;
          text-align: center;
          box-shadow: 0 10px 30px rgba(80, 60, 40, 0.08);
          max-width: 360px;
        }

        .box h2 {
          margin-bottom: 8px;
          color: #4a3b2f;
        }

        .box p {
          color: #7a6a58;
          font-size: 14px;
          margin-bottom: 20px;
        }

        .box button {
          padding: 10px 18px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          background: #8b6f47;
          color: #fff;
          font-weight: 500;
          transition: 0.25s;
          box-shadow: 0 6px 15px rgba(139, 111, 71, 0.25);
        }

        .box button:hover {
          background: #6f5638;
          transform: translateY(-1px);
        }
      `}</style>
    </div>
  );
}