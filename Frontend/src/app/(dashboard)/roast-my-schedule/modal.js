
"use client";
import { createPortal } from "react-dom";

export default function Modal({ children, onClose }) {
  if (typeof document === "undefined") return null; // SSR safety

  return createPortal(
    <div className="comment-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="comment-modal" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>,
    document.body
  );
}

