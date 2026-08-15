import { useClock } from "@/hooks/useClock";

interface ClockDisplayProps {
  className?: string;
}

// Isolates the 1s tick so only this subtree re-renders each second,
// instead of the whole page (Index and its sections).
export function ClockDisplay({ className }: ClockDisplayProps) {
  const { formatClock } = useClock();
  return <span className={className}>{formatClock()}</span>;
}
