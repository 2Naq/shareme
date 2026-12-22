"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import Offset1Tab from "./tabs/Offset1Tab";
import Offset2Tab from "./tabs/Offset2Tab";
import ElbowTab from "./tabs/ElbowTab";
import TeeTab from "./tabs/TeeTab";
import CrossTab from "./tabs/CrossTab";

export default function DuctCalculator() {
  return (
    <div className="mx-auto flex flex-col gap-6">
      <div>
        <h1 className="mb-2 text-3xl font-bold text-foreground">
          Tính Toán & Mô Phỏng Cắt Máng Điện (Bản demo)
        </h1>
        <p className="max-w-4xl text-muted-foreground">
          Nhập thông số, thay đổi bề rộng máng hoặc góc cắt để xem hình mô phỏng
          biến đổi đúng tỉ lệ.
        </p>
      </div>

      <Tabs defaultValue="offset1">
        <TabsList
          className="w-full flex-wrap group-data-horizontal/tabs:h-12 sm:w-fit"
        >
          <TabsTrigger value="offset1">Lệch tầng 1 khúc</TabsTrigger>
          {/* <TabsTrigger value="offset2">Lệch tầng 2 khúc</TabsTrigger>
          <TabsTrigger value="elbow">Co ngang</TabsTrigger>
          <TabsTrigger value="tee">Tê nhánh (T)</TabsTrigger>
          <TabsTrigger value="cross">Chữ thập (X)</TabsTrigger> */}
        </TabsList>

        <TabsContent value="offset1">
          <Offset1Tab />
        </TabsContent>
        <TabsContent value="offset2">
          <Offset2Tab />
        </TabsContent>
        <TabsContent value="elbow">
          <ElbowTab />
        </TabsContent>
        <TabsContent value="tee">
          <TeeTab />
        </TabsContent>
        <TabsContent value="cross">
          <CrossTab />
        </TabsContent>
      </Tabs>

      <footer
        className="border-t border-border pt-2 text-center text-xs
          text-muted-foreground"
      >
        Công cụ tham khảo kỹ thuật - luôn kiểm tra lại số đo trên vật liệu thực
        tế trước khi cắt.
      </footer>
    </div>
  );
}
