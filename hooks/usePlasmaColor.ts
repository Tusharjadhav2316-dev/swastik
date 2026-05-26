import { useModeStore, SwastikMode } from "@/store/useModeStore";

export function usePlasmaColor(): string {
  const currentMode = useModeStore((state) => state.currentMode);

  const colors: Record<SwastikMode, string> = {
    student: "#00d4ff",
    work: "#7c3aed",
    chill: "#f59e0b",
  };

  return colors[currentMode] || "#00d4ff";
}
