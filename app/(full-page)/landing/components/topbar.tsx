'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function TopBar() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    router.push('/dangnhapkhachhang');
  };

  const handleCartClick = () => {
    const token = localStorage.getItem('token');

    if (!token) {
      router.push('/dangnhapkhachhang');
    } else {
      router.push('/landing/cart');
    }
  };
const handleOrderClick = () => {
  const token = localStorage.getItem('token');

  if (!token) {
    router.push('/dangnhapkhachhang');
  } else {
    router.push('/landing/orders');
  }
};
  const handleWishlistClick = () => {
    const token = localStorage.getItem('token');

    if (!token) {
      router.push('/dangnhapkhachhang');
    } else {
      router.push('/landing/wishlist');
    }
  };

  return (
    <>
      <div className="topbar">
        <div className="topbar-container">

          {/* LEFT */}
          <div className="topbar-left">
            <div className="lang">
              <span className="active">VN</span>
              <span>EN</span>
            </div>

            <div className="phone">
              <i className="pi pi-phone"></i>
              <span>0369702620</span>
            </div>

            <div className="menu">
              <a href="/landing/about">Giới thiệu</a>
              <a href="/landing/voucher" className="highlight">
                Giảm giá đặc biệt
              </a>
            </div>
          </div>

          {/* RIGHT */}
          <div className="topbar-right">
            <i className="pi pi-map-marker"></i>
            <i className="pi pi-heart" onClick={handleWishlistClick}></i>
            <i className="pi pi-shopping-bag" onClick={handleCartClick}></i>
            <i
    className="pi pi-box"
    title="Đơn hàng của bạn"
    onClick={handleOrderClick}
  ></i>

            {!user ? (
              <button onClick={() => router.push('/dangnhapkhachhang')}>
                Đăng nhập <i className="pi pi-user"></i>
              </button>
            ) : (
              <div className="user-box">
                <span className="username">
                  Xin chào, {user.fullName}
                </span>

                <button className="logout" onClick={handleLogout}>
                  Đăng xuất
                </button>
              </div>
            )}
          </div>

        </div>
      </div>

      <style jsx>{`
        .topbar {
          width: 100%;
          height: 40px;
          background: #d6bfa9;
          border-bottom: 1px solid #e6ddd4;
          font-size: 14px;
        }

        .topbar-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 5px 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .topbar-left {
          display: flex;
          align-items: center;
          gap: 26px;
        }

        .lang {
          display: flex;
          gap: 8px;
          cursor: pointer;
          background: #ede3d9;
          padding: 4px 10px;
          border-radius: 999px;
        }

        .lang span {
          color: #7c6f64;
        }

        .lang .active {
          font-weight: 600;
          color: #4b3f35;
        }

        .phone {
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 500;
          color: #6b5e53;
        }

        .menu {
          display: flex;
          gap: 18px;
        }

        .menu a {
          text-decoration: none;
          color: #7c6f64;
          transition: 0.25s;
          position: relative;
          font-weight: 600;
        }

        .menu a:hover {
          color: #b08968;
          transform: translateY(-3px);
        }

        .menu .highlight {
          color: #9e7b5d;
          font-weight: 600;
        }

        .topbar-right {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .topbar-right i {
          cursor: pointer;
          transition: all 0.25s ease;
          color: #7c6f64;
          font-size: 16px;
          font-weight: 600;
        }

        .topbar-right i:hover {
          color: #b08968;
          transform: translateY(-3px);
        }

        button {
          border: none;
          background: #e6d5c3;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          color: #4b3f35;
          padding: 6px 12px;
          border-radius: 999px;
          transition: all 0.25s ease;
        }

        

        .user-box {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #ede3d9;
          padding: 0px 12px;
          border-radius: 999px;
        }

        .username {
          font-weight: 500;
          color: #4b3f35;
        }

        .logout {
          font-size: 13px;
          background: transparent;
          color: #b08968;
        }

        .logout:hover {
          text-decoration: underline;
        }
      `}</style>
    </>
  );
}
