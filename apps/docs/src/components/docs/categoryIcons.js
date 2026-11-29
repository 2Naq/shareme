import {
  Cpu,
  CircuitBoard,
  Gauge,
  Thermometer,
  Monitor,
  Radar,
  Bot,
  FolderGit2,
} from "lucide-react";

export const DEVICE_CATEGORY_ICONS = {
  plc: Cpu,
  inverter: CircuitBoard,
  servo: Gauge,
  temperature: Thermometer,
  hmi: Monitor,
  sensor: Radar,
  robot: Bot,
};

export function getDeviceCategoryIcon(categoryId) {
  return (
    DEVICE_CATEGORY_ICONS[String(categoryId || "").toLowerCase()] || FolderGit2
  );
}
