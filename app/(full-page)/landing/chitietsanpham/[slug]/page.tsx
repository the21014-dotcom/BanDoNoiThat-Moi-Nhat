'use client';

import { useEffect, useState } from 'react';
import ProductCard from '@/app/(full-page)/landing/components/ProductCard';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function ProductDetail({ params }: any) {
  const [product, setProduct] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'warranty' | 'shipping'>('desc');
  const [liked, setLiked] = useState(false);
  const [user, setUser] = useState<any>(null);

  const router = useRouter();

  //////////////////////////////////////////////////
  // GET USER FROM LOCALSTORAGE
  //////////////////////////////////////////////////
  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }
  }, []);

  //////////////////////////////////////////////////
  // FETCH PRODUCT
  //////////////////////////////////////////////////
  useEffect(() => {
    fetch(`/api/product/${params.slug}`)
      .then((res) => res.json())
      .then((data) => {
        setProduct(data);
        setSelectedImage(data.images?.[0]?.url || '');
        setSelectedVariant(data.variants?.[0] || null);
      });
  }, [params.slug]);
  const formatPrice = (price: number) =>
    Number(price || 0).toLocaleString() + 'đ';

  const currentPrice =
  selectedVariant?.price ??
  product?.finalPrice ??
  product?.price ??
  0;

const currentStock =
  selectedVariant?.stock ??
  product?.stock ??
  0;

  //////////////////////////////////////////////////
  // WISHLIST
  //////////////////////////////////////////////////

  useEffect(() => {
  const checkWishlist = async () => {
    if (!user || !product) return;

    try {
      const res = await fetch(
        `/api/wishlist/check?userId=${user.id}&productId=${product.id}`
      );

      if (res.ok) {
        const data = await res.json();
        setLiked(data.liked);
      }
    } catch (err) {
      console.log(err);
    }
  };

  if (user && product) {
    checkWishlist();
  }
}, [user, product]);

  const handleWishlist = async () => {
  if (!user) {
    toast.error('Vui lòng đăng nhập!');
    router.push('/dangnhapkhachhang');
    return;
  }

  try {
    const res = await fetch('/api/wishlist', {
      method: liked ? 'DELETE' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: user.id,
        productId: product.id,
      }),
    });

    if (res.ok) {
      setLiked(!liked);
      toast.success(
        liked
          ? 'Đã xoá khỏi wishlist'
          : 'Đã thêm vào wishlist'
      );
    }
  } catch {
    toast.error('Có lỗi xảy ra');
  }
};

  //////////////////////////////////////////////////
  // ADD TO CART (FIXED)
  //////////////////////////////////////////////////
  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Vui lòng đăng nhập!');
      router.push('/dangnhapkhachhang');
      return;
    }

    if (currentStock <= 0) {
      toast.error('Sản phẩm đã hết hàng');
      return;
    }

    if (quantity > currentStock) {
      toast.error('Số lượng vượt tồn kho');
      return;
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          productId: product.id,
          variantId: selectedVariant?.id || null,
          quantity,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.error || 'Thêm giỏ hàng thất bại');
        return;
      }

      toast.success('Đã thêm vào giỏ hàng');
    } catch {
      toast.error('Có lỗi xảy ra');
    }
  };

  if (!product) return <div>Loading...</div>;

  return (
    <>
      <div className="container">
        <div className="product">
          {/* LEFT */}
          <div className="left">
            <div className="thumbs">
              {product.images?.map((img: any) => (
                <img
                  key={img.id}
                  src={img.url}
                  onClick={() => setSelectedImage(img.url)}
                  className={selectedImage === img.url ? 'active' : ''}
                />
              ))}
            </div>

            <div className="main">
              <img src={selectedImage} />
            </div>
          </div>

          {/* RIGHT */}
          <div className="right">
            <h1>{product.name}</h1>

            <div className="price">
              {formatPrice(currentPrice)}
            </div>

            {/* VARIANT */}
            <div className="variants">
              <p><b>Phiên bản:</b></p>

              <div className="variant-options">
                {product.variants?.map((v: any) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={selectedVariant?.id === v.id ? 'active' : ''}
                  >
                    {v.name}
                  </button>
                ))}
              </div>

              <p style={{ marginTop: 8, color: '#666' }}>
                Còn lại:{' '}
                <b style={{ color: currentStock > 0 ? '#4CAF50' : 'red' }}>
                  {currentStock}
                </b>{' '}
                sản phẩm
              </p>
            </div>

            {/* INFO */}
            <div className="info">
              <p><b>Chất liệu:</b> {product.material || 'Đang cập nhật'}</p>
              <p><b>Kích thước:</b> {product.dimensions || 'Đang cập nhật'}</p>
            </div>

            {/* QUANTITY */}
            <div className="quantity">
              <button
                className="btn minus"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                -
              </button>

              <input value={quantity}/>

              <button
                className="btn plus"
                onClick={() =>
                  setQuantity(Math.min(quantity + 1, currentStock))
                }
              >
                +
              </button>
            </div>

            {/* ACTION */}
            <div className="actions">
              <button
                className="add"
                onClick={handleAddToCart}
                disabled={currentStock <= 0}
              >
                {currentStock <= 0 ? 'Hết hàng' : 'Thêm vào giỏ'}
              </button>

              <button
                className={`buy ${liked ? 'active' : ''}`}
                onClick={handleWishlist}
              >
                <i className="pi pi-heart"></i>
              </button>
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="section">
          <div className="tabs">
            <span
              className={activeTab === 'desc' ? 'active' : ''}
              onClick={() => setActiveTab('desc')}
            >
              Mô tả
            </span>

            <span
              className={activeTab === 'warranty' ? 'active' : ''}
              onClick={() => setActiveTab('warranty')}
            >
              Bảo hành
            </span>

            <span
              className={activeTab === 'shipping' ? 'active' : ''}
              onClick={() => setActiveTab('shipping')}
            >
              Vận chuyển
            </span>
          </div>

          <div className="tab-content">
            {activeTab === 'desc' && <p>{product.description}</p>}
            {activeTab === 'warranty' && (
  <div>
    <p>✔ Bảo hành chính hãng 12 tháng</p>
    <p>✔ 1 đổi 1 trong 7 ngày nếu lỗi từ nhà sản xuất</p>
    <p>✔ Hỗ trợ sửa chữa trọn đời</p>
    <p>✔ Áp dụng tại tất cả cửa hàng trên toàn quốc</p>
    <p>✔ Không áp dụng với lỗi do người dùng</p>
  </div>
)}

