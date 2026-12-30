// Privacidade e termos de uso. O texto fica em dados/pt/documentos.json e dados/en/documentos.json.
import { identidade } from "../base/api";
import { apagarTudo } from "../base/armazem";
import { TEXTOS } from "../base/dados";
import { el, porId } from "../base/dom";
import { t } from "../base/idioma";
import type { Tela } from "../base/navegacao";
import { SITE } from "../base/site";
import { perguntar } from "../pecas/janela";

const paraTela = (tela: Tela, nome: string) => el("a", { href: `#/${tela}` }, nome);
const paraFora = (href: string, nome: string) => el("a", { href, rel: "noopener" }, nome);
const LIGACOES: Record<string, () => HTMLElement> = {
  ranking: () => paraTela("ranking", t.paginas.ranking),
  privacidade: () => paraTela("privacidade", t.paginas.privacidade),
  termos: () => paraTela("termos", t.paginas.termos),
  contato: () => paraFora(SITE.contato, t.rodape.contato),
  codigo: () => paraFora(SITE.repositorio, t.rodape.repositorio),
};

/** Troca {ranking}, {contato} e os outros nomes entre chaves por um link. O resto entra como texto. */
export const comLigacoes = (texto: string): (string | HTMLElement)[] =>
  texto.split(/\{(\w+)\}/).map((pedaco, i) => (i % 2 ? (LIGACOES[pedaco]?.() ?? pedaco) : pedaco));

function apagarDaqui(): HTMLElement {
  const botao = el("button", { classe: "botao claro", id: "apagar-local" }, t.documentos.apagarLocal);
  botao.onclick = async () => {
    const eu = identidade();
    const certeza = await perguntar({
      titulo: t.documentos.apagarTitulo,
      texto: eu ? t.documentos.apagarComApelido(eu.apelido) : t.documentos.apagarTexto,
      sim: t.documentos.apagarSim,
      nao: t.documentos.apagarNao,
    });
    if (!certeza) return;
    apagarTudo();
    location.reload(); // o que já estava na memória da página também precisa sumir
  };
  return botao;
}

export function desenharDocumento(qual: "privacidade" | "termos") {
  const { titulo, data, resumo, partes } = TEXTOS.documentos[qual];
  porId(qual).replaceChildren(
    el(
      "article",
      { classe: "documento" },
      el("h1", {}, titulo),
      el("p", { classe: "apoio" }, data),
      el("p", { classe: "documento-resumo" }, resumo),
      partes.map(([nome, blocos]) =>
        el(
          "section",
          {},
          el("h2", {}, nome),
          blocos.map((bloco) =>
            typeof bloco === "string"
              ? el("p", {}, comLigacoes(bloco))
              : el(
                  "ul",
                  {},
                  bloco.map((item) => el("li", {}, comLigacoes(item))),
                ),
          ),
        ),
      ),
      qual === "privacidade" && apagarDaqui(),
    ),
  );
}
