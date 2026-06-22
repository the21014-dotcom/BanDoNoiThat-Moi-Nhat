'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function Menu() {
  const [openMenu, setOpenMenu] = useState(false);
  const [openRoom, setOpenRoom] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [roomCategories, setRoomCategories] = useState<Category[]>([]);

  const menuRef = useRef<HTMLLIElement>(null);
  const roomRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    fetch('/api/menu')
      .then(res => res.json())
      .then(data => setCategories(data));
  }, []);

  useEffect(() => {
    fetch('/api/menu?keyword=Phòng')
      .then(res => res.json())
      .then(data => setRoomCategories(data));
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: any) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target) &&
        roomRef.current && !roomRef.current.contains(e.target)
      ) {
        setOpenMenu(false);
        setOpenRoom(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <>
      <div className="header">
        <div className="header-container">

          <div className="logo">
            <a href="/landing/home">FURNIHOME</a>
          </div>

          <ul className="menu">
            <li><a href="/landing/home">Trang chủ</a></li>

            <li
              ref={menuRef}
              className="has-dropdown"
              onClick={() => {
                setOpenMenu(!openMenu);
                setOpenRoom(false);
              }}
            >
              Danh mục

              <div
                className={`mega-menu ${openMenu ? 'active' : ''}`}
                onClick={(e) => e.stopPropagation()}
              >
                {categories.length === 0 ? (
                  <div className="loading">Đang tải...</div>
                ) : (
                  categories.map((cat) => (
                    <a
                      key={cat.id}
                      href={`/landing/category/${cat.slug}`}
                      className="mega-item"
                      onClick={() => setOpenMenu(false)}
                    >
                      {cat.name}
                    </a>
                  ))
                )}
              </div>
            </li>

            <li
              ref={roomRef}
              className="has-dropdown"
              onClick={() => {
                setOpenRoom(!openRoom);
                setOpenMenu(false);
              }}
            >
              Phòng

              <div
                className={`dropdown-vertical ${openRoom ? 'active' : ''}`}
                onClick={(e) => e.stopPropagation()}
              >
                {roomCategories.length === 0 ? (
                  <div className="loading">Đang tải...</div>
                ) : (
                  roomCategories.map((cat) => (
                    <a
                      key={cat.id}
                      href={`/landing/category/${cat.slug}`}
                      className="dropdown-item"
                      onClick={() => setOpenRoom(false)}
                    >
                      {cat.name}
                    </a>
                  ))
                )}
              </div>
            </li>

            <li><a href="/landing/allproducts">Tất cả sản phẩm</a></li>
            <li><a href="/landing/about">Về chúng tôi</a></li>
            <li><a href="/landing/contact">Liên hệ</a></li>
          </ul>

          <div className="search"></div>

        </div>
      </div>

      <style jsx>{`
        .header {
          width: 100%;
          border-bottom: 1px solid #e6ddd4;
          background: #f5efe6;
          font-size: 16px;
          font-weight: 500;
        }

        .header-container {
          max-width: 1200px;
          margin: auto;
          padding: 14px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .logo a {
          font-size: 22px;
          font-weight: 600;
          color: #4b3f35;
          text-decoration: none;
          letter-spacing: 1px;
        }

        .menu {
          display: flex;
          list-style: none;
          gap: 28px;
        }

        .menu li {
          position: relative;
          cursor: pointer;
          color: #7c6f64;
          transition: all 0.25s ease;
        }

        .menu a {
          text-decoration: none;
          color: inherit;
        }

        .menu li:hover {
          color: #b08968;
        }

        /* MEGA MENU */
        .mega-menu {
          display: none;
          position: absolute;
          top: 55px;
          left: 120px;
          transform: translateX(-50%);
          width: 1100px;
          background: #fffaf5;
          border: 1px solid #e6ddd4;
          padding: 24px;
          grid-template-columns: repeat(5, 1fr);
          gap: 14px 36px;
          z-index: 999;
          box-shadow: 0 10px 30px rgba(0,0,0,0.08);
          border-radius: 16px;
          max-height: 420px;
          overflow-y: auto;
        }

        .mega-menu.active {
          display: grid;
          animation: fadeIn 0.25s ease;
        }

        .mega-menu a {
          font-size: 16px;
          color: #6b5e53;
          transition: all 0.25s ease;
        }

        .mega-menu a:hover {
          color: #b08968;
          transform: translateX(4px);
        }

        /* DROPDOWN PHÒNG */
        .dropdown-vertical {
          display: none;
          position: absolute;
          top: 55px;
          width: 180px;
          padding: 10px 0;
          background: #fffaf5;
          border: 1px solid #e6ddd4;
          z-index: 999;
          box-shadow: 0 10px 25px rgba(0,0,0,0.08);
          border-radius: 14px;
        }

        .dropdown-vertical.active {
          display: block;
          animation: fadeIn 0.25s ease;
        }

        .dropdown-vertical a {
          display: block;
          padding: 10px 16px;
          font-size: 16px;
          color: #6b5e53;
          transition: all 0.25s ease;
        }

        .dropdown-vertical a:hover {
          background: #f1e7dd;
          color: #b08968;
          padding-left: 20px;
        }

        /* ANIMATION */
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 1200px) {
          .mega-menu {
            width: 90vw;
            grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
          }
        }
      `}</style>
    </>
  );
}
