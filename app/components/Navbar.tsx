"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";
import { usePathname } from "next/navigation";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const t = useTranslations();
  const pathname = usePathname();

  // Close the mobile menu with Escape and lock page scroll while it is open
  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  // Hide global navbar on pages that have their own custom header
  const isCustomPage = pathname.endsWith("/dev") || pathname.endsWith("/ios");
  if (isCustomPage) return null;

  const navItems = [
    { href: { pathname: "/", hash: "overview" }, label: t("nav.overview") },
    { href: { pathname: "/", hash: "how" }, label: t("nav.how") },
    { href: { pathname: "/", hash: "features" }, label: t("nav.features") },
    { href: { pathname: "/", hash: "why" }, label: t("nav.why") },
    { href: { pathname: "/", hash: "pricing" }, label: t("nav.pricing") },
    { href: { pathname: "/", hash: "faq" }, label: t("nav.faq") },
    { href: "/blog", label: "Blog" },
  ] as const;

  return (
    <>
      <div className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#050505]/80 backdrop-blur-xl">
        <motion.header
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="navbar mx-auto min-h-16 max-w-[1320px] px-5 sm:px-8 lg:px-10"
        >
          <div className="navbar-start">
            <Link
              href="/"
              className="brand-display flex items-center rounded-full py-2"
            >
              <Image
                src="/hooktap-logo.png"
                alt="HookTap"
                width={85}
                height={32}
                className="h-8 w-auto object-contain"
                priority
              />
            </Link>
          </div>
          <nav aria-label="Main" className="navbar-center hidden lg:flex">
            <ul className="flex items-center gap-7">
              {navItems.map((item) => (
                <li key={typeof item.href === "string" ? item.href : item.href.hash}>
                  <Link href={item.href} className="text-sm text-white/70 transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="navbar-end gap-2">
            <LanguageSwitcher />
            <Link href={{ pathname: "/", hash: "cta" }} className="btn btn-primary btn-sm hidden rounded-full px-4 sm:flex">
              {t("nav.getApp")}
            </Link>
            <button
              onClick={() => setIsMenuOpen(true)}
              className="btn btn-ghost btn-sm rounded-full lg:hidden"
              aria-label={t("nav.menu")}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
            >
              <Menu aria-hidden className="h-5 w-5" />
            </button>
          </div>
        </motion.header>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t("nav.menu")}
            className="fixed inset-0 z-[100] flex flex-col overscroll-contain bg-black/95 backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between p-6">
              <Image
                src="/hooktap-logo.png"
                alt=""
                width={100}
                height={36}
                className="h-9 w-auto object-contain"
              />
              <button
                onClick={() => setIsMenuOpen(false)}
                className="btn btn-ghost btn-circle btn-sm"
                aria-label="Close"
                autoFocus
              >
                <X aria-hidden className="h-6 w-6 text-white" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col items-center justify-center p-6 pb-20">
              <ul className="flex flex-col items-center gap-6 text-center">
                {navItems.map((item, idx) => (
                  <motion.li
                    key={typeof item.href === "string" ? item.href : item.href.hash}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 + 0.1 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="text-2xl font-bold text-white transition-colors hover:text-primary"
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
                <motion.li
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: navItems.length * 0.05 + 0.1 }}
                  className="mt-4"
                >
                  <Link
                    href={{ pathname: "/", hash: "cta" }}
                    onClick={() => setIsMenuOpen(false)}
                    className="btn btn-primary btn-lg rounded-full px-12"
                  >
                    {t("nav.getApp")}
                  </Link>
                </motion.li>
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
