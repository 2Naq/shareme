export interface ToolItemMeta {
  slug: string;
  path: string;
  label: string;
  shortDesc: string;
  keywords: string[];
  group: "calculation" | "data" | "qr" | "intro";
  showInSidebar: boolean;
  badge?: string;
  iconName:
    | "Cog"
    | "Crosshair"
    | "Gauge"
    | "SlidersHorizontal"
    | "Zap"
    | "Activity"
    | "CircuitBoard"
    | "Scissors"
    | "ArrowLeftRight"
    | "Cpu"
    | "AlertTriangle"
    | "Hash"
    | "Binary"
    | "QrCode"
    | "Scan"
    | "MonitorPlay";
}

export const TOOL_GROUPS = [
  { id: "calculation", label: "Tính toán & Mô phỏng Kỹ thuật" },
  { id: "data", label: "Tra cứu & Chuyển đổi Dữ liệu PLC" },
  { id: "qr", label: "Mã QR Tủ Điện & Bảo Trì" },
  { id: "intro", label: "Tài liệu Giới thiệu" },
] as const;

export const TOOLS_REGISTRY: ToolItemMeta[] = [
  {
    slug: "servo-axis-calculator",
    path: "/tools/servo-axis-calculator",
    label: "Tính Toán & Cấu Hình Trục Servo",
    shortDesc:
      "Tính tỷ số bánh răng điện tử (6091h / CMX-CDV), bước vít me, dây đai, thanh răng, tần số xung PTO/EtherCAT và mô-men tải.",
    keywords: [
      "servo",
      "electronic gear",
      "6091h",
      "vit me",
      "ball screw",
      "ethercat",
      "pto",
      "pulse",
      "vd3e",
      "lx6v",
    ],
    group: "calculation",
    showInSidebar: true,
    badge: "Hot",
    iconName: "Cog",
  },
  {
    slug: "vd3e-homing-simulator",
    path: "/tools/vd3e-homing-simulator",
    label: "Mô Phỏng Homing Servo VD3E",
    shortDesc:
      "Mô phỏng trực quan chuyển động về gốc (CiA 402 Mode 1 ~ 35, 6098h) của Servo WECON VD3E với P-OT, N-OT, HOMEORG và xung Z.",
    keywords: [
      "homing",
      "ve home",
      "cia 402",
      "6098h",
      "vd3e",
      "p-ot",
      "n-ot",
      "homeorg",
      "z-pulse",
      "servo",
    ],
    group: "calculation",
    showInSidebar: true,
    badge: "CiA 402",
    iconName: "Crosshair",
  },
  {
    slug: "pid-simulator",
    path: "/tools/pid-simulator",
    label: "Mô Phỏng & Auto-Tune Bộ Điều Khiển PID",
    shortDesc:
      "Mô phỏng đáp ứng thời gian thực Kp, Ki, Kd cho lò nhiệt / áp suất / lưu lượng kèm Auto-Tuning và phân tích độ vọt lố.",
    keywords: [
      "pid",
      "kp ki kd",
      "auto tune",
      "overshoot",
      "ziegler nichols",
      "nhiet do",
      "plc",
    ],
    group: "calculation",
    showInSidebar: true,
    iconName: "Gauge",
  },
  {
    slug: "analog-scaling",
    path: "/tools/analog-scaling",
    label: "Chuyển Đổi Tín Hiệu Analog (4–20mA / 0–10V)",
    shortDesc:
      "Quy đổi tuyến tính hai chiều giữa dòng/áp cảm biến (4-20mA, 0-10V), giá trị Raw ADC PLC và đại lượng vật lý.",
    keywords: [
      "analog",
      "4-20ma",
      "0-10v",
      "scaling",
      "adc",
      "cam bien ap suat",
      "nhiet do",
    ],
    group: "calculation",
    showInSidebar: true,
    iconName: "SlidersHorizontal",
  },
  {
    slug: "electrical-calculator",
    path: "/tools/electrical-calculator",
    label: "Tính Toán Công Suất, Dòng Động Cơ & Chọn CB",
    shortDesc:
      "Tính dòng định mức động cơ 1 pha / 3 pha, chọn tiết diện cáp, Aptomat (MCB/MCCB), Contactor và Rơ-le nhiệt.",
    keywords: [
      "dong co 3 pha",
      "chon cb",
      "contactor",
      "role nhiet",
      "cong suat dien",
      "tiet dien day",
    ],
    group: "calculation",
    showInSidebar: true,
    iconName: "Zap",
  },
  {
    slug: "voltage-drop",
    path: "/tools/voltage-drop",
    label: "Tính Độ Sụt Áp Đường Dây Hạ Thế",
    shortDesc:
      "Kiểm tra sụt áp % trên cáp đồng/nhôm DC, 1 pha, 3 pha theo chiều dài tuyến cáp chuẩn IEC.",
    keywords: ["sut ap", "voltage drop", "cap dien", "iec", "chieu dai day"],
    group: "calculation",
    showInSidebar: true,
    iconName: "Activity",
  },
  {
    slug: "resistor-calculator",
    path: "/tools/resistor-calculator",
    label: "Tính Vạch Màu Điện Trở & Trở Xả Biến Tần",
    shortDesc:
      "Giải mã điện trở 4/5/6 vòng màu, SMD và tính toán thông số Ohm / Watt điện trở xả hãm tái sinh biến tần.",
    keywords: [
      "dien tro",
      "vach mau",
      "dien tro xa",
      "braking resistor",
      "bien tan",
      "smd",
    ],
    group: "calculation",
    showInSidebar: true,
    iconName: "CircuitBoard",
  },
  {
    slug: "wecon-modbus-map",
    path: "/tools/wecon-modbus-map",
    label: "Ánh Xạ Địa Chỉ Modbus PLC WECON",
    shortDesc:
      "Tra cứu tức thì địa chỉ Modbus Hex / Dec (0x, 1x, 3x, 4x) cho vùng nhớ X, Y, M, S, T, C, D trên WECON LX3V / LX5V / LX6V.",
    keywords: [
      "wecon",
      "modbus",
      "dia chi thanh ghi",
      "lx5v",
      "lx6v",
      "holding register",
      "coil",
    ],
    group: "data",
    showInSidebar: true,
    iconName: "ArrowLeftRight",
  },
  {
    slug: "bit-word-devices-fx",
    path: "/tools/bit-word-devices-fx",
    label: "Tra Cứu Cờ & Thanh Ghi Đặc Biệt Mitsubishi FX",
    shortDesc:
      "Cơ sở dữ liệu tra cứu nhanh hàng trăm Special Relays (M8000~) và Special Registers (D8000~) họ PLC Mitsubishi FX1N/FX2N/FX3U.",
    keywords: [
      "mitsubishi fx",
      "fx3u",
      "m8000",
      "d8000",
      "special relay",
      "special register",
    ],
    group: "data",
    showInSidebar: true,
    iconName: "Cpu",
  },
  {
    slug: "inverter-faults",
    path: "/tools/inverter-faults",
    label: "Tra Cứu Mã Lỗi Biến Tần, Servo & Modbus",
    shortDesc:
      "Chẩn đoán nguyên nhân & cách khắc phục mã lỗi 13 hãng Biến tần (kèm thanh ghi RS-485) và 6 hãng AC Servo (WECON, Mitsubishi, Yaskawa, Delta, Panasonic, Omron).",
    keywords: [
      "ma loi bien tan",
      "ma loi servo",
      "servo alarm",
      "inverter fault",
      "modbus bien tan",
      "mitsubishi mr-j4",
      "yaskawa sigma-7",
      "delta asda-b2",
      "panasonic minas a6",
      "omron g5",
      "wecon vd3e",
      "abb",
      "ls",
    ],
    group: "data",
    showInSidebar: true,
    badge: "VFD + Servo",
    iconName: "AlertTriangle",
  },
  {
    slug: "rs485-hex",
    path: "/tools/rs485-hex",
    label: "Tạo Mã Cấu Hình Truyền Thông RS485 (D8120)",
    shortDesc:
      "Tính giá trị HEX nạp thanh ghi D8120 / D8400 / D8420 cấu hình Baudrate, Data bits, Parity, Stop bits trên Mitsubishi FX.",
    keywords: [
      "d8120",
      "d8400",
      "rs485",
      "fx3u",
      "485-bd",
      "baudrate",
      "modbus rtu",
    ],
    group: "data",
    showInSidebar: true,
    iconName: "Hash",
  },
  {
    slug: "data-conversion",
    path: "/tools/data-conversion",
    label: "Chuyển Đổi HEX / IEEE-754 Float / CRC16 Modbus",
    shortDesc:
      "Bộ công cụ 6-trong-1: Đổi hệ cơ số, ghép 2 Word 16-bit sang IEEE-754 Float (Byte/Word Swap), tính CRC-16 Modbus và đóng gói khung RTU.",
    keywords: [
      "crc16",
      "ieee 754",
      "float 32 bit",
      "word swap",
      "byte swap",
      "hex dec bin",
      "ascii",
      "modbus frame",
    ],
    group: "data",
    showInSidebar: true,
    iconName: "Binary",
  },
  {
    slug: "qr-generator",
    path: "/tools/qr-generator",
    label: "Tạo Mã QR Nhãn Tủ Điện Công Nghiệp",
    shortDesc:
      "Tạo tem QR sắc nét gắn logo hãng/nhà máy để dán cửa tủ điện tra cứu nhanh sơ đồ mạch điện & tài liệu bảo trì.",
    keywords: ["qr code", "nhan tu dien", "bao tri", "tao ma qr"],
    group: "qr",
    showInSidebar: true,
    iconName: "QrCode",
  },
  {
    slug: "qr-scanner",
    path: "/tools/qr-scanner",
    label: "Quét Mã QR & Barcode Thiết Bị",
    shortDesc:
      "Quét trực tiếp bằng camera điện thoại/laptop hoặc tải ảnh chụp tem thiết bị để giải mã QR Code và Barcode.",
    keywords: ["quet ma qr", "barcode scanner", "camera", "tem thiet bi"],
    group: "qr",
    showInSidebar: true,
    iconName: "Scan",
  },
  {
    slug: "cable-cutting",
    path: "/tools/cable-cutting",
    label: "Tính Toán & Mô Phỏng 3D Cắt Máng Cáp Điện",
    shortDesc:
      "Tính kích thước vát góc và mô phỏng 3D trực quan cách cắt ghép co 90°, ngã ba, ngã tư và độ lệch máng cáp (Trunking).",
    keywords: ["cat mang cap", "cable tray", "trunking", "3d", "co 90"],
    group: "calculation",
    showInSidebar: false,
    iconName: "Scissors",
  },
  {
    slug: "hmi-intro",
    path: "/tools/hmi-intro",
    label: "Giới Thiệu Công Cụ HMI / SCADA",
    shortDesc:
      "Tổng quan các tiện ích hỗ trợ thiết kế màn hình vận hành HMI & SCADA.",
    keywords: ["hmi", "scada"],
    group: "intro",
    showInSidebar: false,
    iconName: "MonitorPlay",
  },
  {
    slug: "inverter-intro",
    path: "/tools/inverter-intro",
    label: "Giới Thiệu Công Cụ Biến Tần",
    shortDesc:
      "Tổng quan các công cụ tính chọn và chẩn đoán biến tần công nghiệp.",
    keywords: ["inverter", "bien tan"],
    group: "intro",
    showInSidebar: false,
    iconName: "Zap",
  },
];

export const LEGACY_HASH_TOOL_ALIASES: Record<string, string> = {
  "qr-code": "qr-generator",
  "qr-code-scanner": "qr-scanner",
};

export function resolveToolBySlug(slug: string): ToolItemMeta | undefined {
  const normalized = LEGACY_HASH_TOOL_ALIASES[slug] || slug;
  return TOOLS_REGISTRY.find((t) => t.slug === normalized);
}
