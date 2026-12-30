# Visual do site

O visual em uso é o preto e branco. O vinho continua pronto, para outro cliente. Para trocar, mude a linha `visual` em `dados/barbearia.js`:

- `"preto-e-branco"`: letra Barlow, com títulos em Barlow Condensed. As fotos dão a cor da página.
- `"vinho"`: letra Source Sans 3, com títulos em Source Serif 4. É mais clássico.

## Onde mudar

- **Textos e fotos da página inicial:** `dados/apresentacao.js` (capa, frase de cada serviço, retratos dos barbeiros e ambiente).
- **Endereço, WhatsApp, Instagram e mapa:** `dados/barbearia.js`. O que ficar vazio (`""`) não aparece no site.
- **Cores:** começo de `app/globals.css`. Para criar um terceiro visual, copie o bloco `[data-visual="vinho"]` e troque o nome.
- **Letras:** `app/layout.js`.
- **Organização da página inicial:** `app/page.js` e `app/inicio.css`.

## Movimento ao rolar a tela

Fica no fim de `app/inicio.css`. É só CSS, com `animation-timeline`:

- **afundar:** a foto da capa desce mais devagar que o texto.
- **abrir:** as fotos dos cortes, dos barbeiros e do ambiente se abrem ao entrar na tela.
- **deslizar:** a imagem se move dentro do quadro enquanto a página rola.

Quem ativou "reduzir movimento" no computador ou no celular vê a página parada. Navegadores antigos também mostram tudo, sem o movimento.

Guia para estudar: https://webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/

## O que evitar

Preto com dourado, cartões iguais com sombra, cantos muito arredondados, degradês de cor, movimento em todos os textos e frases que serviriam para qualquer empresa. Também não invente avaliações de clientes: peça as verdadeiras à barbearia.
