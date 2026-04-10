"use client";

import { useEffect, useState } from "react";

interface CartToastProps {
  message: string;
  show: boolean;
}

export default function CartToast({ message, show }: CartToastProps) {
  const [visible, setVisible] = useState(show);

  useEffect(() => {
    setVisible(show);
  }, [show]);

  return (
    <div
      className="pointer-events-none fixed bottom-24 left-6 z-40 transition-all duration-400"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(8px)",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      <div className="rounded-sm bg-white px-5 py-2.5 font-montserrat text-[0.6rem] uppercase tracking-[0.4em] text-black shadow-lg">
        {message}
      </div>
    </div>
  );
}
