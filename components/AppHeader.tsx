"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { PlusIcon } from "@/components/icons/PlusIcon";
import { createClient } from "@/lib/supabase/client";

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/patients") {
    return pathname === "/" || pathname === "/patients" || pathname.startsWith("/patients/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 shadow-sm shadow-slate-200/30 backdrop-blur-md">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-4 px-4 py-4 sm:px-6 sm:py-5 md:grid-cols-[1fr_auto_1fr] md:gap-6">
        {/* Бренд */}
        <div className="flex min-w-0 items-center justify-between gap-4 md:justify-start md:pl-2 lg:pl-4">
          <Link
            href="/patients"
            className="text-lg font-semibold tracking-tight text-slate-900 transition hover:text-teal-800 sm:text-xl"
          >
            Medi CRM
          </Link>
          <Link
            href="/patients/new"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 text-xs font-semibold text-white shadow-sm shadow-teal-900/10 ring-1 ring-teal-800/15 transition hover:bg-teal-800 md:hidden"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            Добавить
          </Link>
        </div>

        {/* Навигация по центру */}
        <nav className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 md:gap-8" aria-label="Основное меню">
          <HeaderNavLink href="/patients" active={isNavActive(pathname, "/patients")}>
            Пациенты
          </HeaderNavLink>
          <HeaderNavLink href="/plasma" active={isNavActive(pathname, "/plasma")}>
            Плазмотерапия
          </HeaderNavLink>
          <HeaderNavLink href="/birthdays" active={isNavActive(pathname, "/birthdays")}>
            Дни рождения
          </HeaderNavLink>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="rounded-full px-4 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100/80 hover:text-slate-900 md:hidden"
          >
            Выйти
          </button>
        </nav>

        {/* Кнопка справа (десктоп) */}
        <div className="hidden items-center justify-end gap-2 md:flex">
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Выйти
          </button>
          <Link
            href="/patients/new"
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white shadow-md shadow-teal-900/12 ring-1 ring-teal-800/20 transition hover:bg-teal-800 hover:shadow-lg"
          >
            <PlusIcon className="h-4 w-4" />
            Добавить пациента
          </Link>
        </div>
      </div>
    </header>
  );
}

function HeaderNavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
        active
          ? "bg-slate-900/[0.06] text-slate-900 ring-1 ring-slate-200/80"
          : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-900"
      }`}
    >
      {children}
    </Link>
  );
}
