'use client';

import { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import Banner from '../components/Banner';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const [data, setData] = useState<any>(null);
  const router = useRouter();

  // SEARCH
  const [keyword, setKeyword] = useState('');
  const [searchResult, setSearchResult] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    if (!keyword.trim()) return;

    setSearching(true);
    setHasSearched(true);

    const res = await fetch(`/api/home?keyword=${keyword}`);
    const json = await res.json();

    setSearchResult(json.products || []);
    setSearching(false);
  };

  useEffect(() => {
    fetch('/api/home')
      .then(res => res.json())
      .then(setData);
  }, []);

  if (!data) return <div className="loading">Loading...</div>;

  return (

    <div className="home">

      <Banner />
      <br></br>

      {/* SEARCH */}
      <section className="search-section">
        <h2>Tìm kiếm sản phẩm</h2>

        <div className="search-box">
          <input
            placeholder="Nhập tên sản phẩm..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />

          <button onClick={handleSearch}>
            Tìm kiếm
          </button>

          {keyword && (
            <button
              className="clear-btn"
              onClick={() => {
                setKeyword('');
                setSearchResult([]);
                setHasSearched(false);
              }}
            >
              Xóa
            </button>
          )}
        </div>

        {searching && (
          <div className="search-loading">
            Đang tìm sản phẩm...
          </div>
        )}

        {hasSearched && searchResult.length > 0 && (
          <div className="product-grid">
            {searchResult.map((p: any) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}

        {hasSearched && !searching && keyword && searchResult.length === 0 && (
          <div className="no-result">
            Không tìm thấy sản phẩm
          </div>
        )}
      </section>

      {/* NEW PRODUCTS */}
      <section>
        <h2>Sản phẩm mới</h2>
        <div className="product-grid">
          {data.newProducts.map((p: any) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <div className="view-more-center">
          <span></span><button onClick={() => router.push('/landing/allproducts')}>
  Xem thêm
</button>
          <span></span>
        </div>
      </section>

      {/* SHOWROOM */}
      <section className="showroom-section">
        <div className="showroom-overlay">
          <h1>Xem, chạm và cảm nhận</h1>
          <button className="showroom-btn" onClick={() => router.push('/landing/contact')}>
            Tìm cửa hàng
          </button>
        </div>
      </section>

      {/* SALE */}
      <section>
        <h2>Sản phẩm giảm giá sốc</h2>
        <div className="product-grid">
          {data.saleProducts.map((p: any) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <div className="view-more-center">
          <span></span><button onClick={() => router.push('/landing/allproducts')}>
  Xem thêm
</button>
          <span></span>
        </div>
      </section>

      {/* BEST SELLING */}
      <section>
        <h2>Sản phẩm bán chạy</h2>
        <div className="product-grid">
          {data.bestSelling.map((p: any) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <div className="view-more-center">
          <span></span><button onClick={() => router.push('/landing/allproducts')}>
  Xem thêm
</button>
          <span></span>
        </div>
      </section>

      {/* DESIGN */}
      <section className="design-section">
        <div className="design-container">
          <div className="design-text">
            <h2>Thiết kế nội thất</h2>
            <p>
              Với kinh nghiệm hơn 26 năm trong thiết kế nội thất...
            </p>
            <button className="design-btn" onClick={() => router.push('/landing/about')}>Xem thêm</button>
          </div>

          <div className="design-image">
            <img src="https://nhaxinh.com/wp-content/uploads/2021/10/nha-xinh-phong-khach-hien-dai-poppy-1.jpg" />
          </div>
        </div>
      </section>

      <style jsx>{`
        .home {
          max-width: 100%;
          margin: auto;
          padding: 30px 20px;
          background: #fff9ef;
        }

        section {
          margin-bottom: 50px;
        }

        h2 {
          font-size: 22px;
          font-weight: 600;
          color: #4b3f35;
          margin-bottom: 20px;
          position: relative;
        }

        /* CATEGORY */
        .category-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
          gap: 16px;
        }

        .category-item {
          padding: 16px;
          background: #fffaf5;
          text-align: center;
          border-radius: 14px;
          cursor: pointer;
          color: #6b5e53;
          transition: 0.25s;
          box-shadow: 0 4px 10px rgba(0,0,0,0.05);
        }

        .category-item:hover {
          transform: translateY(-4px);
          background: #f1e7dd;
          color: #b08968;
        }

        /* PRODUCT */
        .product-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 22px;
        }

        /* VIEW MORE */
        .view-more-center {
          display: flex;
          align-items: center;
          gap: 15px;
          margin: 30px 0;
        }

        .view-more-center span {
          flex: 1;
          height: 1px;
          background: #e6ddd4;
        }

        .view-more-center button {
          padding: 8px 20px;
          border-radius: 20px;
          border: none;
          background: #c8b6a6;
          color: white;
          cursor: pointer;
        }

        .view-more-center button:hover {
          background: #b08968;
        }

        /* SHOWROOM */
        .showroom-section {
          height: 500px;
          background: url('https://static-images.vnncdn.net/files/publish/2022/8/18/phong-cach-bac-au-563.jpg') center/cover;
          position: relative;
          border-radius: 20px;
          overflow: hidden;
        }

        .showroom-section::before {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(60, 50, 40, 0.4);
        }

        .showroom-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          justify-content: center;
          align-items: center;
          flex-direction: column;
        }

        .showroom-overlay h1 {
          color: white;
          font-size: 36px;
        }

        .showroom-btn {
          padding: 10px 28px;
          border-radius: 30px;
          border: 1px solid white;
          color: white;
          background: transparent;
          cursor: pointer;
          margin-top: 10px;
        }

        /* DESIGN */
        .design-container {
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: #fffaf5;
          border-radius: 20px;
          overflow: hidden;
        }

        .design-text {
          padding: 50px;
        }

        .design-text p {
          color: #6b5e53;
        }

        .design-btn {
          padding: 12px 24px;
          border-radius: 30px;
          border: none;
          background: #c8b6a6;
          color: white;
          cursor: pointer;
        }

        .design-btn:hover {
          background: #b08968;
        }

        /* SEARCH */
        .search-box {
          display: flex;
          gap: 10px;
          margin: 20px auto;
          width: 70%;
        }

        .search-box input {
          flex: 1;
          padding: 12px;
          border-radius: 12px;
          border: 1px solid #e6ddd4;
          background: #fffaf5;
        }

        .search-box button {
          padding: 12px 18px;
          border-radius: 12px;
          border: none;
          background: #c8b6a6;
          color: white;
          cursor: pointer;
        }

        .clear-btn {
          background: #e6ddd4 !important;
          color: #4b3f35 !important;
        }

        .no-result {
          text-align: center;
          color: #8b7d6b;
        }
          .design-section { margin: 60px 0; } .design-container { display: grid; grid-template-columns: 1fr 1fr; align-items: center; background: #f5f3ef; overflow: hidden; } /* LEFT */ .design-text { padding: 60px; } .design-text h2 { font-size: 36px; margin-bottom: 20px; } .design-text p { font-size: 16px; line-height: 1.6; color: #555; margin-bottom: 30px; } /* BUTTON */ .design-btn { padding: 12px 24px; border: 2px solid #6b8e5a; background: transparent; color: #6b8e5a; border-radius: 30px; cursor: pointer; transition: 0.3s; } .design-btn:hover { background: #6b8e5a; color: white; } /* RIGHT */ .design-image { width: 100%; height: 100%; } .design-image img { width: 100%; height: 100%; object-fit: cover; }
      `}</style>
    </div>
  );
}