{activeTab === 'shipping' && (
  <div>
    <p>🚚 Giao hàng toàn quốc</p>
    <p>⏱ Nội thành: 1 - 2 ngày</p>
    <p>⏱ Ngoại thành: 3 - 5 ngày</p>
    <p>💰 Miễn phí vận chuyển cho đơn từ 500.000đ</p>
    <p>📦 Kiểm tra hàng trước khi thanh toán</p>
  </div>
)}
          </div>
        </div>
{/* ===== REVIEW ===== */}
<div className="section">
  <h2>Đánh giá sản phẩm</h2>

  {/* SUMMARY */}
  <div className="review-summary">
    <div className="left">
      <div className="avg">
        {product.avgRating?.toFixed(1) || 0}
      </div>

      <div className="stars big">
        {'★'.repeat(Math.round(product.avgRating || 0))}
        {'☆'.repeat(5 - Math.round(product.avgRating || 0))}
      </div>

      <p>{product.reviews?.length || 0} đánh giá</p>
    </div>

  </div>

  {/* LIST */}
  {product.reviews?.length === 0 && (
    <p className="empty">Chưa có đánh giá nào</p>
  )}

  <div className="review-list">
  {product.reviews?.map((r: any) => (
    <div key={r.id} className="review-item">
      
      {/* AVATAR */}
      <div className="avatar">
        {r.user.fullName.charAt(0).toUpperCase()}
      </div>

      {/* CONTENT */}
      <div className="content">
        
        {/* NAME + STARS */}
        <div className="top">
          <span className="name">{r.user.fullName}</span>

          <span className="stars">
            {'★'.repeat(r.rating)}
            {'☆'.repeat(5 - r.rating)}
          </span>
        </div>

        {/* COMMENT */}
        {r.comment && (
          <p className="comment">{r.comment}</p>
        )}
      </div>
    </div>
  ))}
