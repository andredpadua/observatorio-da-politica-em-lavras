# Observatório da Política em Lavras

Página pública e diária sobre a política de Lavras (MG): Câmara e como vota cada vereador, Prefeitura, compras e dinheiro público, demandas dos bairros e agenda. Por @andredpadua.

Endereço: https://andredpadua.github.io/observatorio-da-politica-em-lavras/

Irmão do [Observatório da Política Mineira](https://andredpadua.github.io/observatorio-de-minas-gerais/).

A aba Vereadores lê o arquivo `vereadores.js`, gerado por `python3 vereadores/gerar.py` a partir do sistema da Câmara (SAPL). Nomes curtos, biografias e títulos simples dos projetos ficam em `vereadores/curadoria.json`.

A página `feed.html` é uma prévia do visual de rede social: abre o `index.html` do dia e aplica por cima a pasta `feed/`. Para adotar esse visual no site, basta pôr a classe `rs` no `<html>` do `index.html` e carregar `feed/feed.css` no fim do `<head>` e `feed/feed.js` (com `defer`) no fim do `<body>`.
