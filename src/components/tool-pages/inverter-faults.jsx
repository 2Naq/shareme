"use client";

import React from "react";
import ToolLayout from "@/components/ToolLayout";
import InverterFaults from "@/components/tools/InverterFaults";

export default function InverterFaultsPage() {
  return (
    <ToolLayout
      title="Tra Cứu Mã Lỗi Biến Tần, AC Servo & Thanh Ghi Modbus"
      description="Công cụ tra cứu mã lỗi, phân tích nguyên nhân, phương thức xóa lỗi và quy trình khắc phục sự cố cho 13 hãng Biến tần (kèm thanh ghi RS-485 Modbus RTU) và 6 hãng AC Servo (WECON, Mitsubishi, Yaskawa, Delta, Panasonic, Omron)."
    >
      <InverterFaults />
    </ToolLayout>
  );
}
