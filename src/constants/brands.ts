export interface BrandMeta {
  id: string;
  name: string;
  shortName: string;
  country: string;
  tagline: string;
  logo: string | null;
  logoDark: string | null;
  logoFit: string;
  accent: string;
  order: number;
}

export interface DeviceCategoryMeta {
  id: string;
  label: string;
  fullLabel: string;
  description: string;
  order: number;
}

export const BRAND_REGISTRY: Record<string, BrandMeta> = {
  mitsubishi: {
    id: "mitsubishi",
    name: "Mitsubishi Electric",
    shortName: "Mitsubishi",
    country: "Nhật Bản",
    tagline: "Hệ sinh thái PLC MELSEC, Biến tần FR Series & Servo MELSERVO",
    logo: "/img/logo/mitsubishi-logo.png",
    logoDark: "/img/logo/mitsubishi-logo.png",
    logoFit: "h-12 w-auto",
    accent: "#ef4444",
    order: 1,
  },
  omron: {
    id: "omron",
    name: "OMRON Industrial Automation",
    shortName: "OMRON",
    country: "Nhật Bản",
    tagline:
      "Giải pháp điều khiển Sysmac/CP Series, Biến tần 3G3 & Đồng hồ nhiệt E5CC",
    logo: "/img/logo/omron-logo.png",
    logoDark: "/img/logo/omron-logo.png",
    logoFit: "h-8 w-auto max-w-41",
    accent: "#0284c7",
    order: 2,
  },
  wecon: {
    id: "wecon",
    name: "WECON Technology",
    shortName: "WECON",
    country: "Trung Quốc",
    tagline:
      "PLC LX6V/LX6A chuẩn PLCopen, Servo mạng EtherCAT VD3E & Biến tần VM",
    logo: "/img/logo/wecon-logo-light.svg",
    logoDark: "/img/logo/wecon-logo.png",
    logoFit: "h-10 w-auto max-w-44",
    accent: "#0d9488",
    order: 3,
  },
  rkc: {
    id: "rkc",
    name: "RKC Instrument",
    shortName: "RKC",
    country: "Nhật Bản",
    tagline:
      "Thiết bị đo lường và bộ điều khiển nhiệt độ PID công nghiệp chuẩn xác cao",
    logo: "/img/logo/rkc-logo.svg",
    logoDark: "/img/logo/rkc-logo.svg",
    logoFit: "h-11 w-auto max-w-42.5",
    accent: "#e11d48",
    order: 4,
  },
  siemens: {
    id: "siemens",
    name: "Siemens Automation",
    shortName: "Siemens",
    country: "Đức",
    tagline:
      "Hệ thống PLC SIMATIC S7-1200/1500, biến tần SINAMICS & TIA Portal",
    logo: "/img/logo/siemens-logo.png",
    logoDark: "/img/logo/siemens-logo.png",
    logoFit: "h-7 w-auto max-w-41",
    accent: "#0891b2",
    order: 5,
  },
  delta: {
    id: "delta",
    name: "Delta Electronics",
    shortName: "Delta",
    country: "Đài Loan",
    tagline:
      "PLC DVP/AS Series, Biến tần VFD, Servo ASDA & Cảm biến công nghiệp",
    logo: null,
    logoDark: null,
    logoFit: "h-10 w-auto",
    accent: "#2563eb",
    order: 6,
  },
  keyence: {
    id: "keyence",
    name: "KEYENCE",
    shortName: "KEYENCE",
    country: "Nhật Bản",
    tagline:
      "Cảm biến quang/laser chính xác cao, PLC KV Series & Hệ thống thị giác máy",
    logo: null,
    logoDark: null,
    logoFit: "h-10 w-auto",
    accent: "#dc2626",
    order: 7,
  },
  yaskawa: {
    id: "yaskawa",
    name: "Yaskawa Electric",
    shortName: "Yaskawa",
    country: "Nhật Bản",
    tagline:
      "Biến tần công nghiệp GA700/V1000, hệ truyền động Servo Sigma & Robot",
    logo: null,
    logoDark: null,
    logoFit: "h-10 w-auto",
    accent: "#1d4ed8",
    order: 8,
  },
  ls: {
    id: "ls",
    name: "LS Electric",
    shortName: "LS Electric",
    country: "Hàn Quốc",
    tagline:
      "PLC XGT/XGB Series, Biến tần iG5A/G100 & Thiết bị đóng cắt hạ thế",
    logo: null,
    logoDark: null,
    logoFit: "h-10 w-auto",
    accent: "#4f46e5",
    order: 9,
  },
};

