import type { Textos, TextosLongos } from "../../tipos";
import ceu from "./ceu.json";
import documentos from "./documentos.json";
import duplas from "./duplas.json";
import familias from "./familias.json";
import fontes from "./fontes.json";
import guia from "./guia.json";
import paises from "./paises.json";
import perguntas from "./perguntas.json";

export default { ceu, documentos, duplas, familias, fontes, guia, paises, perguntas } as unknown as Omit<Textos, keyof TextosLongos>;
