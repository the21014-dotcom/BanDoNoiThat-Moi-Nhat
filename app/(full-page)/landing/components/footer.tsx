'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="footer">

      {/* ===== TOP (Banner + Subscribe) ===== */}
      <div className="footer-banner">
        <div className="overlay">
          <div className="footer-banner-content">
            
            <button className="store-btn">
              HỆ THỐNG CỬA HÀNG
            </button>

            <div className="subscribe">
              <input placeholder="Nhập email của bạn" />
              <button>ĐĂNG KÝ</button>
            </div>

          </div>
        </div>
      </div>

      {/* ===== MAIN ===== */}
      <div className="footer-main">
        <div className="footer-container">

          {/* CỘT 1 */}
          <div className="footer-col">
            <h3>FURNIHOME</h3>
            <p>
              Chuyên cung cấp nội thất cao cấp: sofa, bàn ghế, giường ngủ,
              trang trí nhà cửa với thiết kế hiện đại.
            </p>
          </div>

          {/* CỘT 2 */}
          <div className="footer-col">
            <h4>Danh mục</h4>
            <a href="#">Phòng bếp</a>
            <a href="#">Bàn ăn</a>
            <a href="#">Giường ngủ</a>
            <a href="#">Đèn trang trí</a>
          </div>

          {/* CỘT 3 */}
          <div className="footer-col">
            <h4>Chính sách</h4>
            <a href="#">Chính sách bảo hành</a>
            <a href="#">Chính sách đổi trả</a>
            <a href="#">Chính sách vận chuyển</a>
            <a href="#">Điều khoản sử dụng</a>
          </div>

          {/* CỘT 4 */}
          <div className="footer-col">
            <h4>Liên hệ</h4>
            <p>📍 Hà Nội, Việt Nam</p>
            <p>📞 0359729455</p>
            <p>✉️ Duynt1537@gmail.com</p>

            <div className="socials">
              <span>Facebook</span>
              <span>Instagram</span>
              <span>Zalo</span>
            </div>
          </div>

        </div>
      </div>

      {/* ===== BOTTOM ===== */}
      <div className="footer-bottom">
        © 2026 MyShop. All rights reserved.
      </div>

      <style jsx>{`
/* ===== BANNER ===== */
.footer-banner {
  height: 250px;
  background: url('https://2dhouse.vn/wp-content/uploads/2023/08/363412442_735803118556065_2164117359828161389_n.jpeg') center/cover no-repeat;
  position: relative;
}

.overlay {
  background: rgba(90, 70, 50, 0.5); /* nâu overlay */
  height: 100%;
  display: flex;
  align-items: center;
}

.footer-banner-content {
  max-width: 1200px;
  margin: auto;
  width: 100%;

  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* BUTTON */
.store-btn {
  padding: 12px 20px;
  border: 1px solid #f5f0e6;
  background: transparent;
  color: #f5f0e6;
  cursor: pointer;
  transition: all 0.3s;
}

.store-btn:hover {
  background: #f5f0e6;
  color: #5a4632;
}

/* SUBSCRIBE */
.subscribe {
  display: flex;
}

.subscribe input {
  padding: 10px;
  width: 250px;
  border: none;
  outline: none;
  background: #f5f0e6;
}

.subscribe button {
  padding: 10px 16px;
  background: #a67c52;
  color: white;
  border: none;
  cursor: pointer;
  transition: 0.3s;
}

.subscribe button:hover {
  background: #8b6f47;
}

/* ===== MAIN ===== */
.footer-main {
  background: #f5f0e6; /* be */
  color: #5a4632;
  padding: 50px 0;
}

.footer-container {
  max-width: 1200px;
  margin: auto;

  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px;
}

.footer-col h3,
.footer-col h4 {
  color: #3e2f1c;
  margin-bottom: 15px;
}

.footer-col p {
  font-size: 14px;
  line-height: 1.6;
}

.footer-col a {
  display: block;
  color: #6b553c;
  text-decoration: none;
  margin-bottom: 8px;
  font-size: 14px;
  transition: 0.3s;
}

.footer-col a:hover {
  color: #a67c52;
  transform: translateX(5px);
}

/* SOCIAL */
.socials {
  margin-top: 10px;
}

.socials span {
  display: inline-block;
  margin-right: 10px;
  cursor: pointer;
  color: #6b553c;
  transition: 0.3s;
}

.socials span:hover {
  color: #a67c52;
}

/* ===== BOTTOM ===== */
.footer-bottom {
  text-align: center;
  padding: 15px;
  background: #e8dfcf;
  color: #7a664f;
  font-size: 14px;
}

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .footer-container {
    grid-template-columns: 1fr 1fr;
  }

  .footer-banner-content {
    flex-direction: column;
    gap: 20px;
  }
}
      `}</style>
    </footer>
  );
}