'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function ReviewPage() {
  const params = useParams();
  const router = useRouter();

  const productId = params.productId as string;

  const [product, setProduct] = useState<any>(null);

  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('token')
      : null;

  useEffect(() => {
    fetch(`/api/product/getid/${productId}`)
      .then((res) => res.json())
      .then((data) => setProduct(data));
  }, [productId]);

  const handleSubmit = async () => {
    if (!token) {
      alert('Bạn chưa đăng nhập');
      router.push('/login');
      return;
    }

    setLoading(true);

    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        productId,
        rating,
        comment,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      alert('Đánh giá thành công');
      router.push('/landing/orders');
    } else {
      alert(data.message);
    }
  };

  return (
    <div className="wrapper">
      <div className="card">

        {/* 🛍 PRODUCT INFO */}
        {product && (
          <div className="product">
            <img src={product.images?.[0]?.url} alt={product.name} />
            <div className="info">
              <h2>{product.name}</h2>
            </div>
          </div>
        )}

        <h1>Đánh giá sản phẩm</h1>

        {/* ⭐ STAR */}
        <div className="stars">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className={`star ${(hover || rating) >= star ? 'active' : ''}`}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
            >
              ★
            </span>
          ))}
        </div>

        <p className="ratingText">
          {['Rất tệ','Tệ','Bình thường','Tốt','Rất tốt'][rating-1]}
        </p>

        <textarea
          placeholder="Chia sẻ trải nghiệm của bạn..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        <button onClick={handleSubmit} disabled={loading}>
          {loading ? 'Đang gửi...' : 'Gửi đánh giá'}
        </button>
      </div>

      <style jsx>{`
        .wrapper {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #f6f6f6;
          padding: 20px;
        }

        .card {
          background: white;
          padding: 28px;
          border-radius: 16px;
          width: 100%;
          max-width: 520px;
          box-shadow: 0 8px 25px rgba(0,0,0,0.08);
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        h1 {
          font-size: 20px;
          font-weight: 600;
          text-align: center;
        }

        /* PRODUCT */
        .product {
          display: flex;
          gap: 14px;
          align-items: center;
          padding-bottom: 12px;
          border-bottom: 1px solid #eee;
        }

        .product img {
          width: 70px;
          height: 70px;
          object-fit: cover;
          border-radius: 10px;
          border: 1px solid #eee;
        }

        .info h2 {
          font-size: 15px;
          font-weight: 500;
          color: #333;
        }

        /* STARS */
        .stars {
          display: flex;
          justify-content: center;
          gap: 8px;
          font-size: 34px;
          cursor: pointer;
        }

        .star {
          color: #ddd;
          transition: 0.2s;
        }

        .star.active {
          color: #f5a623;
          transform: scale(1.15);
        }

        .ratingText {
          text-align: center;
          font-size: 14px;
          color: #666;
        }

        textarea {
          min-height: 110px;
          padding: 12px;
          border-radius: 10px;
          border: 1px solid #ddd;
          font-size: 14px;
          outline: none;
        }

        textarea:focus {
          border-color: #999;
        }

        button {
          padding: 12px;
          background: #333;
          color: white;
          border-radius: 10px;
          border: none;
          font-weight: 500;
          cursor: pointer;
          transition: 0.2s;
        }

        button:hover {
          background: #000;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}