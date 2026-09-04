"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

export default function MobileNavbar() {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <div className="fixed top-0 left-0 w-full md:hidden z-50">
      {/* Top Header Bar */}
      <div className="flex justify-between items-center bg-white/90 backdrop-blur-md px-6 py-3 border-b border-slate-100 shadow-sm">
        <div className="overflow-hidden">
          <Link href="#" onClick={() => setIsOpen(false)}>
            <Image
              src="/images/school-logo.png"
              alt="School Logo"
              width={50}
              height={35}
              className="object-contain"
            />
          </Link>
        </div>

        <div className="flex items-center">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors focus:outline-none"
            aria-label="Toggle Menu"
          >
            <Image
              src="/images/hamburger-menu.png"
              alt="Hamburger menu icon"
              width={35}
              height={35}
              className="object-contain"
            />
          </button>
        </div>
      </div>

      {/* Dropdown Menu Panel */}
      {isOpen && (
        <div className="bg-white border-b border-slate-200 shadow-xl px-6 py-6 flex flex-col space-y-4 font-medium text-slate-700 animate-in fade-in slide-in-from-top-5 duration-200">
          <Link
            href="/#"
            onClick={() => setIsOpen(false)}
            className="py-2 border-b border-slate-50 hover:text-indigo-600"
          >
            Home
          </Link>
          <Link
            href="/#about"
            onClick={() => setIsOpen(false)}
            className="py-2 border-b border-slate-50 hover:text-indigo-600"
          >
            About Us
          </Link>
          <Link
            href="/faq"
            className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
          >
            FAQs
          </Link>
          <Link
            href="/portal"
            className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
          >
            Portal
          </Link>
          <Link
            href="/#contact"
            onClick={() => setIsOpen(false)}
            className="py-3 text-center rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-md shadow-indigo-100 transition-all"
          >
            Contact Us
          </Link>
        </div>
      )}
    </div>
  );
}
