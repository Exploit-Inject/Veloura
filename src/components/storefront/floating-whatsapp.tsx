"use client";

import { useEffect, useState } from "react";

export function FloatingWhatsApp() {
  const [whatsappNumber, setWhatsappNumber] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/settings/public")
      .then((res) =>
        res.ok ? (res.json() as Promise<{ whatsappNumber?: string }>) : null
      )
      .then((data) => {
        if (active && data?.whatsappNumber) {
          setWhatsappNumber(data.whatsappNumber);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const digits = whatsappNumber.replace(/[^0-9]/g, "");
  if (!digits) return null;

  return (
    <>
      <style>{`
        @keyframes wa-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      `}</style>
      <a
        href={`https://wa.me/${digits}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        style={{ animation: "wa-float 2.4s ease-in-out infinite" }}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-transform duration-200 hover:scale-110"
      >
        <svg
          viewBox="0 0 32 32"
          className="h-14 w-14"
          aria-hidden="true"
        >
          <circle cx="16" cy="16" r="16" fill="#25D366" />
          <path
            fill="#FFFFFF"
            d="M23.5 8.5A10.45 10.45 0 0 0 7.05 21.1L5.6 26.4l5.45-1.43A10.45 10.45 0 0 0 26.45 16c0-2.79-1.09-5.41-2.95-7.5Zm-7.5 16.1a8.68 8.68 0 0 1-4.43-1.21l-.32-.19-3.23.85.86-3.15-.21-.33a8.7 8.7 0 1 1 7.33 4.03Zm4.77-6.51c-.26-.13-1.55-.76-1.79-.85-.24-.09-.42-.13-.59.13-.17.26-.67.85-.82 1.02-.15.17-.3.2-.56.07-.26-.13-1.1-.41-2.1-1.3-.78-.69-1.3-1.55-1.45-1.81-.15-.26-.02-.4.11-.53.12-.12.26-.3.39-.45.13-.15.17-.26.26-.43.09-.17.04-.33-.02-.46-.07-.13-.59-1.42-.81-1.95-.21-.51-.43-.44-.59-.45h-.5c-.17 0-.46.07-.7.33-.24.26-.92.9-.92 2.19s.94 2.54 1.07 2.72c.13.17 1.85 2.83 4.49 3.97.63.27 1.12.43 1.5.55.63.2 1.2.17 1.65.1.5-.08 1.55-.63 1.77-1.24.22-.61.22-1.13.15-1.24-.07-.11-.24-.17-.5-.3Z"
          />
        </svg>
      </a>
    </>
  );
}