</div>
</div>
        {/* RELATED */}
        <div className="section">
          <h2>Sản phẩm liên quan</h2>

          <div className="related">
            {product.relatedProducts?.map((p: any) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </div>

      {/* STYLE */}
      <style jsx>{`
/* ===== CONTAINER ===== */
.container {
  max-width: 100%;
  margin: auto;
  padding: 40px 20px;
  background: #fdfaf6;
}

/* ===== PRODUCT ===== */
.product {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 50px;
}

/* LEFT */
.left {
  display: flex;
  gap: 15px;
}

.thumbs {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.thumbs img {
  width: 70px;
  height: 70px;
  object-fit: cover;
  border-radius: 10px;
  border: 2px solid transparent;
  cursor: pointer;
}

.thumbs img.active {
  border-color: #c8a27c;
}

.main img {
  width: 100%;
  height: 460px;
  object-fit: cover;
  border-radius: 20px;
}

/* RIGHT */
.right h1 {
  font-size: 28px;
  color: #4b3f35;
}

.price {
  color: #b08968;
  font-size: 30px;
  font-weight: bold;
  margin: 20px 0;
}

/* VARIANT */
.variant-options {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.variant-options button {
  padding: 8px 14px;
  border-radius: 20px;
  border: 1px solid #ddd;
  background: #fff;
  cursor: pointer;
}

.variant-options button.active {
  border-color: #b08968;
  color: #b08968;
}

/* INFO */
.info {
  margin-top: 15px;
  padding: 15px;
  background: #f5efe6;
  border-radius: 12px;
}

/* QUANTITY */
.quantity {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 20px 0;
  background: white;
  width: 120px;
  height: 40px;
  border-radius: 50%;
  padding: 10px;
}

.quantity button {
  width: 40px;
  height: 40px;
  border: none;
  background: white;
  cursor: pointer;
}

.quantity input {
  width: 30px;
  text-align: center;
  border: none;
}

/* ACTION */
.actions {
  display: flex;
  gap: 10px;
}

.add {
  flex: 1;
  background: #b08968;
  color: white;
  border: none;
  border-radius: 25px;
  padding: 12px;
  cursor: pointer;
}

.wishlist {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
}

.wishlist.active {
  color: red;
  border-color: red;
}

/* ===== TABS ===== */
.section {
  margin-top: 50px;
}

.tabs {
  display: flex;
  gap: 30px;
  border-bottom: 1px solid #eee;
  font-size: 18px;
}

.tabs span {
  cursor: pointer;
  padding-bottom: 8px;
}

.tabs .active {
  border-bottom: 2px solid #b08968;
  color: #b08968;
}

/* ===== REVIEW ===== */
.review-summary {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}

.avg {
  font-size: 22px;
  font-weight: bold;
  color: #b08968;
}

.stars {
  color: #f5a623;
}

/* LIST */
.review-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.review-item {
  display: flex;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

/* AVATAR */
.review-item .avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

/* CONTENT */
.review-item .content {
  flex: 1;
}

/* TOP */
.review-item .top {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* NAME */
.review-item .name {
  font-weight: 600;
}

/* COMMENT */
.review-item .comment {
  margin-top: 3px;
  color: #444;
}

/* EMPTY */
.empty {
  color: #888;
}

/* ===== RELATED ===== */
.related {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .product {
    grid-template-columns: 1fr;
  }

  .related {
    grid-template-columns: 1fr;
  }
}
  .tab-content {
        margin-top: 20px;
        width: 70%;
        font-size: 18px
  }
        /* ===== WISHLIST BUTTON ===== */
.buy {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 1px solid #ddd;
  background: white;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s ease;

  display: flex;
  align-items: center;
  justify-content: center;
}

/* hover nhẹ */
.buy:hover {
  background: #f5efe6;
  transform: scale(1.05);
}

/* khi đã like */
.buy.active {
  color: #e74c3c;
  border-color: #e74c3c;
  background: #fff0f0;
}

/* icon mượt hơn */
.buy i {
  transition: transform 0.2s ease;
}

.buy:hover i {
  transform: scale(1.2);
}
  .buy.active i {
  animation: heartBeat 0.4s ease;
}

@keyframes heartBeat {
  0% { transform: scale(1); }
  50% { transform: scale(1.4); }
  100% { transform: scale(1); }
}
`}</style>
    </>
  );
}