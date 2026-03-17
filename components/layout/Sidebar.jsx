"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMail } from "../MailContext";

export default function Sidebar() {
  const pathname = usePathname();
  const { inbox } = useMail();
  const unread = inbox.filter((m) => !m.read).length;
  const links = [
    { href: "/inbox", label: "Inbox", badge: unread },
    { href: "/sent", label: "Sent", badge: 0 },
    { href: "/compose", label: "Compose", badge: 0 },
  ];
  return (
    <aside className="w-60 bg-gray-900 text-white flex flex-col h-full">
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-xl font-bold tracking-tight">ShelbyMail</h1>
        <p className="text-xs text-gray-400 mt-1">Decentralized Webmail</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link key={link.href} href={link.href}
              className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${active ? "bg-blue-600 text-white" : "text-gray-300 hover:bg-gray-800 hover:text-white"}`}>
              <span>{link.label}</span>
              {link.badge > 0 && <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{link.badge}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
