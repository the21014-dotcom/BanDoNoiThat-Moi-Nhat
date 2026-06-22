'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number;
  images: { url: string }[];
}

export default function WishlistProductCard({
  product,
  onRemove,
}: {
  product: Product;
  onRemove: (productId: string) => void;
}) {
  const router = useRouter();

  const discount =
    product.salePrice && product.price
      ? Math.round(
          ((product.price - product.salePrice) / product.price) * 100
        )
      : null;

  return (
    <>
      <div className="product-card">
        {/* IMAGE */}
        <Link href={`/landing/chitietsanpham/${product.slug}`}>
          <div className="product-image">
            <img
              src={product.images?.[0]?.url || '/no-image.png'}
              alt={product.name}
            />
          </div>
        </Link>
        {/* CONTENT */}
        <div className="product-content">
          <h3 className="product-name">{product.name}</h3>

          <div className="product-price">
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

        {/* ACTION */}
        <div className="actions">
          <button
            className="view"
            onClick={() => router.push(`/landing/chitietsanpham/${product.slug}`)}
          >
            Chi tiết
          </button>

          <button
            className="remove"
            onClick={() => onRemove(product.id)}
          >
            Xoá
          </button>
        </div>
      </div>

      <style jsx>{`
.product-card {
  position: relative;
  border: 1px solid #e8dfcf;
  padding: 16px;
  background: #fffaf3;
  border-radius: 16px;
  transition: all 0.3s ease;
}

.product-card:hover {
  box-shadow: 0 10px 25px rgba(166,124,82,0.15);
  transform: translateY(-5px);
}

/* IMAGE */
.product-image {
  width: 200px;
  height: 200px;
  overflow: hidden;
  border-radius: 12px;
  background: #f5f0e6;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: 0.4s ease;
}

.product-card:hover img {
  transform: scale(1.08);
}

/* BADGE */
.badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #a67c52;
  color: #fff;
  padding: 6px 10px;
  font-size: 12px;
  border-radius: 8px;
  font-weight: 500;
}

/* CONTENT */
.product-content {
  margin-top: 12px;
}

.product-name {
  font-size: 16px;
  margin-bottom: 8px;
  color: #4b3a28;
  font-weight: 500;
}

/* PRICE */
.product-price {
  display: flex;
  gap: 8px;
  align-items: center;
}

.sale {
  color: #a67c52;
  font-weight: 600;
}

.original {
  text-decoration: line-through;
  color: #a89a87;
  font-size: 14px;
}

/* ACTION */
.actions {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}

/* BUTTON CHUNG */
button {
  flex: 1;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid #d6c7b2;
  background: #f5f0e6;
  color: #5a4632;
  cursor: pointer;
  transition: all 0.25s ease;
  font-weight: 500;
}

/* VIEW */
.view:hover {
  background: #a67c52;
  color: #fff;
  border-color: #a67c52;
}

/* REMOVE */
.remove:hover {
  background: #8b6f47;
  color: #fff;
  border-color: #8b6f47;
}

button:hover {
  transform: translateY(-2px);
}
`}</style>
    </>
  );
}