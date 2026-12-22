import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { myData } from "@/constants/my-data";
import { FULL_SITE_URL } from "@/lib/base-path";

export const metadata: Metadata = {
  title: "Điều Khoản Sử Dụng & Quy Định Nội Dung (Terms of Service) — ShareMe",
  description:
    "Điều khoản sử dụng nghiêm ngặt, quy định nội dung bị cấm, hạn mức lưu trữ và miễn trừ trách nhiệm pháp lý trên nền tảng ShareMe - Automation Notes.",
  alternates: {
    canonical: `${FULL_SITE_URL}/terms`,
  },
};

export default function TermsOfServicePage() {
  const effectiveDate = "2026-12-22";

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <article
        className="space-y-7 rounded-2xl border border-border bg-card p-6
          shadow-xs sm:p-10"
      >
        <header className="space-y-3 border-b border-border pb-6">
          <div
            className="inline-flex items-center rounded-full bg-primary/10 px-3
              py-1 text-xs font-semibold text-primary"
          >
            Terms of Service · Điều khoản Sử dụng &amp; Quy chế Pháp lý
          </div>
          <h1
            className="text-2xl font-bold tracking-tight text-foreground
              sm:text-3xl"
          >
            Điều Khoản Sử Dụng — ShareMe ({myData.brand_name})
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Ngày có hiệu lực: <strong>{effectiveDate}</strong> · Áp dụng bắt
            buộc đối với mọi cá nhân truy cập, tra cứu công cụ và sử dụng tính
            năng Sổ tay ghi chú tại{" "}
            <a
              href={FULL_SITE_URL}
              className="font-medium text-primary hover:underline"
            >
              {FULL_SITE_URL}
            </a>
            . Việc bạn tiếp tục sử dụng website hoặc đăng nhập đồng bộ đồng
            nghĩa với việc bạn cam kết chấp thuận toàn bộ các điều khoản dưới
            đây.
          </p>
        </header>

        {/* 1. Phạm vi & Bản chất dịch vụ */}
        <section
          className="space-y-2.5 text-sm leading-relaxed text-foreground/90"
        >
          <h2 className="text-lg font-bold text-foreground">
            1. Bản chất dịch vụ &amp; Mục đích sử dụng hợp pháp
          </h2>
          <p>
            <strong>ShareMe ({myData.brand_name})</strong> là nền tảng chia sẻ
            kiến thức kỹ thuật tự động hóa công nghiệp (PLC, Servo, Biến tần,
            Truyền thông công nghiệp) và bộ công cụ tính toán hỗ trợ kỹ sư.
          </p>
          <p>
            Tính năng <strong>Sổ tay ghi chú</strong> được thiết kế{" "}
            <strong>
              duy nhất cho mục đích học tập và lưu trữ ghi chú kỹ thuật cá nhân
            </strong>
            . Mọi bản ghi chỉ hiển thị riêng tư cho chính tài khoản khởi tạo,
            hoàn toàn không có chức năng xuất bản công khai, không tạo đường dẫn
            chia sẻ ra cộng đồng và không phải là dịch vụ lưu trữ tệp hay mạng
            xã hội.
          </p>
        </section>

        {/* 2. Nội dung & Hành vi bị nghiêm cấm tuyệt đối */}
        <section
          className="space-y-3 text-sm leading-relaxed text-foreground/90"
        >
          <h2 className="text-lg font-bold text-foreground">
            2. Các nội dung và hành vi bị NGHIÊM CẤM TUYỆT ĐỐI
          </h2>
          <p>
            Người dùng tuyệt đối không được lợi dụng tính năng ghi chú hoặc đồng
            bộ tài khoản để nhập, lưu trữ, trích dẫn hoặc xử lý bất kỳ thông
            tin, văn bản hay liên kết URL nào thuộc một trong các nhóm vi phạm
            sau:
          </p>
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              <strong>
                Vi phạm pháp luật Việt Nam &amp; Luật An ninh mạng
              </strong>
              : Nội dung tuyên truyền chống phá Nhà nước Cộng hòa Xã hội Chủ
              nghĩa Việt Nam; xuyên tạc lịch sử, kích động bạo lực, thù hận,
              chia rẽ dân tộc, tôn giáo hoặc xâm phạm an ninh quốc gia, trật tự
              an toàn xã hội.
            </li>
            <li>
              <strong>Tệ nạn, giao dịch bất hợp pháp &amp; lừa đảo</strong>: Nội
              dung, đường dẫn liên quan đến cờ bạc, cá độ, tín dụng đen, rửa
              tiền, ma túy, vũ khí, chất nổ, văn hóa phẩm đồi trụy, mại dâm, lừa
              đảo chiếm đoạt tài sản (phishing/scam).
            </li>
            <li>
              <strong>
                An toàn thông tin, dữ liệu mật &amp; quyền riêng tư
              </strong>
              : Mã độc, virus, công cụ tấn công mạng, danh sách tài khoản/mật
              khẩu đánh cắp, khóa bí mật hệ thống trái phép, bí mật nhà nước, bí
              mật kinh doanh/tài liệu nội bộ bất hợp pháp hoặc dữ liệu cá nhân
              của bên thứ ba khi chưa được phép.
            </li>
            <li>
              <strong>
                Xâm phạm quyền sở hữu trí tuệ &amp; danh dự cá nhân
              </strong>
              : Nội dung bôi nhọ, vu khống, xúc phạm danh dự, nhân phẩm của bất
              kỳ cá nhân, tổ chức nào hoặc sao chép trái phép tài liệu có bản
              quyền bị cấm lưu hành.
            </li>
            <li>
              <strong>Phá hoại kỹ thuật &amp; Spam dữ liệu</strong>: Sử dụng
              công cụ tự động (bot, script, crawler), gửi yêu cầu lặp lại tần
              suất cao, nhồi chuỗi dữ liệu rác, mã hóa tệp nhị phân
              (Base64/Blob) vào ô văn bản nhằm cố ý chiếm dụng dung lượng cơ sở
              dữ liệu hoặc cản trở hoạt động bình thường của hệ thống.
            </li>
          </ul>
        </section>

        {/* 3. Trách nhiệm pháp lý độc lập của người dùng & Miễn trừ trách nhiệm */}
        <section
          className="space-y-3 text-sm leading-relaxed text-foreground/90"
        >
          <h2 className="text-lg font-bold text-foreground">
            3. Trách nhiệm pháp lý cá nhân &amp; Miễn trừ trách nhiệm của Quản
            trị viên
          </h2>
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              <strong>Trách nhiệm cá nhân tuyệt đối</strong>: Người dùng tự chịu{" "}
              <strong>
                100% trách nhiệm dân sự, hành chính và hình sự trước pháp luật
              </strong>{" "}
              đối với toàn bộ nội dung ghi chú, đoạn trích và liên kết URL do
              tài khoản của mình khởi tạo hoặc đồng bộ lên cơ sở dữ liệu.
            </li>
            <li>
              <strong>Miễn trừ trách nhiệm trung gian kỹ thuật</strong>: Ban
              quản trị ShareMe ({myData.brand_name}) chỉ cung cấp hạ tầng phần
              mềm ghi chú cá nhân tự động, không biên tập trước dữ liệu riêng tư
              của người dùng và được{" "}
              <strong>
                miễn trừ hoàn toàn mọi trách nhiệm pháp lý liên đới
              </strong>{" "}
              phát sinh từ hành vi người dùng cố ý lưu trữ nội dung trái phép.
            </li>
            <li>
              <strong>Nghĩa vụ bồi hoàn</strong>: Trong trường hợp hành vi vi
              phạm Điều khoản này của người dùng gây ra bất kỳ khiếu nại, thiệt
              hại hoặc chi phí pháp lý nào cho nền tảng hoặc bên thứ ba, người
              dùng vi phạm có nghĩa vụ bồi thường toàn bộ và giữ cho Quản trị
              viên không bị ảnh hưởng.
            </li>
          </ul>
        </section>

        {/* 4. Hạn mức kỹ thuật & Quyền khóa tài khoản / xóa dữ liệu tức thì */}
        <section
          className="space-y-3 text-sm leading-relaxed text-foreground/90"
        >
          <h2 className="text-lg font-bold text-foreground">
            4. Hạn mức lưu trữ chống lạm dụng &amp; Quyền xử lý vi phạm
          </h2>
          <p>
            Để bảo vệ tài nguyên chung cho cộng đồng kỹ sư, cơ sở dữ liệu áp
            dụng giới hạn kỹ thuật cứng ở tầng máy chủ đối với mỗi tài khoản:
          </p>
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              Tối đa <strong>300 ghi chú đồng bộ</strong> đang hoạt động trên
              mỗi tài khoản; độ dài tối đa mỗi ghi chú không quá{" "}
              <strong>8.000 ký tự</strong>, đoạn trích không quá{" "}
              <strong>3.000 ký tự</strong>, đường dẫn URL không quá{" "}
              <strong>2.048 ký tự</strong> và giới hạn tốc độ ghi chống bot tự
              động.
            </li>
            <li>
              <strong>Quyền khóa &amp; xóa dữ liệu không cần báo trước</strong>:
              Quản trị viên bảo lưu toàn quyền{" "}
              <strong>
                tạm ngừng, khóa vĩnh viễn tài khoản và xóa sạch toàn bộ dữ liệu
                đồng bộ ngay lập tức mà không cần thông báo trước
              </strong>{" "}
              nếu hệ thống phát hiện dấu hiệu spam, cố tình làm đầy cơ sở dữ
              liệu, tấn công API hoặc vi phạm bất kỳ quy định nào tại Mục 2.
            </li>
            <li>
              <strong>Phối hợp cơ quan chức năng</strong>: Khi nhận được yêu cầu
              hợp pháp bằng văn bản từ cơ quan nhà nước có thẩm quyền theo quy
              định của pháp luật Việt Nam, Quản trị viên có quyền khóa dữ liệu
              liên quan và cung cấp thông tin định danh kỹ thuật của tài khoản
              vi phạm để phục vụ điều tra, xử lý theo pháp luật.
            </li>
          </ul>
        </section>

        {/* 5. Miễn trừ an toàn kỹ thuật điện */}
        <section
          className="space-y-2.5 text-sm leading-relaxed text-foreground/90"
        >
          <h2 className="text-lg font-bold text-foreground">
            5. Miễn trừ trách nhiệm vận hành kỹ thuật điện – công nghiệp
          </h2>
          <p>
            Toàn bộ bài viết, thông số thanh ghi, sơ đồ đấu dây và kết quả tính
            toán mô phỏng trên website được cung cấp theo nguyên trạng
            (&ldquo;as-is&rdquo;) để tham khảo kỹ thuật. Khi lắp đặt, nạp chương
            trình và vận hành tủ điện / máy móc thực tế, kỹ sư bắt buộc phải đối
            chiếu với tài liệu chính thức đi kèm thiết bị của nhà sản xuất và
            tuân thủ nghiêm ngặt quy chuẩn an toàn điện công nghiệp; Ban quản
            trị không chịu trách nhiệm đối với mọi hư hỏng phần cứng, dừng máy
            hay tai nạn phát sinh do áp dụng sai thông số thực tế.
          </p>
        </section>

        {/* 6. Bảo vệ dữ liệu & Liên hệ */}
        <section
          className="space-y-2 border-t border-border pt-5 text-sm
            text-muted-foreground"
        >
          <p>
            Quy định về bảo mật thông tin đăng nhập được trình bày tại{" "}
            <Link
              href="/privacy"
              className="font-medium text-primary hover:underline"
            >
              Chính sách Quyền riêng tư (Privacy Policy)
            </Link>
            . Mọi báo cáo lạm dụng hoặc liên hệ pháp lý vui lòng gửi về:{" "}
            <a
              href={`mailto:${myData.email}`}
              className="font-medium text-primary hover:underline"
            >
              {myData.email}
            </a>
            .
          </p>
        </section>
      </article>
    </main>
  );
}