export const DEVICE_CATEGORY_REGISTRY: Record<string, DeviceCategoryMeta> = {
  plc: {
    id: "plc",
    label: "PLC",
    fullLabel: "Bộ điều khiển PLC",
    description:
      "Tập lệnh lập trình Ladder/ST, truyền thông và điều khiển chuyển động PLC",
    order: 1,
  },
  inverter: {
    id: "inverter",
    label: "Inverter",
    fullLabel: "Biến tần (AC Drive)",
    description:
      "Sơ đồ đấu nối, tham số cài đặt hàm chức năng, Modbus và bảng mã lỗi biến tần",
    order: 2,
  },
  servo: {
    id: "servo",
    label: "Servo",
    fullLabel: "Hệ truyền động Servo",
    description:
      "Tài liệu vận hành bộ điều khiển Servo xung và mạng công nghiệp EtherCAT",
    order: 3,
  },
  temperature: {
    id: "temperature",
    label: "Temperature",
    fullLabel: "Đồng hồ nhiệt độ",
    description:
      "Bộ điều khiển nhiệt độ PID, tự động dò tham số và bản đồ thanh ghi RS-485",
    order: 4,
  },
  hmi: {
    id: "hmi",
    label: "HMI / SCADA",
    fullLabel: "Màn hình HMI & SCADA",
    description:
      "Thiết kế giao diện vận hành, kết nối đa giao thức và giám sát dữ liệu",
    order: 5,
  },
  sensor: {
    id: "sensor",
    label: "Sensor",
    fullLabel: "Cảm biến công nghiệp",
    description:
      "Cảm biến laser, áp suất, tiệm cận và quy trình hiệu chuẩn tại trạm máy",
    order: 6,
  },
  robot: {
    id: "robot",
    label: "Robot",
    fullLabel: "Robot công nghiệp",
    description:
      "Sổ tay lập trình, hiệu chuẩn tọa độ và vận hành cánh tay Robot",
    order: 7,
  },
};

const FALLBACK_ACCENTS = [
  "#2563eb",
  "#0d9488",
  "#7c3aed",
  "#ea580c",
  "#0284c7",
  "#16a34a",
];

export function resolveBrandMeta(rawBrandKey?: string | null): BrandMeta {
  const key = String(rawBrandKey || "general")
    .trim()
    .toLowerCase();
  if (BRAND_REGISTRY[key]) {
    return BRAND_REGISTRY[key];
  }

  const formatted =
    key.length <= 3
      ? key.toUpperCase()
      : key
          .split(/[-_\s]+/)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");

  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }

  return {
    id: key,
    name: formatted,
    shortName: formatted,
    country: "Công nghiệp",
    tagline: `Tổng hợp sổ tay hướng dẫn và tài liệu kỹ thuật thiết bị ${formatted}`,
    logo: null,
    logoDark: null,
    logoFit: "h-10 w-auto",
    accent: FALLBACK_ACCENTS[hash % FALLBACK_ACCENTS.length],
    order: 50,
  };
}

export function resolveDeviceCategoryMeta(
  rawCatKey?: string | null,
  fallbackLabel?: string,
  fallbackDesc?: string,
): DeviceCategoryMeta {
  const key = String(rawCatKey || "other")
    .trim()
    .toLowerCase();
  if (DEVICE_CATEGORY_REGISTRY[key]) {
    return DEVICE_CATEGORY_REGISTRY[key];
  }

  const formatted =
    fallbackLabel ||
    key
      .split(/[-_\s]+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  return {
    id: key,
    label: formatted,
    fullLabel: formatted,
    description: fallbackDesc || `Tài liệu kỹ thuật chuyên đề ${formatted}`,
    order: 50,
  };
}
