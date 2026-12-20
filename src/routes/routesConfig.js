import {
  Home,
  SlidersHorizontal,
  Hash,
  MonitorPlay,
  Zap,
  CircuitBoard,
  Scissors,
  Activity,
  Binary,
  QrCode,
  Scan,
  Gauge,
  Cpu,
  ArrowLeftRight,
  Crosshair,
  Cog,
} from "lucide-react";

// Định nghĩa các nhóm công cụ (giữ nguyên bản gốc của apps/tools)
export const groups = [
  { id: "system", label: "Hệ thống" },
  { id: "qr", label: "Mã QR Code" },
  { id: "data", label: "Xử lý & Chuyển đổi dữ liệu" },
  { id: "calculation", label: "Tính toán Kỹ thuật" },
  { id: "intro", label: "Tài liệu Giới thiệu" },
];

// Cấu hình các route công cụ (giữ nguyên nhãn, icon & thứ tự bản gốc)
export const routeConfig = [
  { path: "/tools", label: "Tổng quan", showInSidebar: true, icon: Home, group: "system" },
  { path: "/tools/qr-generator", label: "Tạo Mã QR Code", showInSidebar: true, icon: QrCode, group: "qr" },
  { path: "/tools/qr-scanner", label: "Quét Mã QR Code", showInSidebar: true, icon: Scan, group: "qr" },
  { path: "/tools/wecon-modbus-map", label: "Ánh Xạ Địa Chỉ Modbus WECON", showInSidebar: true, icon: ArrowLeftRight, group: "data" },
  { path: "/tools/bit-word-devices-fx", label: "Tra Cứu Special Devices FX", showInSidebar: true, icon: Cpu, group: "data" },
  { path: "/tools/inverter-faults", label: "Tra Cứu Lỗi & Modbus Biến Tần", showInSidebar: true, icon: Activity, group: "data" },
  { path: "/tools/rs485-hex", label: "Phân tích RS485 HEX FX", showInSidebar: true, icon: Hash, group: "data" },
  { path: "/tools/data-conversion", label: "Chuyển Đổi Dữ Liệu", showInSidebar: true, icon: Binary, group: "data" },
  { path: "/tools/analog-scaling", label: "Chuyển đổi Analog", showInSidebar: true, icon: SlidersHorizontal, group: "calculation" },
  { path: "/tools/electrical-calculator", label: "Tính Toán Thông số Điện", showInSidebar: true, icon: Zap, group: "calculation" },
  { path: "/tools/voltage-drop", label: "Tính Độ Sụt Áp", showInSidebar: true, icon: Activity, group: "calculation" },
  { path: "/tools/resistor-calculator", label: "Tính Toán Điện Trở", showInSidebar: true, icon: CircuitBoard, group: "calculation" },
  { path: "/tools/pid-simulator", label: "Mô Phỏng PID", showInSidebar: true, icon: Gauge, group: "calculation" },
  { path: "/tools/servo-axis-calculator", label: "Tính Toán & Cấu Hình Servo", showInSidebar: true, icon: Cog, group: "calculation" },
  { path: "/tools/vd3e-homing-simulator", label: "Mô Phỏng Homing Servo VD3E", showInSidebar: true, icon: Crosshair, group: "calculation" },
  { path: "/tools/cable-cutting", label: "Tính Toán Cắt Máng", showInSidebar: false, icon: Scissors, group: "calculation" },
  { path: "/tools/hmi-intro", label: "Giới thiệu HMI", showInSidebar: false, icon: MonitorPlay, group: "intro" },
  { path: "/tools/inverter-intro", label: "Giới thiệu Inverter", showInSidebar: false, icon: Zap, group: "intro" },
];
