import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { myData } from "@/constants/my-data";
import { FULL_SITE_URL } from "@/lib/base-path";

export const metadata: Metadata = {
  title: "Chính Sách Quyền Riêng Tư (Privacy Policy) — ShareMe",
  description:
    "Chính sách quyền riêng tư và bảo mật dữ liệu người dùng (Privacy Policy & Google User Data Disclosure) của nền tảng tài liệu kỹ thuật ShareMe - Automation Notes.",
  alternates: {
    canonical: `${FULL_SITE_URL}/privacy`,
  },
};

export default function PrivacyPolicyPage() {
  const effectiveDate = "2026-12-22";

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <article
        className="space-y-8 rounded-2xl border border-border bg-card p-6
          shadow-xs sm:p-10"
      >
        <header className="space-y-3 border-b border-border pb-6">
          <div
            className="inline-flex items-center rounded-full bg-primary/10 px-3
              py-1 text-xs font-semibold text-primary"
          >
            Privacy Policy · Chính sách Quyền riêng tư
          </div>
          <h1
            className="text-2xl font-bold tracking-tight text-foreground
              sm:text-3xl"
          >
            Chính Sách Quyền Riêng Tư — ShareMe ({myData.brand_name})
          </h1>
          <p className="text-sm text-muted-foreground">
            Ngày có hiệu lực (Effective Date): <strong>{effectiveDate}</strong>{" "}
            · Áp dụng cho website{" "}
            <a
              href={FULL_SITE_URL}
              className="font-medium text-primary hover:underline"
            >
              {FULL_SITE_URL}
            </a>
          </p>
        </header>

        {/* 1. Overview */}
        <section
          className="space-y-3 text-sm leading-relaxed text-foreground/90"
        >
          <h2 className="text-lg font-bold text-foreground">
            1. Giới thiệu chung (Overview)
          </h2>
          <p>
            <strong>ShareMe ({myData.brand_name})</strong> là cổng tài liệu kỹ
            thuật tự động hóa mở (PLC, Servo EtherCAT, Biến tần) và bộ công cụ
            tính toán kỹ thuật trực tuyến tại{" "}
            <a
              href={FULL_SITE_URL}
              className="text-primary underline-offset-4 hover:underline"
            >
              {FULL_SITE_URL}
            </a>
            . Người đọc có thể truy cập toàn bộ tài liệu, công cụ tính toán và
            lưu ghi chú cá nhân trực tiếp trên trình duyệt của thiết bị mà{" "}
            <strong>không bắt buộc phải đăng ký hay đăng nhập tài khoản</strong>
            .
          </p>
          <p>
            Chính sách này giải thích minh bạch loại dữ liệu nào được thu thập,
            cách thức sử dụng, lưu trữ, bảo vệ và quyền xóa dữ liệu của người
            dùng khi bạn chủ động chọn đăng nhập (qua Google Sign-In, GitHub
            hoặc Email) để đồng bộ Sổ tay ghi chú giữa nhiều thiết bị.
          </p>
        </section>

        {/* 2. Data Accessed & Collected */}
        <section
          className="space-y-3 text-sm leading-relaxed text-foreground/90"
        >
          <h2 className="text-lg font-bold text-foreground">
            2. Dữ liệu chúng tôi truy cập và thu thập (Information We Collect
            &amp; Google User Data Accessed)
          </h2>
          <p>
            Khi bạn sử dụng chế độ mặc định (không đăng nhập), toàn bộ ghi chú
            của bạn chỉ nằm cục bộ trong bộ nhớ trình duyệt (
            <code>localStorage</code>) trên thiết bị của bạn và không gửi về bất
            kỳ máy chủ nào.
          </p>
          <p>
            Khi bạn chủ động chọn đăng nhập để bật tính năng{" "}
            <strong>Đồng bộ giữa các thiết bị</strong> (thông qua{" "}
            <strong>Google OAuth 2.0</strong>, <strong>GitHub OAuth</strong>{" "}
            hoặc liên kết Email), ứng dụng chỉ yêu cầu các quyền định danh cơ
            bản không nhạy cảm (<code>openid</code>, <code>email</code>,{" "}
            <code>profile</code>) bao gồm:
          </p>
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              <strong>Địa chỉ Email (Email Address)</strong>: Dùng để định danh
              duy nhất tài khoản đồng bộ của bạn và hiển thị trạng thái tài
              khoản đang kết nối.
            </li>
            <li>
              <strong>
                Tên hiển thị &amp; Ảnh đại diện cơ bản (Basic Profile Info)
              </strong>
              : Được cung cấp tiêu chuẩn bởi hồ sơ công khai Google / GitHub khi
              xác thực phiên đăng nhập.
            </li>
            <li>
              <strong>
                Nội dung Sổ tay ghi chú do bạn tạo (User-Created Notes)
              </strong>
              : Bao gồm tiêu đề ghi chú, nội dung ghi chú cá nhân, đoạn văn bản
              trích dẫn, đường dẫn bài viết/trang web đã lưu và thẻ phân loại do
              chính bạn chủ động lưu.
            </li>
          </ul>
          <p>
            Chúng tôi <strong>không</strong> truy cập danh bạ, tệp Google Drive,
            hộp thư Gmail, lịch hay bất kỳ dữ liệu nhạy cảm nào khác từ tài
            khoản Google hoặc GitHub của bạn.
          </p>
        </section>

        {/* 3. How We Use Data */}
        <section
          className="space-y-3 text-sm leading-relaxed text-foreground/90"
        >
          <h2 className="text-lg font-bold text-foreground">
            3. Mục đích sử dụng dữ liệu (How We Use Your Information)
          </h2>
          <p>
            Dữ liệu tài khoản và ghi chú của bạn chỉ được sử dụng cho mục đích
            duy nhất là cung cấp tính năng Sổ tay học tập &amp; tra cứu kỹ thuật
            cho chính bạn:
          </p>
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              Xác thực danh tính người dùng khi đăng nhập vào Sổ tay ghi chú
              ShareMe.
            </li>
            <li>
              Lưu trữ và đồng bộ hai chiều các ghi chú, đoạn trích dẫn và dấu
              trang kỹ thuật giữa máy tính và điện thoại của chính tài khoản đó.
            </li>
            <li>
              Tuyệt đối <strong>không</strong> sử dụng dữ liệu cá nhân hay ghi
              chú của bạn cho mục đích quảng cáo, tiếp thị, phân tích hành vi
              thương mại hoặc huấn luyện mô hình trí tuệ nhân tạo (AI/ML).
            </li>
          </ul>
        </section>

        {/* 4. Data Storage & Security */}
        <section
          className="space-y-3 text-sm leading-relaxed text-foreground/90"
        >
          <h2 className="text-lg font-bold text-foreground">
            4. Lưu trữ và Bảo mật dữ liệu (Data Storage &amp; Security)
          </h2>
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              Mọi kết nối truyền tải dữ liệu giữa trình duyệt của bạn và hệ
              thống cơ sở dữ liệu đám mây (Supabase PostgreSQL) đều được mã hóa
              qua giao thức an toàn <strong>HTTPS / TLS</strong>.
            </li>
            <li>
              Cơ sở dữ liệu áp dụng cơ chế kiểm soát truy cập cấp độ dòng{" "}
              <strong>Row Level Security (RLS)</strong> nghiêm ngặt: mỗi bản ghi
              được gắn chặt với định danh xác thực (<code>user_id</code>) của
              người tạo; không người dùng nào khác hoặc truy cập ẩn danh có thể
              đọc, chỉnh sửa hay xóa ghi chú của bạn.
            </li>
          </ul>
        </section>

        {/* 5. Data Sharing */}
        <section
          className="space-y-3 text-sm leading-relaxed text-foreground/90"
        >
          <h2 className="text-lg font-bold text-foreground">
            5. Chia sẻ dữ liệu với bên thứ ba (Data Sharing &amp; Disclosure)
          </h2>
          <p>
            <strong>ShareMe ({myData.brand_name})</strong> cam kết{" "}
            <strong>không bán, không cho thuê, không trao đổi</strong> và không
            chia sẻ thông tin người dùng Google / GitHub hay nội dung ghi chú cá
            nhân của bạn cho bất kỳ bên thứ ba nào, ngoại trừ hạ tầng lưu trữ cơ
            sở dữ liệu trực tiếp phục vụ việc đồng bộ (Supabase Inc.) hoặc khi
            có yêu cầu bắt buộc theo quy định pháp luật hiện hành.
          </p>
          <p>
            Việc sử dụng và truyền tải thông tin nhận được từ các API của Google
            trong ShareMe tuân thủ đầy đủ{" "}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline-offset-4 hover:underline"
            >
              Chính sách dữ liệu người dùng của Dịch vụ API Google (Google API
              Services User Data Policy)
            </a>
            , bao gồm cả các yêu cầu về Sử dụng Hạn chế (Limited Use
            requirements).
          </p>
        </section>

        {/* 6. Retention & Deletion */}
        <section
          className="space-y-3 text-sm leading-relaxed text-foreground/90"
        >
          <h2 className="text-lg font-bold text-foreground">
            6. Lưu giữ, Xuất dữ liệu và Quyền xóa dữ liệu (Data Retention &amp;
            Deletion)
          </h2>
          <p>
            Bạn nắm toàn quyền kiểm soát đối với dữ liệu ghi chú và tài khoản
            của mình:
          </p>
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              <strong>Tự xóa trực tiếp trên ứng dụng</strong>: Bạn có thể xóa
              bất kỳ ghi chú nào ngay trong ngăn <em>Sổ tay ghi chú</em>; thao
              tác xóa sẽ tự động đồng bộ lên máy chủ đám mây.
            </li>
            <li>
              <strong>Sao lưu độc lập</strong>: Bạn có thể tải toàn bộ ghi chú
              về máy tính bất cứ lúc nào dưới định dạng tệp chuẩn (
              <code>.json</code> hoặc <code>.md</code> Markdown).
            </li>
            <li>
              <strong>
                Thu hồi quyền truy cập OAuth &amp; Xóa hoàn toàn tài khoản
              </strong>
              : Bạn có thể gỡ quyền kết nối ứng dụng bất kỳ lúc nào tại trang{" "}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline-offset-4 hover:underline"
              >
                Quản lý quyền truy cập tài khoản Google
              </a>{" "}
              hoặc{" "}
              <a
                href="https://github.com/settings/applications"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline-offset-4 hover:underline"
              >
                GitHub Authorized OAuth Apps
              </a>
              , đồng thời gửi yêu cầu xóa vĩnh viễn toàn bộ tài khoản và dữ liệu
              đồng bộ qua email liên hệ bên dưới (xử lý trong vòng 48 giờ).
            </li>
          </ul>
        </section>

        {/* 7. Contact */}
        <section
          className="space-y-3 border-t border-border pt-6 text-sm
            leading-relaxed text-foreground/90"
        >
          <h2 className="text-lg font-bold text-foreground">
            7. Thông tin liên hệ (Contact Information)
          </h2>
          <p>
            Nếu bạn có bất kỳ câu hỏi nào về Chính sách quyền riêng tư này hoặc
            cần hỗ trợ xóa dữ liệu tài khoản, vui lòng liên hệ quản trị viên{" "}
            <strong>{myData.fullName}</strong>:
          </p>
          <ul className="list-disc space-y-1 pl-6">
            <li>
              Email:{" "}
              <a
                href={`mailto:${myData.email}`}
                className="font-medium text-primary hover:underline"
              >
                {myData.email}
              </a>
            </li>
            <li>
              GitHub:{" "}
              <a
                href={myData.repo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary hover:underline"
              >
                {myData.repo_url}
              </a>
            </li>
            <li>
              Điều khoản sử dụng:{" "}
              <Link
                href="/terms"
                className="font-medium text-primary hover:underline"
              >
                Xem Điều khoản dịch vụ (Terms of Service)
              </Link>
            </li>
          </ul>
        </section>
      </article>
    </main>
  );
}
