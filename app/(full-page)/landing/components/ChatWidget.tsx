'use client';

import { useState } from 'react';

export default function ContactWidget() {
  const [open, setOpen] = useState(false);

  const zalo = () => window.open('https://zalo.me/0359729455', '_blank');
  const fb = () => window.open('https://www.facebook.com/profile.php?id=100046573862595', '_blank');
  const phone = () => (window.location.href = 'tel:0359729455');

  return (
    <>
      <div className="wrapper">

        {/* NÚT CON */}
        <div className={`item ${open ? 'show' : ''}`} onClick={zalo}>
          <img src="https://upload.wikimedia.org/wikipedia/commons/9/91/Icon_of_Zalo.svg" />
        </div>

        <div className={`item ${open ? 'show delay1' : ''}`} onClick={fb}>
          <i className="pi pi-facebook"></i>
        </div>

        <div className={`item ${open ? 'show delay2' : ''}`} onClick={phone}>
          <i className="pi pi-phone"></i>
        </div>

        {/* NÚT CHÍNH */}
        <div className="main-btn" onClick={() => setOpen(!open)}>
          {open ? '✕' : <i className="pi pi-comment"></i>}
        </div>
      </div>

      <style jsx>{`
        .wrapper {
          position: fixed;
          bottom: 25px;
          right: 25px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          z-index: 999;
        }

        .main-btn {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: linear-gradient(135deg, #d6c1b1, #a67c52);
          color: white;

          display: flex;
          justify-content: center;
          align-items: center;

          cursor: pointer;
          box-shadow: 0 10px 25px rgba(0,0,0,0.25);
          transition: 0.3s;
          font-size: 22px;
        }

        .main-btn:hover {
          transform: scale(1.1) rotate(10deg);
        }

        .item {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: white;

          display: flex;
          justify-content: center;
          align-items: center;

          cursor: pointer;
          box-shadow: 0 8px 20px rgba(0,0,0,0.2);

          opacity: 0;
          transform: translateY(20px) scale(0.5);
          transition: all 0.3s ease;
        }

        .item img {
          width: 26px;
          height: 26px;
        }

        .item i {
          font-size: 20px;
          color: #1877f2;
        }

        .item:nth-child(3) i {
          color: #28a745;
        }

        .show {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        .delay1 {
          transition-delay: 0.05s;
        }

        .delay2 {
          transition-delay: 0.1s;
        }

        .item:hover {
          transform: scale(1.15);
        }
      `}</style>
    </>
  );
}