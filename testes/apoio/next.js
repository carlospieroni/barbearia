// Permite testar as ações do site sem ligar o Next.js. Importe antes das ações.
// Troca só o que depende do navegador: cookies, cabeçalhos e redirecionamento.
import { registerHooks } from "node:module";

const guardados = new Map();
export const navegador = { cookies: guardados, ip: "203.0.113.1", depois: [], leiturasDeCookie: 0 };

// redirect() do Next.js também funciona lançando um erro.
export class Redirecionou extends Error {
  constructor(endereco) {
    super(`Redirecionou para ${endereco}`);
    this.endereco = endereco;
  }
}

globalThis.nextDeTeste = {
  cookies: async () => {
    navegador.leiturasDeCookie += 1;
    return {
      get: (nome) => (guardados.has(nome) ? { value: guardados.get(nome) } : undefined),
      set: (nome, valor) => guardados.set(nome, valor),
      delete: (nome) => guardados.delete(nome),
    };
  },
  headers: async () => new Headers({ "x-forwarded-for": navegador.ip }),
  redirect: (endereco) => {
    throw new Redirecionou(endereco);
  },
  revalidatePath: () => {},
  after: (tarefa) => navegador.depois.push(tarefa),
};

const exportados = {
  "next/headers": ["cookies", "headers"],
  "next/navigation": ["redirect"],
  "next/cache": ["revalidatePath"],
  "next/server": ["after"],
};

registerHooks({
  resolve(caminho, contexto, seguir) {
    if (exportados[caminho]) {
      const codigo = exportados[caminho]
        .map((n) => `export const ${n} = nextDeTeste.${n};`)
        .join("");
      return { url: `data:text/javascript,${encodeURIComponent(codigo)}`, shortCircuit: true };
    }
    // As ações importam "../lib/avisos", sem o ".js", como o Next.js aceita.
    const semExtensao = caminho.startsWith(".") && !/\.\w+$/.test(caminho);
    return seguir(semExtensao ? `${caminho}.js` : caminho, contexto);
  },
});

// Chama a ação e devolve o endereço para onde ela redirecionou, ou null.
export async function redirecionamentoDe(acao) {
  try {
    await acao();
    return null;
  } catch (erro) {
    if (erro instanceof Redirecionou) return erro.endereco;
    throw erro;
  }
}

export function formulario(campos) {
  const dados = new FormData();
  for (const [nome, valor] of Object.entries(campos)) dados.set(nome, valor);
  return dados;
}
