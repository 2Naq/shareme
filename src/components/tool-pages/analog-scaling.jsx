'use client';

import React from "react";
import ToolLayout from "@/components/ToolLayout";
import AnalogScaling from "@/components/tools/AnalogScaling";
import MathRendererBlock from "@/components/MathRenderer";

export default function AnalogScalingPage() {
  return (
    <ToolLayout
      title="Analog Scaling 4-20mA"
      description="Công cụ tính toán quy đổi tín hiệu Analog 4-20mA về dải giá trị thực tế (Engineering Value)."
    >
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold">
          Tính toán Scaling Analog 4-20mA
        </h1>
        <p className="text-gray-500">
          Đây là công cụ hỗ trợ quy đổi tín hiệu Analog 4-20mA về dải giá trị
          thực tế (Engineering Value) dùng cho lập trình PLC.
        </p>
      </div>

      <div className="mb-10">
        <AnalogScaling />
      </div>

      <div>
        <h2 className="mb-4 text-2xl font-semibold">Công thức sử dụng:</h2>
        <div className="bg-card bg-grid overflow-x-auto rounded-lg border p-4">
          <MathRendererBlock
            formula={String.raw`\text{Result} = \frac{(Input_{currentValue} - \text{Raw}_{Min}) \times (\text{Eng}_{Max} - \text{Eng}_{Min})}{\text{Raw}_{Max} - \text{Raw}_{Min}} + Eng_{Min}`}
          />
        </div>
      </div>
    </ToolLayout>
  );
}
