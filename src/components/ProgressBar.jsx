import { memo } from "react";

/**
 * ProgressBar — thin bar showing quiz progress.
 *
 * Props:
 *   value    - 0 to 1
 *   hasError - show red color
 */
const ProgressBar = memo(function ProgressBar({ value = 0, hasError = false }) {
  return (
    <div style={{
      height: 5,
      borderRadius: 3,
      overflow: "hidden",
      background: "#252017",
    }}>
      <div style={{
        width: `${Math.min(1, Math.max(0, value)) * 100}%`,
        height: "100%",
        background: hasError
          ? "#c44444"
          : "linear-gradient(90deg, #e8b931, #7db33e)",
        transition: "width 0.3s ease, background 0.3s ease",
        borderRadius: 3,
      }} />
    </div>
  );
});

export default ProgressBar;
