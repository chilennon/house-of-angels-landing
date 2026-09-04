"use client";
import Image from "next/image";
import Link from "next/link";

export default function DesktopNavBar() {
  return (
    <nav className="fixed top-0 left-0 w-full hidden md:flex justify-between items-center z-50 px-12 py-3 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
      {/* School Logo */}
      <div className="flex items-center">
        <Link href="#">
          <Image
            src="/images/school-logo.png"
            alt="House Of Angels Logo"
            width={55}
            height={40}
            className="object-contain"
          />
        </Link>
      </div>

      {/* Cleaned Up Links */}
      <div className="flex items-center space-x-2 font-medium text-slate-600 text-sm">
        <Link
          href="/#"
          className="px-4 py-2 rounded-lg hover:text-indigo-600 transition-colors"
        >
          Home
        </Link>
        <Link
          href="/#about"
          className="px-4 py-2 rounded-lg hover:text-indigo-600 transition-colors"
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
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-sm shadow-indigo-100 transition-all"
        >
          Contact Us
        </Link>
      </div>
    </nav>
  );
}
