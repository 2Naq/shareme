export const SERVO_BRANDS = [
  { id: "all", label: "Tất cả hãng Servo", badge: "Tất cả" },
  {
    id: "wecon",
    label: "WECON (VD3E / VD2)",
    badge: "WECON",
    series: "VD3E EtherCAT / VD2 Pulse",
    manualRef:
      "WECON VD3E & VD2 Series Servo Manual — Ch.10 Malfunctions (Wiki V3.2)",
    color:
      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  },
  {
    id: "mitsubishi",
    label: "Mitsubishi (MELSERVO-J4)",
    badge: "Mitsubishi",
    series: "MR-J4-A / MR-J4-B / MR-J4-GF",
    manualRef:
      "Mitsubishi MELSERVO-J4 Servo Amplifier Instruction Manual (Troubleshooting) SH(NA)-030106",
    color: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
  },
  {
    id: "yaskawa",
    label: "Yaskawa (Sigma-7 / Sigma-5)",
    badge: "Yaskawa",
    series: "SGD7S / SGDV SERVOPACK",
    manualRef:
      "Yaskawa AC Servo Drive Sigma-7 Series Product Manual (Troubleshooting) SIEP S800001 36",
    color: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
  },
  {
    id: "delta",
    label: "Delta (ASDA-B2 / ASDA-A2)",
    badge: "Delta",
    series: "ASD-B2 / ASD-A2 Series",
    manualRef:
      "Delta ASDA-B2 & ASDA-A2 Series Servo Drive User Manual — Ch.9 Troubleshooting",
    color:
      "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
  },
  {
    id: "panasonic",
    label: "Panasonic (MINAS A6 / A5)",
    badge: "Panasonic",
    series: "MINAS A6 (MADLN / MBDLN) & A5",
    manualRef:
      "Panasonic AC Servo Motor & Driver MINAS A6 Series Operating Instructions / Technical Reference",
    color:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  },
  {
    id: "omron",
    label: "Omron (G5 Series)",
    badge: "Omron",
    series: "R88D-KT (Pulse) / R88D-KN (EtherCAT)",
    manualRef:
      "Omron AC Servomotors/Servo Drives G5 Series User's Manual (Cat. No. I571 / I576)",
    color: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
  },
];

export const SERVO_FAULT_CATEGORIES = [
  { id: "all", label: "Tất cả nhóm lỗi Servo" },
  {
    id: "overcurrent",
    label: "Quá dòng, Ngắn mạch & Công suất",
    color: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
  },
  {
    id: "power_regen",
    label: "Nguồn cấp, Quá áp & Xả hãm tái sinh",
    color:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  },
  {
    id: "overload_thermal",
    label: "Quá tải, Quá nhiệt & Kẹt cơ khí",
    color:
      "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30",
  },
  {
    id: "encoder_battery",
    label: "Encoder, Vị trí tuyệt đối & Pin nuôi",
    color: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30",
  },
  {
    id: "position_motion",
    label: "Sai lệch vị trí, Quá tốc & Xung/Gear",
    color:
      "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30",
  },
  {
    id: "comm_io",
    label: "Truyền thông, Cữ hành trình & E-Stop",
    color:
      "bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30",
  },
  {
    id: "system_param",
    label: "Tham số, EEPROM & Phần cứng Drive",
    color: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
  },
  {
    id: "warning",
    label: "Cảnh báo vận hành (Warning)",
    color: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
  },
];

export const SERVO_RESET_TYPES = [
  { id: "all", label: "Mọi phương thức xóa lỗi" },
  { id: "resettable", label: "Xóa được bằng lệnh Reset (DI / Phần mềm)" },
  { id: "power_cycle", label: "Bắt buộc tắt/bật nguồn (Power Cycle)" },
  { id: "encoder_init", label: "Yêu cầu Reset/Khởi tạo lại Encoder tuyệt đối" },
  { id: "auto_recover", label: "Tự phục hồi khi hết điều kiện lỗi" },
];
