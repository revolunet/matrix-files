import { useEffect, useState } from "react";

interface ToastProps {
  message: string;
  type?: "success" | "error";
  onDismiss: () => void;
  duration?: number;
}

export default function Toast({
  message,
  type = "success",
  onDismiss,
  duration = 4000,
}: ToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onDismiss, 300);
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onDismiss]);

  const bg = type === "error" ? "bg-danger" : "bg-green-600";

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm text-white shadow-lg transition-opacity duration-300 ${bg} ${visible ? "opacity-100" : "opacity-0"}`}
    >
      {message}
    </div>
  );
}
