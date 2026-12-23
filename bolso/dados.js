/* No seu bolso, Lavras. Atualize só com fonte conferida.
   numeros: valor em vigor de cada conta, com a data em "periodo". agenda: data "AAAA-MM-DD" ou "AAAA-MM" (sem dia marcado).
   noticias: só as que NÃO estão em EDICOES (as de lá entram sozinhas); mesmo formato dos itens das edições. */
const BOLSO = {
 "lead": "Ônibus, IPTU, água e combustível na cidade, e o que muda em 2027.",
 "numeros": [
  {"rotulo": "Passagem de ônibus", "valor": "R$ 5", "detalhe": "O subsídio aprovado pela Câmara segurou a tarifa durante todo o ano de 2026.", "fonte": "Câmara de Lavras", "url": "https://www.lavras.mg.leg.br/institucional/noticias/camara-aprova-subsidio-e-garante-tarifa-de-onibus-em-r-5-00-para-2026", "periodo": "Até 31/12/2026"},
  {"rotulo": "Desconto no IPTU à vista", "valor": "até 10%", "detalhe": "Foi a regra de 2026: 5% pela cota única e mais 5% para quem terminou o ano sem dívida com a Prefeitura. O prazo foi 10 de março.", "fonte": "Jornal de Lavras", "url": "https://jornaldelavras.com.br/index.php?c=37550&catn=1&p=10&tc=4", "periodo": "IPTU 2026"},
  {"rotulo": "Reajuste da conta de água", "valor": "7,74%", "detalhe": "Aumento médio de água e esgoto da Copasa a partir de 22 de janeiro. A inflação do período foi de 4,04%.", "fonte": "Arsae-MG", "url": "https://www.arsae.mg.gov.br/wp-content/uploads/2026/09/243_2026_aprova_reajuste_anual_copasa_2026_2027.pdf", "periodo": "A partir de 22/1/2027"},
  {"rotulo": "Desconto prometido na água", "valor": "7,5%", "detalhe": "Diferença em relação à tarifa da Copasa, segundo a Prefeitura, quando o novo consórcio assumir o serviço.", "fonte": "O Fator", "url": "https://ofator.com.br/informacao/comissao-da-prefeitura-de-lavras-da-aval-para-contratacao-de-nova-concessionaria-de-saneamento/", "periodo": "Sem data para começar"},
  {"rotulo": "Gasolina comum, o litro", "valor": "R$ 6,22", "detalhe": "Preço médio em 10 postos, de R$ 5,78 a R$ 6,39. O etanol sai em média por R$ 4,47.", "fonte": "ANP, via Atlas Público", "url": "https://atlaspublico.com.br/infograficos/precos-do-combustivel/mg/lavras", "periodo": "17/12/2026"}
 ],
 "agenda": [
  {"data": "2026-12-31", "rotulo": "31 dez 2026", "evento": "Termina o ano coberto pelo subsídio que mantém a passagem de ônibus em R$ 5.", "fonte": "Câmara de Lavras", "url": "https://www.lavras.mg.leg.br/institucional/noticias/camara-aprova-subsidio-e-garante-tarifa-de-onibus-em-r-5-00-para-2026"},
  {"data": "2027-01-04", "rotulo": "4 jan 2027", "evento": "Bancos começam a aceitar o pagamento do IPVA 2027.", "fonte": "SEF-MG", "url": "https://www.fazenda.mg.gov.br/noticias/2026/2026.12.15_IPVA_2027/"},
  {"data": "2027-01-22", "rotulo": "22 jan 2027", "evento": "Conta de água e esgoto da Copasa sobe 7,74%, em média.", "fonte": "Arsae-MG", "url": "https://www.arsae.mg.gov.br/wp-content/uploads/2026/09/243_2026_aprova_reajuste_anual_copasa_2026_2027.pdf"},
  {"data": "2027-02-15", "rotulo": "15 fev 2027", "evento": "Começam os vencimentos do IPVA 2027, pelo final da placa, em cota única ou três parcelas.", "fonte": "SEF-MG", "url": "https://www.fazenda.mg.gov.br/noticias/2026/2026.12.15_IPVA_2027/"}
 ],
 "noticias": [
  {"tag": "Tarifas", "titulo": "Conta da Copasa sobe 7,74% em janeiro", "resumo": "O reajuste médio de água e esgoto foi aprovado pela agência reguladora do estado e vale a partir do dia 22.", "angulo": "O aumento é quase o dobro da inflação de 4,04% usada no cálculo. Incentivos e compensações explicam a diferença.", "fonte": "Diário do Comércio", "url": "https://diariodocomercio.com.br/economia/reajuste-tarifario-copasa-2027/", "data": "2026-12-22"}
 ]
};
