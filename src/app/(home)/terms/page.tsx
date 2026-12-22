import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { myData } from "@/constants/my-data";
import { FULL_SITE_URL } from "@/lib/base-path";

export const metadata: Metadata = {
  title: "Điều Khoản Sử Dụng (Terms of Service) — ShareMe",
  description:
    "Điều khoản sử dụng tài liệu kỹ thuật, công cụ tính toán tự động hóa và tính năng Sổ tay ghi chú trên ShareMe - Automation Notes.",
  alternates: {
    canonical: `${FULL_SITE_URL}/terms`,
  },
};

export default function TermsOfServicePage() {
  const effectiveDate = "2026-12-22";

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <article className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-10">
        <header className="space-y-3 border-b border-border pb-6">
          <div className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Terms of Service · Điều khoản Sử dụng
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Điều Khoản Sử Dụng — ShareMe ({myData.brand_name})
          </h1>
          <p className="text-sm text-muted-foreground">
            Ngày cập nhật: <strong>{effectiveDate}</strong> · Website:{" "}
            <a
              href={FULL_SITE_URL}
              className="font-medium text-primary hover:underline"
            >
              {FULL_SITE_URL}
            </a>
          </p>
        </header>

        <section className="space-y-2.5 text-sm leading-relaxed text-foreground/90">
          <h2 className="text-lg font-bold text-foreground">
            1. Mục đích nền tảng
          </h2>
          <p>
            <strong>ShareMe ({myData.brand_name})</strong> cung cấp miễn phí tài
            liệu tham khảo kỹ thuật (PLC, Servo, Biến tần), các công cụ tính
            toán mô phỏng kỹ thuật và tiện ích Sổ tay ghi chú phục vụ học tập,
            nghiên cứu và tra cứu tự động hóa công nghiệp.
          </p>
        </section>

        <section className="space-y-2.5 text-sm leading-relaxed text-foreground/90">
          <h2 className="text-lg font-bold text-foreground">
            2. Lưu ý an toàn kỹ thuật điện &amp; tự động hóa
          </h2>
          <p>
            Mọi sơ đồ đấu nối, thông số thanh ghi và kết quả từ công cụ tính
            toán trên website mang tính chất hỗ trợ kỹ thuật. Khi triển khai
            trên tủ điện và máy móc thực tế, kỹ sư vận hành có trách nhiệm đối
            chiếu lại với tài liệu hướng dẫn chính thức đi kèm phiên bản phần
            cứng của nhà sản xuất và tuân thủ đầy đủ quy chuẩn an toàn điện công
            nghiệp.
          </p>
        </section>

        <section className="space-y-2.5 text-sm leading-relaxed text-foreground/90">
          <h2 className="text-lg font-bold text-foreground">
            3. Tài khoản đồng bộ Sổ tay ghi chú
          </h2>
          <p>
            Tính năng đăng nhập đồng bộ là hoàn toàn tự nguyện. Người dùng chịu
            trách nhiệm về nội dung ghi chú cá nhân do mình lưu trữ, không sử
            dụng dịch vụ để lưu trữ nội dung vi phạm pháp luật hoặc gây quá tải
            trái phép lên hệ thống. Cách chúng tôi bảo vệ dữ liệu của bạn được
            quy định chi tiết tại{" "}
            <Link
              href="/privacy"
              className="font-medium text-primary hover:underline"
            >
              Chính sách Quyền riêng tư (Privacy Policy)
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2 border-t border-border pt-5 text-sm text-muted-foreground">
          <p>
            Liên hệ quản trị viên:{" "}
            <a
              href={`mailto:${myData.email}`}
              className="font-medium text-primary hover:underline"
            >
              {myData.email}
            </a>
          </p>
        </section>
      </article>
    </main>
  );
}
