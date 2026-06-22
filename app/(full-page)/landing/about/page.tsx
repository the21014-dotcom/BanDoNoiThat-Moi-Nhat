'use client';
import { useRouter } from 'next/navigation';

export default function AboutPage() {
  const router = useRouter();
  return (
    <div className="about-page">

      {/* HERO */}
      <section className="hero">
        <div className="hero-overlay">
          <h1>Về chúng tôi</h1>
          <p>Nơi kiến tạo không gian sống đẳng cấp</p>
        </div>
      </section>

      {/* INTRO */}
      <section className="section">
        <div className="container">
          <h2>Chúng tôi là ai?</h2>
          <p>
            Chúng tôi là thương hiệu nội thất với hơn 10 năm kinh nghiệm trong việc
            thiết kế và cung cấp các sản phẩm nội thất hiện đại, tinh tế và tiện nghi.
            Sứ mệnh của chúng tôi là mang đến không gian sống lý tưởng cho mọi gia đình.
          </p>
        </div>
      </section>

      {/* STORY */}
      <section className="section bg">
        <div className="container grid-2">
          <div>
            <h2>Câu chuyện của chúng tôi</h2>
            <p>
              Khởi đầu từ một xưởng nhỏ, chúng tôi không ngừng phát triển để trở thành
              một thương hiệu nội thất uy tín. Với đội ngũ thiết kế sáng tạo và thợ
              thủ công lành nghề, chúng tôi tự hào mang đến những sản phẩm chất lượng cao.
            </p>
          </div>
          <img src="https://nhaxinh.com/wp-content/uploads/2021/10/nha-xinh-phong-khach-hien-dai-poppy-1.jpg" />
        </div>
      </section>

      {/* VALUES */}
      <section className="section">
        <div className="container">
          <h2>Giá trị cốt lõi</h2>
          <div className="grid-3">
            <div className="card">
              <h3>Chất lượng</h3>
              <p>Sản phẩm được chọn lọc kỹ lưỡng, đảm bảo độ bền và tính thẩm mỹ.</p>
            </div>
            <div className="card">
              <h3>Sáng tạo</h3>
              <p>Thiết kế luôn đổi mới, phù hợp xu hướng hiện đại.</p>
            </div>
            <div className="card">
              <h3>Khách hàng</h3>
              <p>Luôn đặt trải nghiệm khách hàng lên hàng đầu.</p>
            </div>
          </div>
        </div>
      </section>

      {/* TEAM */}
      <section className="section bg">
        <div className="container">
          <h2>Đội ngũ của chúng tôi</h2>
          <div className="grid-3">
            <div className="team">
              <img src="https://i.pravatar.cc/200?img=3" />
              <h4>Nguyễn Đức Duy</h4>
              <p>CEO & Founder</p>
            </div>
            <div className="team">
              <img src="https://i.pravatar.cc/200?img=1" />
              <h4>Nguyễn Thanh Tùng</h4>
              <p>Shipper</p>
            </div>
            <div className="team">
              <img src="https://i.pravatar.cc/200?img=2" />
              <h4>Phạm Đình Sơn</h4>
              <p>Marketing Manager</p>
            </div>
          </div>
        </div>
      </section>

      {/* SHOWROOM */}
      <section className="section">
        <div className="container grid-2">
          <img src="https://static-images.vnncdn.net/files/publish/2022/8/18/phong-cach-bac-au-563.jpg" />
          <div>
            <h2>Showroom</h2>
            <p>
              Hãy đến trực tiếp showroom của chúng tôi để trải nghiệm sản phẩm
              thực tế, cảm nhận chất liệu và nhận tư vấn từ đội ngũ chuyên gia.
            </p>
            <button className="btn" onClick={() => router.push('/landing/contact')}>Xem địa chỉ</button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <h2>Bạn đã sẵn sàng nâng cấp không gian sống?</h2>
        <button onClick={() => router.push('/landing/allproducts')}>Khám phá sản phẩm</button>
      </section>

      <style jsx>{`
        .about-page {

          background: #fff9ef;
        }

        .hero {
          height: 400px;
          background: url('https://images.unsplash.com/photo-1618221195710-dd6b41faaea6') center/cover;
          position: relative;
        }

        .hero-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.4);
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          color: white;
        }

        .hero-overlay p{
          color: #fff9ef;
          font-size: 22px;
        }

        .hero h1 {
          font-size: 42px;
          color: #fff9ef;
        }

        .section {
          padding: 60px 20px;
        }

        .bg {
          background: #f5f3ef;
        }

        .container {
          max-width: 100%;
          margin: auto;
        }

        h2 {
          font-size: 28px;
          margin-bottom: 20px;
          color: #4b3f35;
        }

        p {
          color: #6b5e53;
          line-height: 1.6;
        }

        .grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          align-items: center;
        }

        .grid-3 {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
        }

        .card {
          background: white;
          padding: 20px;
          border-radius: 16px;
          box-shadow: 0 4px 10px rgba(0,0,0,0.05);
          height: 150px;
        }

        .team {
          text-align: center;
        }

        .team img {
          border-radius: 50%;
          margin-bottom: 10px;
        }

        .btn {
          margin-top: 15px;
          padding: 10px 20px;
          border-radius: 30px;
          border: none;
          background: #c8b6a6;
          color: white;
          cursor: pointer;
        }

        .cta {
          text-align: center;
          padding: 60px 20px;
          background: #c8b6a6;
          color: white;
        }

        .cta button {
          margin-top: 20px;
          padding: 12px 28px;
          border-radius: 30px;
          border: none;
          background: white;
          color: #4b3f35;
          cursor: pointer;
        }

        .cta button:hover {
          background: #4b3f35;
          color: white;
        }

        img {
          width: 100%;
          border-radius: 16px;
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