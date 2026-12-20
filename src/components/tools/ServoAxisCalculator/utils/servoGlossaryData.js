/**
 * Dữ liệu Cẩm nang Cấu hình 5 Bước Thực Tế (kèm ảnh chụp giao diện PLC Editor 2)
 * và Từ điển Giải nghĩa Thuật ngữ Chuyên ngành Servo & Motion Control.
 */

export const CONFIG_STEPS_GUIDE = [
  {
    step: 1,
    tabName: "Unit conversion (Chuyển đổi đơn vị)",
    title:
      "Khai báo Độ phân giải Encoder & Bước tiến Bàn máy (Unit Conversion)",
    image: "/shareme/images/servo-axis/01-unit-conversion.jpg",
    summary:
      "Thiết lập cây cầu quy đổi giữa 'Ngôn ngữ của kỹ sư cơ khí' (mm, độ) và 'Ngôn ngữ của bộ điều khiển Servo' (Xung Encoder).",
    checkpoints: [
      {
        param: "PPR of motor/encoder [DINT]",
        meaning: String.raw`Số xung trên 1 vòng quay động cơ. Với Servo WECON VD3E / VD2 chuẩn 17-bit, nhập đúng $131{,}072$ ($= 2^{17}$). Với bản 23-bit, nhập $8{,}388{,}608$ ($= 2^{23}$).`,
      },
      {
        param: "Workbench movement per circle [REAL]",
        meaning:
          "Quãng đường bàn máy dịch chuyển được khi TRỤC TẢI (trục vít me hoặc puly kéo đai) quay tròn đúng 1 vòng. Ví dụ vít me bước 10mm thì nhập 10.00.",
      },
      {
        param: "Reverse",
        meaning:
          "Đảo chiều quy ước thuận/nghịch bằng phần mềm mà không cần đảo dây hay sửa dấu tọa độ trong code.",
      },
    ],
  },
  {
    step: 2,
    tabName: "Unit conversion — Gearbox & Mode",
    title: "Cấu hình Tỷ số truyền Hộp số / Puly trung gian (Use a Gearbox)",
    image: "/shareme/images/servo-axis/02-linear-rotation-model.jpg",
    summary:
      "Áp dụng khi giữa trục Động cơ (M) và trục Vít me / Bàn xoay (W) có lắp hộp giảm tốc hành tinh hoặc cặp bánh răng / dây đai truyền lực.",
    checkpoints: [
      {
        param: "Gear ratio numerator [DINT] (Tử số)",
        meaning:
          "Số vòng quay của ĐỘNG CƠ (M) hoặc Số răng của bánh răng bị dẫn phía TẢI (4). Mẹo nhớ: 'Hộp số giảm tốc 5:1 → Tử số = 5, Mẫu số = 1'.",
      },
      {
        param: "Gear ratio denominator [DINT] (Mẫu số)",
        meaning:
          "Số vòng quay của TRỤC TẢI (W) hoặc Số răng của bánh răng chủ động gắn đầu trục MOTOR (5).",
      },
      {
        param: "Linear mode vs Rotation mode",
        meaning:
          "Mô hình trên minh họa bàn trượt tịnh tiến (mm); mô hình dưới minh họa mâm xoay chia độ (°).",
      },
    ],
  },
  {
    step: 3,
    tabName: "Mode/Parameter (Chế độ Tuyến tính & Đường cong)",
    title: "Chọn Đường cong Gia tốc (T / S / Quintic), Giới hạn mềm & Mô-men",
    image: "/shareme/images/servo-axis/03-mode-parameter-linear.jpg",
    summary:
      "Quyết định độ êm ái khi khởi động/dừng máy và thiết lập các hàng rào bảo vệ phần mềm tránh gãy hỏng cơ khí.",
    checkpoints: [
      {
        param: "Velocity curve (T-shaped / S-shaped / Quintic)",
        meaning:
          "T-shaped: Tăng tốc thẳng hình thang (nhanh nhưng giật ở góc chuyển tốc). S-shaped: Bo tròn chữ S êm ái, chống rung khung máy. Quintic: Đa thức bậc 5 siêu mượt (liên tục cả gia tốc và độ giật Jerk).",
      },
      {
        param: "Software limit & Following error",
        meaning:
          "Giới hạn hành trình mềm Dương/Âm chặn lệnh chạy lố cữ; Following error báo lỗi ngay khi trục bị kẹt cơ khí không bám kịp lệnh vị trí.",
      },
      {
        param: "Torque setting (3000 = 300.0%)",
        meaning:
          "Đơn vị là 0.1% mô-men định mức. Giá trị 3000 nghĩa là cho phép quá tải tức thời tối đa 300.0% khi tăng tốc gắt. Có thể hạ xuống (VD: 1200 = 120%) để bảo vệ chống kẹt phôi.",
      },
    ],
  },
  {
    step: 4,
    tabName: "Mode/Parameter (Chế độ Bàn xoay — Rotation Mode)",
    title:
      "Thiết lập Chu kỳ Vòng xoay cho Bàn xoay phân độ (Cycle of Rotation)",
    image: "/shareme/images/servo-axis/04-mode-parameter-rotation.jpg",
    summary:
      "Dành riêng cho mâm xoay liên tục một chiều, trục C hoặc dao cắt quay để tọa độ tự động cuộn vòng về 0 sau mỗi chu kỳ mà không bị tràn số.",
    checkpoints: [
      {
        param: "Mode setting = Rotation mode",
        meaning:
          "Khi chuyển từ Linear mode sang Rotation mode, ô 'Cycle of rotation' sẽ được mở khóa cho phép nhập giá trị.",
      },
      {
        param: "Cycle of rotation [Unit]",
        meaning:
          "Nhập 360.00 nếu đơn vị là Độ (°): Khi mâm xoay chạy tới 360.00°, tọa độ tự động reset cuộn tròn về 0.00° (Modulo Axis).",
      },
    ],
  },
  {
    step: 5,
    tabName: "Home mode (Chế độ Về gốc tọa độ)",
    title: "Cấu hình Phương pháp Về gốc Homing (Mode 1 ~ 35) & Hai cấp tốc độ",
    image: "/shareme/images/servo-axis/05-home-mode.jpg",
    summary:
      "Xác lập điểm 0 chuẩn xác cho máy mỗi khi bật nguồn (đối với Encoder tương đối Incremental).",
    checkpoints: [
      {
        param: "Homing mode (1 ~ 35)",
        meaning:
          "Chọn 1 trong 30 phương pháp chuẩn CiA 402 (dò cảm biến gốc HW, công tắc giới hạn POT/NOT kết hợp xung Z hoặc lấy gốc tại chỗ Mode 35).",
      },
      {
        param: "Switch search speed & Zero search speed",
        meaning:
          "Switch search speed (H): Tốc độ chạy nhanh đi tìm công tắc giảm tốc. Zero search speed (L): Tốc độ bò thật chậm để bắt chính xác sườn cảm biến / xung Z mà không bị trượt quán tính.",
      },
    ],
  },
];

