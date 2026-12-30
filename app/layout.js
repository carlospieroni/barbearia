import { Barlow, Barlow_Condensed, Source_Sans_3, Source_Serif_4 } from "next/font/google";
import { barbearia } from "../dados/barbearia";
import "./globals.css";

const moderna = Barlow({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--fonte-moderna",
  preload: false,
});
const modernaTitulo = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--fonte-moderna-titulo",
  preload: false,
});
const classica = Source_Sans_3({
  subsets: ["latin"],
  variable: "--fonte-classica",
  preload: false,
});
const classicaTitulo = Source_Serif_4({
  subsets: ["latin"],
  variable: "--fonte-classica-titulo",
  preload: false,
});
const letras = [moderna, modernaTitulo, classica, classicaTitulo]
  .map((letra) => letra.variable)
  .join(" ");

export const metadata = {
  title: barbearia.nome,
  description: `${barbearia.chamada} Veja os preços e agende na ${barbearia.nome}.`,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="pt-BR"
      className={letras}
      data-visual={barbearia.visual}
      data-scroll-behavior="smooth"
    >
      <body>{children}</body>
    </html>
  );
}
