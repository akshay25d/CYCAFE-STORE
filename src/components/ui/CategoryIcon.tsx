import {
  Briefcase,
  Code2,
  Cpu,
  FileText,
  Gamepad2,
  GraduationCap,
  Grid2x2,
  Image,
  Layers,
  Music,
  Palette,
  Shield,
  Sliders,
  Sparkles,
  Terminal,
  Video,
  Wrench,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/format";

export interface CategoryIconProps {
  icon: string;
  className?: string;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "gamepad-2": Gamepad2,
  games: Gamepad2,
  wrench: Wrench,
  tools: Wrench,
  briefcase: Briefcase,
  productivity: Briefcase,
  sliders: Sliders,
  utilities: Sliders,
  palette: Palette,
  design: Palette,
  music: Music,
  media: Music,
  video: Video,
  "graduation-cap": GraduationCap,
  education: GraduationCap,
  "code-2": Code2,
  code: Code2,
  terminal: Terminal,
  developer: Code2,
  grid: Grid2x2,
  "grid-2x2": Grid2x2,
  layers: Layers,
  sparkles: Sparkles,
  shield: Shield,
  zap: Zap,
  cpu: Cpu,
  image: Image,
  "file-text": FileText,
};

export function CategoryIcon({ icon, className }: CategoryIconProps) {
  const key = (icon || "grid").toLowerCase().trim();
  const Icon = ICON_MAP[key] || Grid2x2;
  return <Icon className={cn("h-5 w-5", className)} aria-hidden="true" />;
}