export const SERVO_GLOSSARY = [
  {
    category: "Encoder & Xung lệnh",
    term: "PPR / Counts Per Rev (Độ phân giải Encoder)",
    enTerm: "PPR of motor/encoder",
    analogy:
      "Giống như chia một chiếc bánh pizza tròn 360° thành hàng trăm ngàn lát cực mỏng.",
    explanation: String.raw`Số lượng xung phản hồi mà đĩa mã hóa (Encoder) gắn sau đuôi động cơ Servo đếm được khi trục motor quay tròn đúng 1 vòng. Encoder 17-bit chia 1 vòng thành $2^{17} = 131{,}072\text{ pulse}$; Encoder 23-bit chia thành $2^{23} = 8{,}388{,}608\text{ pulse}$. Số này càng lớn, động cơ dừng càng mịn và cứng vững.`,
    mistake:
      "Nhầm lẫn giữa 17-bit (gõ số 17) thay vì gõ 131072, hoặc gõ 10000 cho trục EtherCAT 17-bit khiến máy chạy sai lệch quãng đường 13.1 lần!",
  },
  {
    category: "Encoder & Xung lệnh",
    term: "Tỷ số Bánh răng điện tử (CMX / CDV — 6091h)",
    enTerm: "Electronic Gear Ratio (EGR)",
    analogy:
      "Bộ hộp số 'ảo' bằng phần mềm giúp nhân số xung của PLC lên cho khớp với Encoder độ phân giải cao.",
    explanation: String.raw`Cổng phát xung PTO của PLC thường bị giới hạn ở $200\text{ kHz}$. Nếu bắt PLC gõ trực tiếp đủ $8{,}388{,}608\text{ pulse}$ mới quay được 1 vòng motor 23-bit thì mất tới $42\text{ s}$ mới quay xong 1 vòng! Cài Electronic Gear $\frac{\text{CMX}}{\text{CDV}} = \frac{8{,}388{,}608}{10{,}000}$ giúp mỗi 1 xung PLC phát ra, Servo Drive tự nhân lên $838.86$ xung nội bộ — PLC chỉ cần phát $10{,}000\text{ pulse}$ là motor quay trọn 1 vòng ở tốc độ $3000\text{ RPM}$.`,
    mistake: String.raw`Cài tỷ số vượt ngoài khoảng $\frac{1}{1000} \le \frac{\text{CMX}}{\text{CDV}} \le 1000$ gây báo lỗi Er.35 trên Servo WECON VD3E.`,
  },
  {
    category: "Encoder & Xung lệnh",
    term: "Encoder Tương đối vs Tuyệt đối",
    enTerm: "Incremental Mode vs Absolute Mode",
    analogy:
      "Incremental giống thước dây đo từ chỗ đang đứng; Absolute giống định vị GPS luôn nhớ tọa độ dù tắt máy.",
    explanation:
      "Ở chế độ Incremental (không lắp pin nuôi Encoder), mỗi lần mất điện bật lại Servo sẽ coi vị trí đứng hiện tại là 0 → Bắt buộc phải chạy Homing về gốc. Ở chế độ Absolute multi-turn (có pin 3.6V trên cáp Encoder), Servo vẫn nhớ chính xác số vòng quay và góc trục ngay cả khi cúp điện.",
    mistake:
      "Chọn Absolute mode nhưng không lắp hộp pin 3.6V trên cáp Encoder dẫn đến báo lỗi mất nguồn pin (Er.40 / cảnh báo pin yếu A-92 trên WECON VD3E — xóa bằng P10-06 = 3 hoặc che lỗi pin bằng P00-30 = 1).",
  },
  {
    category: "Cơ khí & Tỷ số truyền",
    term: "Bước tiến bàn máy mỗi vòng quay",
    enTerm: "Workbench movement per circle",
    analogy:
      "Quãng đường chiếc xe tiến lên được khi bánh xe (hoặc trục vít me) lăn tròn đúng 1 vòng.",
    explanation: String.raw`Là lượng dịch chuyển thực tế của tải (tính theo $\text{mm}$ hoặc $^\circ$) khi TRỤC ĐẦU RA CỦA HỘP SỐ (trục vít me, puly kéo đai, bánh răng thanh răng) quay đủ 1 vòng: Vít me $L = P_b$; Đai răng $L = Z \times p$; Thanh răng $L = \pi \cdot m \cdot Z$; Bàn xoay $L = 360^\circ$.`,
    mistake:
      "Đã khai báo hộp số 5:1 ở mục Gearbox bên dưới nhưng lại chia 5 thêm một lần nữa vào ô Workbench movement per circle (bị tính trùng tỷ số truyền 2 lần!).",
  },
  {
    category: "Cơ khí & Tỷ số truyền",
    term: "Tử số & Mẫu số Hộp số (Numerator / Denominator)",
    enTerm: "Gear ratio numerator / denominator",
    analogy:
      "Motor phải quay MẤY VÒNG (Tử số) để kéo Trục Tải quay được MẤY VÒNG (Mẫu số).",
    explanation: String.raw`Khi truyền động qua cặp bánh răng hoặc puly dây đai trung gian: Bánh nhỏ gắn Motor có $Z_1 = 20$ răng kéo bánh lớn gắn Vít me có $Z_2 = 60$ răng — Motor phải quay $\frac{60}{20} = 3$ vòng thì Vít me mới quay 1 vòng. Vậy Tử số (Numerator) $= Z_{\text{load}} = 60$ (hoặc $3$), Mẫu số (Denominator) $= Z_{\text{motor}} = 20$ (hoặc $1$).`,
    mistake:
      "Điền ngược Tử số = Răng motor (20) và Mẫu số = Răng tải (60) làm máy phóng vọt đi xa gấp 9 lần tính toán!",
  },
  {
    category: "Động học & Đường cong",
    term: "Đường cong T-Curve, S-Curve & Quintic Curve",
    enTerm: "Velocity Curve & Jerk (Độ giật)",
    analogy:
      "T-Curve giống tài xế đạp lút ga rồi phanh gấp; S-Curve và Quintic giống tàu cao tốc nhả ga êm mượt ở đầu và cuối.",
    explanation:
      "• T-shaped: Gia tốc nhảy bậc thẳng đứng → Thời gian ngắn nhất nhưng gây va đập cơ khí tại 4 góc chuyển tốc.\n• S-shaped: Giới hạn Độ giật (Jerk = đạo hàm gia tốc), bo tròn 4 góc chữ S giúp máy chạy êm, không sóng sánh chất lỏng.\n• Quintic curve: Đa thức bậc 5 giữ liên tục trơn cả vận tốc, gia tốc lẫn độ giật bằng 0 tại hai đầu hành trình.",
    mistake: String.raw`Dùng T-shaped với thời gian tăng tốc quá ngắn ($t_{\text{acc}} \le 30\text{ ms}$) cho cơ cấu tay gắp dài có quán tính lớn gây rung lắc dữ dội và mòn khớp nối.`,
  },
  {
    category: "Bảo vệ & Giới hạn",
    term: "Sai số bám vị trí (Following Error / Position Lag)",
    enTerm: "Following error threshold (6065h)",
    analogy:
      "Khoảng cách dây xích tối đa cho phép giữa người dắt (Lệnh PLC) và chú chó chạy theo sau (Vị trí thực tế động cơ).",
    explanation:
      "Trong mỗi mili-giây động cơ đang quay, luôn có một độ trễ nhỏ giữa Vị trí lệnh PLC yêu cầu và Vị trí phản hồi Encoder thực tế. Nếu bàn máy va phải vật cản cứng bị kẹt lại, sai số này vọt lên vượt ngưỡng Following Error (6065h) → Drive lập tức ngắt lực báo lỗi Er.36 (trên WECON VD3E) để cứu động cơ và khung cơ khí.",
    mistake:
      "Đặt ngưỡng quá nhỏ (sát 0) khiến vừa bấm chạy nhanh máy đã báo lỗi ảo, hoặc tắt luôn giám sát (đặt quá lớn) khiến kẹt trục cháy cơ khí mà máy vẫn gồng.",
  },
  {
    category: "Bảo vệ & Giới hạn",
    term: "Giới hạn Mô-men xoắn 0.1% (3000 = 300.0%)",
    enTerm: "Max positive / negative torque (P01-15/16 • 60E0h/60E1h)",
    analogy:
      "Van xả áp lực tối đa cho phép cơ bắp động cơ gồng lên khi tăng tốc hoặc gặp vật cản.",
    explanation:
      "Servo AC hiện đại có khả năng sinh mô-men đỉnh gấp 3 lần định mức (300% = 3000 đơn vị 0.1%) trong vài trăm mili-giây để bứt tốc cực nhanh. Trong các ứng dụng ép nắp hoặc chống gãy kim gắp, kỹ sư thường giới hạn giá trị này xuống 800~1500 (80%~150%).",
    mistake:
      "Tưởng đơn vị là % nên gõ số 100 vào ô 0.1% → Giới hạn mô-men chỉ còn 10.0%, động cơ yếu xìu không kéo nổi bàn trượt và báo lỗi quá tải!",
  },
  {
    category: "Bảo vệ & Giới hạn",
    term: "Giới hạn mềm vs Giới hạn cứng (POT / NOT)",
    enTerm: "Software Limit vs Hardware Limit",
    analogy:
      "Giới hạn mềm là vạch kẻ cảnh báo trên bản đồ GPS; Giới hạn cứng là cảm biến phanh khẩn cấp trước bờ vực.",
    explanation:
      "• Software limit: Chỉ có tác dụng SAU KHI trục đã về Home (đã biết gốc 0). PLC tự từ chối lệnh chạy vượt ra ngoài [Negative limit, Positive limit].\n• Hardware limit (POT/NOT): Hai cảm biến tiệm cận gắn ở hai đầu mút ray trượt. Nên đấu tiếp điểm Thường Đóng (NC / Negative logic) để nếu đứt dây cảm biến, trục lập tức dừng an toàn.",
    mistake:
      "Chỉ bật Software limit mà bỏ qua hai cảm biến POT/NOT vật lý → Khi chưa Homed hoặc gõ nhầm chiều Homing, bàn máy đâm thẳng vào gối đỡ bi đầu trục!",
  },
];
