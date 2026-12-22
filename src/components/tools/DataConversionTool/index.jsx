"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Binary,
  Hash,
  ArrowLeftRight,
  Calculator,
  Layers,
  Code2,
} from "lucide-react";
import {
  NumberBaseConverter,
  ModbusFrameBuilder,
  FloatRegisterConverter,
  DataConverter,
  Crc16Calculator,
  AsciiHexConverter,
} from "./tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

const TABS = [
  { value: "base", label: "Hệ cơ số", icon: Binary, comp: NumberBaseConverter },
  { value: "crc", label: "CRC16", icon: Calculator, comp: Crc16Calculator },
  {
    value: "data",
    label: "Dec/Hex/Swap",
    icon: ArrowLeftRight,
    comp: DataConverter,
  },
  {
    value: "float",
    label: "Float↔Reg",
    icon: Layers,
    comp: FloatRegisterConverter,
  },
  {
    value: "modbus",
    label: "Modbus Frame",
    icon: Hash,
    comp: ModbusFrameBuilder,
  },
  { value: "ascii", label: "ASCII↔HEX", icon: Code2, comp: AsciiHexConverter },
];

export default function DataConversionTool() {
  return (
    <div className="mx-auto space-y-6">
      <div>
        <h1
          className="mb-2 flex items-center gap-2 text-3xl font-bold
            text-foreground"
        >
          <Binary className="h-8 w-8 text-primary" />
          Công Cụ Chuyển Đổi Dữ Liệu
        </h1>
        <p className="text-muted-foreground">
          Bộ công cụ chuyển đổi hệ cơ số, CRC16, Float/Register, Modbus Frame và
          ASCII.
        </p>
      </div>

      <Tabs defaultValue="base">
        <ScrollArea>
          <TabsList className="mb-2 flex h-auto gap-1">
            {TABS.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value} className="gap-1.5">
                <Icon className="h-3.5 w-3.5" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </ScrollArea>

        {TABS.map(({ value, comp: Comp }) => (
          <TabsContent key={value} value={value}>
            <Comp />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
