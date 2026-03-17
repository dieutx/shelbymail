"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMail } from "../MailContext";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { inbox } = useMail();
  const unread = inbox.filter((m) => !m.read).length;

  const links = [
    {
      href: "/inbox", label: "Inbox", badge: unread,
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z" />
          <path d="M22 6l-10 7L2 6" />
        </svg>
      ),
    },
    {
      href: "/sent", label: "Sent", badge: 0,
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
        </svg>
      ),
    },
  ];

  return (
    <aside className="w-[256px] flex flex-col pt-2 pl-3 pr-2 flex-shrink-0 overflow-y-auto">
      {/* Compose button */}
      <button onClick={() => router.push("/compose")}
        className="flex items-center gap-3 bg-[#c2e7ff] text-[#001d35] pl-4 pr-6 py-4 rounded-2xl text-sm font-medium hover:shadow-[0_1px_3px_0_rgba(60,64,67,0.3)] hover:bg-[#a8d8ea] transition-all mb-4 w-fit">
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Compose
      </button>

      {/* Nav links */}
      <nav className="space-y-0.5">
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link key={link.href} href={link.href}
              className={`flex items-center gap-4 px-3 py-1.5 rounded-full text-sm transition-colors ${
                active
                  ? "bg-[#d3e3fd] text-[#001d35] font-semibold"
                  : "text-[#444746] hover:bg-[#e8eaed] font-medium"
              }`}>
              <span className={active ? "text-[#001d35]" : "text-[#444746]"}>{link.icon}</span>
              <span className="flex-1">{link.label}</span>
              {link.badge > 0 && (
                <span className={`text-xs font-semibold ${active ? "text-[#001d35]" : "text-[#444746]"}`}>
                  {link.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
