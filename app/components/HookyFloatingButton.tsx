"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";

const HookyChatModal = dynamic(() => import("./HookyChatModal"), {
  ssr: false,
});

const labels: Record<"en" | "de", string> = {
  de: "Hooky fragen",
  en: "Ask Hooky",
};

function detectLocale(pathname: string): "en" | "de" {
  const match = pathname.match(/^\/([a-z]{2})(\/|$)/);
  return match?.[1] === "de" ? "de" : "en";
}

// Quiet assistant entry point: no proactive popup, opens only on click
export default function HookyFloatingButton() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const label = labels[detectLocale(pathname ?? "")];

  return (
    <>
      <div className="fixed bottom-5 right-5 z-[90]">
        <AnimatePresence>
          {!isOpen && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onClick={() => setIsOpen(true)}
              aria-label={label}
              title={label}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-[#161616] text-white/80 shadow-lg shadow-black/40 transition-colors hover:border-white/25 hover:text-white"
            >
              <MessageCircle aria-hidden className="h-5 w-5" strokeWidth={1.8} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isOpen && (
          <HookyChatModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
