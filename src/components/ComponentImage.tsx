import {
  Cpu,
  CircuitBoard,
  MemoryStick,
  MonitorPlay,
  HardDrive,
  Plug,
  Box,
  Fan,
  Monitor,
  Keyboard,
  Mouse,
  Headphones,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Every category gets a distinct icon + hue so components are visually
// recognisable even without a photo. When a real `imageUrl` is present (loaded
// later by the ingestion pipeline) we show the photo instead.
const VISUAL: Record<string, { icon: LucideIcon; hue: number }> = {
  cpu: { icon: Cpu, hue: 265 },
  motherboard: { icon: CircuitBoard, hue: 190 },
  ram: { icon: MemoryStick, hue: 330 },
  gpu: { icon: MonitorPlay, hue: 150 },
  storage: { icon: HardDrive, hue: 40 },
  psu: { icon: Plug, hue: 220 },
  case: { icon: Box, hue: 280 },
  cooler: { icon: Fan, hue: 200 },
  monitor: { icon: Monitor, hue: 255 },
  keyboard: { icon: Keyboard, hue: 175 },
  mouse: { icon: Mouse, hue: 320 },
  headset: { icon: Headphones, hue: 145 },
};

export function ComponentImage({
  category,
  brand,
  name,
  imageUrl,
  className,
  iconClassName,
}: {
  category: string;
  brand: string;
  name: string;
  imageUrl?: string | null;
  className?: string;
  iconClassName?: string;
}) {
  if (imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imageUrl} alt={`${brand} ${name}`} className={cn("object-contain", className)} />;
  }
  const v = VISUAL[category] ?? { icon: Box, hue: 250 };
  const Icon = v.icon;
  return (
    <div
      className={cn("grid place-items-center overflow-hidden", className)}
      style={{
        background: `linear-gradient(135deg, hsl(${v.hue} 75% 55% / 0.28), hsl(${(v.hue + 45) % 360} 75% 55% / 0.08))`,
        boxShadow: `inset 0 0 0 1px hsl(${v.hue} 60% 55% / 0.25)`,
      }}
    >
      <Icon className={cn("opacity-80", iconClassName)} style={{ color: `hsl(${v.hue} 80% 62%)` }} />
    </div>
  );
}
