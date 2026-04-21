import type { Metadata } from "next";

import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Вход — Medi CRM",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100dvh-0px)] flex-col items-center justify-center bg-slate-50/80 px-4 py-12">
      <LoginForm />
    </div>
  );
}
