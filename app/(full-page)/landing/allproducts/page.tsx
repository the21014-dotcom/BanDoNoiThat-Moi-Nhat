'use client';

import { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  const [keyword, setKeyword] = useState('');
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [materials, setMaterials] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);

  //////////////////////////////////////////////////////
  useEffect(() => {
    fetch('/api/home')
      .then(res => res.json())
      .then(data => setCategories(data.categories || []));
  }, []);

  //////////////////////////////////////////////////////
  const fetchProducts = async () => {
  const params = new URLSearchParams();

  if (keyword) params.append('keyword', keyword);
  if (categoryIds.length)
    params.append('categoryIds', categoryIds.join(','));
  if (materials.length)
    params.append('materials', materials.join(','));
  if (minPrice) params.append('minPrice', minPrice);
  if (maxPrice) params.append('maxPrice', maxPrice);
  if (sort) params.append('sort', sort);

  const res = await fetch(`/api/product/filter?${params}`);
  const data = await res.json();

if (data.success) {
  setProducts(data.data);
} else {
  console.error(data.error);
  setProducts([]);
}}

  useEffect(() => {
    fetchProducts();
  }, [categoryIds, materials, minPrice, maxPrice, sort, keyword]);

  //////////////////////////////////////////////////////
  // CATEGORY LIST (NEW UI)
  //////////////////////////////////////////////////////
  const toggleCategory = (id: string) => {
    setCategoryIds(prev =>
      prev.includes(id)
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };
const flattenCategories = (cats: any[]): any[] => {
  let result: any[] = [];

  cats.forEach((cat) => {
    result.push(cat);

    if (cat.children?.length > 0) {
      result = result.concat(flattenCategories(cat.children));
    }
  });

  return result;
};
  const renderCategory = (cats: any[]) => {
  const flat = flattenCategories(cats);

  return flat.map((cat) => {
    const isActive = categoryIds.includes(cat.id);

    return (
      <div
        key={cat.id}
        onClick={() => toggleCategory(cat.id)}
        style={{
          padding: '10px 14px',
          borderRadius: 10,
          cursor: 'pointer',
          marginBottom: 8,
          transition: '0.25s',

          background: isActive ? '#a67c52' : '#f5f0e6',
          color: isActive ? '#fff' : '#4b3a28',
          fontWeight: 500,
        }}
      >
        {cat.name}
      </div>
    );
  });
};

  //////////////////////////////////////////////////////
  const materialList = ["Gỗ", "Kim loại", "Thép", "Da", "Vải", "Nhựa"];

  const toggleMaterial = (m: string) => {
    setMaterials(prev =>
      prev.includes(m)
        ? prev.filter(i => i !== m)
        : [...prev, m]
    );
  };

  //////////////////////////////////////////////////////
  return (
    <div className="products-page">

      {/* TOP */}
      <div className="top-bar">

        <div className="search-box">
          <input
            placeholder="Tìm kiếm sản phẩm..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchProducts()}
          />
          <button onClick={fetchProducts}>Tìm</button>
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="sort"
        >
          <option value="newest">Mới nhất</option>
          <option value="price-asc">Giá tăng dần</option>
          <option value="price-desc">Giá giảm dần</option>
          <option value="name-asc">A → Z</option>
          <option value="name-desc">Z → A</option>
        </select>

      </div>

      <div className="layout">

        {/* SIDEBAR */}
        <div className="sidebar">

          {/* CATEGORY */}
          <div className="filter-box">
            <h3>Danh mục</h3>
            {renderCategory(categories)}
          </div>

          {/* MATERIAL */}
          <div className="filter-box">
            <h3>Chất liệu</h3>

            {materialList.map(m => (
              <div
                key={m}
                className={`material-item ${
                  materials.includes(m) ? 'active' : ''
                }`}
                onClick={() => toggleMaterial(m)}
              >
                {m}
              </div>
            ))}
          </div>

          {/* PRICE */}
          <div className="filter-box">
            <h3>Khoảng giá</h3>

            <div className="price-row">
              <input
                placeholder="Từ"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <input
                placeholder="Đến"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          <button
            className="clear"
            onClick={() => {
              setCategoryIds([]);
              setMaterials([]);
              setMinPrice('');
              setMaxPrice('');
            }}
          >
            Xóa bộ lọc
          </button>

        </div>

        {/* PRODUCTS */}
        <div className="products">
          <div className="grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {products.length === 0 && (
            <div className="no-product">
              Không có sản phẩm
            </div>
          )}
        </div>

      </div>

      <style jsx>{`
.filter-box {
        margin-bottom: 20px;
}
/* PAGE */
.products-page{
  padding:30px 20px;
  background: #fffbf4;
}

/* TOP */
.top-bar{
  display:flex;
  justify-content:space-between;
  margin-bottom:25px;
  gap:20px;
}

.search-box{
  display:flex;
  flex:1;
}

.search-box input{
  flex:1;
  padding:12px;
  border:1px solid #ddd;
  border-radius:8px 0 0 8px;
  background:#fffaf3;
}

.search-box:focus {
    border-color: #c8b6a6;
    box-shadow: 0 0 0 2px rgba(200, 182, 166, 0.3);}

.search-box button{
  padding:0 20px;
  background:#a67c52;
  color:white;
  border:none;
  border-radius:0 8px 8px 0;
  cursor:pointer;
  transition:0.3s;
}

.search-box button:hover{
  background:#8b6f47;
}

.sort{
  padding:12px;
  border-radius:8px;
  border:1px solid #ddd;
  background:#fffaf3;
}

/* LAYOUT */
.layout{
  display:grid;
  grid-template-columns:260px 1fr;
  gap:25px;
}

/* SIDEBAR */
.sidebar{
  padding:20px;
  border-radius:12px;
  background:#fffaf3;
  box-shadow:0 5px 15px rgba(0,0,0,0.05);
}

/* CATEGORY LIST */
.cat-item{
  padding:10px 14px;
  border-radius:10px;
  cursor:pointer;
  transition:all 0.25s ease;

  color:#4b3a28; /* đậm hơn */
  font-weight:500;
}

/* hover rõ hơn */
.cat-item:hover{
  background:#e8dfcf;
  transform:translateX(6px);
}

/* ACTIVE RÕ RÀNG */
.cat-item.active{
  background:#a67c52;
  color:white;
  box-shadow:0 4px 10px rgba(166,124,82,0.3);
}

.cat-child{
  padding-left:16px;
  margin-top:5px;
  border-left:2px solid #e0d3bf;
}

/* MATERIAL */
.material-item{
  padding:8px 12px;
  margin-bottom:8px;
  border-radius:8px;
  cursor:pointer;
  background:#f5f0e6;
  transition:0.2s;
}

.material-item:hover{
  background:#e8dfcf;
}

.material-item.active{
  background:#a67c52;
  color:white;
}

/* PRICE */
.price-row{
  display:flex;
  gap:8px;
}

.price-row input{
  width:100%;
  padding:10px;
  border-radius:8px;
  border:1px solid #ddd;
  background:#fffaf3;
}

/* BUTTON */
.clear{
  width:100%;
  padding:12px;
  border:none;
  border-radius:8px;
  background:#8b6f47;
  color:white;
  cursor:pointer;
  transition:0.3s;
}

.clear:hover{
  background:#6e5637;
}

/* PRODUCTS */
.grid{
  display:grid;
  grid-template-columns:repeat(auto-fill,minmax(220px,1fr));
  gap:16px;
}

.no-product{
  padding:60px;
  text-align:center;
  color:#7a664f;
}

/* MOBILE */
@media (max-width:1000px){
  .layout{
    grid-template-columns:1fr;
  }
}

      `}</style>
    </div>
  );
}