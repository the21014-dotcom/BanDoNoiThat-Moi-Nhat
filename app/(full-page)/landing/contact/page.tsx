'use client';

export default function ContactPage() {
  return (
    <div className="contact-page">

      {/* HERO */}
      <section className="hero">
        <div className="overlay">
          <h1>Liên hệ với chúng tôi</h1>
          <p>Chúng tôi luôn sẵn sàng hỗ trợ bạn</p>
        </div>
      </section>

      {/* INFO */}
      <section className="section">
        <div className="container grid-2">

          {/* LEFT */}
          <div>
            <h2>Thông tin liên hệ</h2>

            <div className="info-item">
              <h4>Địa chỉ</h4>
              <p>123 Tràng Tiền, Hoàn Kiếm, Hà Nội</p>
            </div>

            <div className="info-item">
              <h4>Hotline</h4>
              <p>0359729455</p>
            </div>

            <div className="info-item">
              <h4>Email</h4>
              <p>duynt1537@gmail.com</p>
            </div>

            <div className="info-item">
              <h4>Giờ làm việc</h4>
              <p>8:00 - 21:00 (Thứ 2 - Chủ nhật)</p>
            </div>
          </div>

          {/* RIGHT FORM */}
          <div className="form">
            <h2>Gửi tin nhắn</h2>

            <input placeholder="Họ và tên" />
            <input placeholder="Email" />
            <input placeholder="Số điện thoại" />
            <textarea placeholder="Nội dung..." rows={5}></textarea>

            <button>Gửi liên hệ</button>
          </div>

        </div>
      </section>

      {/* MAP */}
      <section className="map-section">
        <iframe
          src="https://www.google.com/maps?q=21.0285,105.8542&z=15&output=embed"
          loading="lazy"
        ></iframe>
      </section>

      <style jsx>{`
        .contact-page {
          background: #fff9ef;
        }

        .hero {
          height: 350px;
          background: url('https://images.unsplash.com/photo-1618221195710-dd6b41faaea6') center/cover;
          position: relative;
        }

        .overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.4);
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          color: white;
        }

        .overlay p{
          color: #fff9ef;
          font-size: 22px;
        }

        input:focus {
    border-color: #c8b6a6;
    box-shadow: 0 0 0 2px rgba(200, 182, 166, 0.3);
  }

        .overlay h1 {
          font-size: 42px;
          color: #fff9ef;
        }

        .section {
          padding: 60px 20px;
        }

        .container {
          max-width: 1100px;
          margin: auto;
        }

        .grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
        }

        h2 {
          font-size: 26px;
          margin-bottom: 20px;
          color: #4b3f35;
        }

        .info-item {
          margin-bottom: 15px;
        }

        .info-item h4 {
          margin-bottom: 5px;
          color: #b08968;
        }

        .form {
          background: #fffaf5;
          padding: 30px;
          border-radius: 16px;
          box-shadow: 0 4px 10px rgba(0,0,0,0.05);
        }

        .form input,
        .form textarea {
          width: 100%;
          padding: 12px;
          margin-bottom: 12px;
          border-radius: 10px;
          border: 1px solid #e6ddd4;
          background: #fff;
        }

        .form button {
          width: 100%;
          padding: 12px;
          border-radius: 30px;
          border: none;
          background: #c8b6a6;
          color: white;
          cursor: pointer;
        }

        .form button:hover {
          background: #b08968;
        }

        .map-section iframe {
          width: 100%;
          height: 400px;
          border: none;
        }
        @media (max-width: 768px) {
          .grid-2 {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}