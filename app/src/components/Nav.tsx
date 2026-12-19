"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

const ITEMS = [
  { href: "/", label: "오늘", icon: "home" },
  { href: "/map", label: "지도", icon: "map" },
  { href: "/dex", label: "도감", icon: "book" },
  { href: "/me", label: "내 정보", icon: "user" },
];
export function Nav() {
  const path = usePathname();
  return (
    <nav className="nav">
      {ITEMS.map((i) => (
        <Link key={i.href} href={i.href} className={path === i.href ? "on" : ""}><Icon name={i.icon} />{i.label}</Link>
      ))}
    </nav>
  );
}
