// O Next.js chama "register" uma vez, quando o servidor liga.
import { conferirConfiguracao } from "./lib/configuracao.js";

export function register() {
  // No npm run dev, o site abre mesmo com a configuração incompleta.
  if (process.env.NODE_ENV !== "production") return;

  const { erros, avisos } = conferirConfiguracao(process.env);
  for (const aviso of avisos) console.warn(`Configuração: ${aviso}`);
  if (erros.length > 0) {
    throw new Error(
      `O site não abriu porque a configuração está incompleta:\n- ${erros.join("\n- ")}`,
    );
  }
}
