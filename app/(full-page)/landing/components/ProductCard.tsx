'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Heart } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number;
  isNew?: boolean;
  images: { url: string }[];
}

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const [liked, setLiked] = useState(false);

  const user =
    typeof window !== 'undefined'
      ? JSON.parse(localStorage.getItem('user') || 'null')
      : null;

  const discount =
    product.salePrice && product.price
      ? Math.round(
          ((product.price - product.salePrice) / product.price) * 100
        )
      : null;

  useEffect(() => {
    const checkWishlist = async () => {
      if (!user) return;

      try {
        const res = await fetch('/api/wishlist', {
          headers: {
            'user-id': user.id,
          },
        });

        const data = await res.json();

        const exists = data.items?.some(
          (item: any) => item.productId === product.id
        );

        setLiked(exists);
      } catch (err) {
        console.log(err);
      }
    };

    checkWishlist();
  }, [product.id]);

  const handleWishlist = async () => {
    if (!user) {
      toast.error('Vui lòng đăng nhập!');
      router.push('/dangnhapkhachhang');
      return;
    }

    try {
      if (!liked) {
        const res = await fetch('/api/wishlist', {
          method: 'POST',
          body: JSON.stringify({
            userId: user.id,
            productId: product.id,
          }),
        });

        if (res.ok) {
          setLiked(true);
          toast.success('Đã thêm vào wishlist');
        }
      } else {
        const res = await fetch('/api/wishlist', {
          method: 'DELETE',
          body: JSON.stringify({
            userId: user.id,
            productId: product.id,
          }),
        });

        if (res.ok) {
          setLiked(false);
          toast('Đã xoá khỏi wishlist');
        }
      }
    } catch (err) {
      toast.error('Có lỗi xảy ra');
    }
  };

  return (
    <div className="product-card">
      {(discount || product.isNew) && (
        <div className="badge">
          {discount && <span>-{discount}%</span>}
          {product.isNew && <span className="new">New</span>}
        </div>
      )}

      <Link href={`/landing/chitietsanpham/${product.slug}`}>
        <div className="product-image">
          <img
            src={product.images?.[0]?.url || '/no-image.png'}
            alt={product.name}
          />
        </div>
      </Link>

      <button
  className={`wishlist ${liked ? 'active' : ''}`}
  onClick={handleWishlist}
>
  <Heart
  size={20}
  fill={liked ? '#e74c3c' : 'none'}
  stroke={liked ? '#e74c3c' : '#d6bfa9'}
  strokeWidth={1.8}
/>
</button>

      <div className="product-content">
        <h3>{product.name}</h3>

        <div className="price">
          {product.salePrice ? (
            <>
              <span className="sale">
                {product.salePrice.toLocaleString()} VND
              </span>
              <span className="original">
                {product.price.toLocaleString()} VND
              </span>
            </>
          ) : (
            <span className="sale">
              {product.price.toLocaleString()} VND
            </span>
          )}
        </div>
      </div>

      <Link href={`/landing/chitietsanpham/${product.slug}`}>
        <button className="view-more">XEM THÊM</button>
      </Link>

      <style jsx>{`
        .product-card {
          position: relative;
          border-radius: 20px;
          padding: 18px;
          background: #f5efe6;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }

        .product-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 12px 24px rgba(0,0,0,0.08);
        }

        .product-image {
          width: 100%;
          height: 200px;
          margin: auto;
          overflow: hidden;
          border-radius: 16px;
        }

        .product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }

        .product-card:hover img {
          transform: scale(1.05);
        }

        .badge {
          position: absolute;
          top: 12px;
          left: 12px;
          background: #d6bfa9;
          color: #fff;
          padding: 6px 10px;
          border-radius: 999px;
          font-size: 12px;
          display: flex;
          gap: 6px;
          z-index: 10;
        }

        .wishlist {
        color: #d6bfa9;
          position: absolute;
          right: 16px;
          bottom: 110px;
          width: 45px;
          height: 45px;
          border-radius: 50%;
          border: none;
          background: white;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
          cursor: pointer;
          transition: all 0.2s;
        }

        .wishlist:hover {
          transform: scale(1.1);
        }
.heart {
  stroke: #7c6f64;
  transition: all 0.3s ease;
}

.heart.filled {
  fill: #e74c3c;
  stroke: #e74c3c;
}

.wishlist:hover .heart {
  transform: scale(1.15);
}
        .wishlist.active {
          color: #e74c3c;
        }

        .product-content {
          margin-top: 14px;
        }

        h3 {
          font-size: 16px;
          font-weight: 500;
          color: #4b3f35;
        }

        .price {
          margin-top: 6px;
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .sale {
          color: #b08968;
          font-weight: bold;
        }

        .original {
          text-decoration: line-through;
          color: #a8a29e;
          font-size: 14px;
        }

        .view-more {
          margin-top: 16px;
          width: 100%;
          padding: 10px;
          border-radius: 12px;
          border: none;
          background: #c8b6a6;
          color: white;
          cursor: pointer;
          transition: all 0.3s;
        }

        .view-more:hover {
          background: #a68a75;
        }
      `}</style>
    </div>
  );
}
