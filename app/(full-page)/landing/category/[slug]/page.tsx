'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ProductCard from '@/app/(full-page)/landing/components/ProductCard';

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [products, setProducts] = useState<any[]>([]);
  const [category, setCategory] = useState<any>(null);
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/category/${slug}`)
      .then(res => res.json())
      .then(data => {
        setCategory(data.category);
        setChildren(data.children);
        setProducts(data.products);
        setLoading(false);
      });
  }, [slug]);

  return (
    <div className="container">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <h3>Danh mục</h3>

        {children.length === 0 ? (
          <p>Không có danh mục</p>
        ) : (
          children.map(cat => (
            <a key={cat.id} href={`/landing/category/${cat.slug}`}>
              {cat.name}
            </a>
          ))
        )}
      </aside>

      {/* CONTENT */}
      <main className="content">
        <h1 className="title">
          {category?.name || "Đang tải..."}
        </h1>

        {loading ? (
          <div className="loading">Đang tải sản phẩm...</div>
        ) : (
          <div className="grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}

        {/* ===== GIỚI THIỆU ===== */}
        <section className="about">
          <div className="about-text">
            <h2>Không gian sống tinh tế</h2>
            <p>
              Chúng tôi mang đến các sản phẩm nội thất hiện đại, tối giản và
              sang trọng, giúp bạn tạo nên một không gian sống ấm áp và đẳng cấp.
            </p>
          </div>

          <div className="about-images">
            <img src="https://images.unsplash.com/photo-1618220179428-22790b461013" />
            <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c" />
            <img src="https://images.unsplash.com/photo-1600210492493-0946911123ea" />
          </div>
        </section>
      </main>

      <style jsx>{`
        .container {
          display: flex;
          max-width: 100%;
          margin: auto;
          padding: 30px 20px;
          gap: 24px;
          background: #fdfaf6;
        }

        /* SIDEBAR */
        .sidebar {
          width: 260px;
          background: #fffaf3;
          border-radius: 16px;
          padding: 20px;
          height: fit-content;
          box-shadow: 0 6px 20px rgba(0,0,0,0.05);
        }

        .sidebar h3 {
          font-size: 16px;
          margin-bottom: 12px;
          color: #5c4b3f;
        }

        .sidebar a {
          display: block;
          padding: 10px 14px;
          border-radius: 10px;
          color: #6b5e53;
          text-decoration: none;
          transition: 0.25s;
        }

        .sidebar a:hover {
          background: #f1e7dd;
          color: #b08968;
          transform: translateX(4px);
        }

        /* CONTENT */
        .content {
          flex: 1;
        }

        .title {
          font-size: 28px;
          margin-bottom: 20px;
          color: #4b3f35;
        }

        /* GRID */
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 20px;
        }

        /* LOADING */
        .loading {
          text-align: center;
          padding: 40px;
          color: #8b7d6b;
        }

        /* ===== ABOUT ===== */
        .about {
          margin-top: 60px;
          background: #fffaf3;
          border-radius: 20px;
          padding: 40px;
        }

        .about-text {
          text-align: center;
          margin-bottom: 30px;
        }

        .about-text h2 {
          font-size: 28px;
          color: #4b3f35;
          margin-bottom: 10px;
        }

        .about-text p {
          color: #7a6a5a;
          max-width: 600px;
          margin: auto;
        }

        .about-images {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }

        .about-images img {
          width: 100%;
          height: 220px;
          object-fit: cover;
          border-radius: 16px;
          transition: 0.3s;
        }

        .about-images img:hover {
          transform: scale(1.03);
        }

        /* RESPONSIVE */
        @media (max-width: 768px) {
          .container {
            flex-direction: column;
          }

          .sidebar {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}