'use client';

import { useEffect, useState } from 'react';

export default function Banner() {
  const banners = [
    '/images/banner1.png',
    '/images/banner2.png',
    '/images/banner3.png',
  ];

  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="banner">
      <div
        className="banner-slider"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {banners.map((img, index) => (
          <img key={index} src={img} alt="banner" />
        ))}
      </div>

      <button
        className="prev"
        onClick={() =>
          setCurrent(prev => prev === 0 ? banners.length - 1 : prev - 1)
        }
      >
        ‹
      </button>

      <button
        className="next"
        onClick={() =>
          setCurrent(prev => (prev + 1) % banners.length)
        }
      >
        ›
      </button>

      <div className="dots">
        {banners.map((_, i) => (
          <span
            key={i}
            className={i === current ? 'active' : ''}
            onClick={() => setCurrent(i)}
          />
        ))}
      </div>

      <style jsx>{`
        .banner {
          position: relative;
          overflow: hidden;
          height: 550px;
        }

        .banner-slider {
          display: flex;
          transition: transform 0.5s ease;
        }

        .banner-slider img {
          width: 100%;
          height: 550px;
          object-fit: cover;
          flex-shrink: 0;
        }

        .prev, .next {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(255,255,255,0.6);
          border: none;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          cursor: pointer;
          backdrop-filter: blur(4px);
        }

        .prev { left: 15px; }
        .next { right: 15px; }

        .dots {
          position: absolute;
          bottom: 15px;
          width: 100%;
          text-align: center;
        }

        .dots span {
          display: inline-block;
          width: 10px;
          height: 10px;
          margin: 0 5px;
          background: #ddd;
          border-radius: 50%;
          cursor: pointer;
        }

        .dots .active {
          background: #b08968;
        }
      `}</style>
    </div>
  );
}