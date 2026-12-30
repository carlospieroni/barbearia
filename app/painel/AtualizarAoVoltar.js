"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AtualizarAoVoltar() {
  const router = useRouter();

  useEffect(() => {
    function atualizar() {
      if (document.visibilityState === "visible") router.refresh();
    }
    document.addEventListener("visibilitychange", atualizar);
    return () => document.removeEventListener("visibilitychange", atualizar);
  }, [router]);

  return null;
}
