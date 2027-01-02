/* No seu bolso, Lavras. Atualize só com fonte conferida.
   numeros: valor em vigor de cada conta, com a data em "periodo". agenda: data "AAAA-MM-DD" ou "AAAA-MM" (sem dia marcado).
   noticias: só as que NÃO estão em EDICOES (as de lá entram sozinhas); mesmo formato dos itens das edições. */
const BOLSO = {
 "lead": "Ônibus, IPTU, água e combustível na cidade, e o que muda em 2027.",
 "numeros": [
  {"rotulo": "Passagem de ônibus", "valor": "R$ 5", "detalhe": "A Lei 4.938 mantém esse valor para o passageiro, e a Prefeitura paga a diferença à empresa. O orçamento de 2027 reserva R$ 1,8 milhão para o subsídio.", "fonte": "Câmara de Lavras (Lei 5.022/2026)", "url": "https://sapl.lavras.mg.leg.br/norma/9406", "periodo": "Orçamento de 2027"},
  {"rotulo": "Reajuste do IPTU", "valor": "4,30%", "detalhe": "Correção do valor dos imóveis usado no cálculo. Um imposto de R$ 1.000 passa a R$ 1.043 antes dos descontos.", "fonte": "Lavras 24 Horas, com o Decreto 19.496", "url": "https://lavras24horas.com.br/portal/sem-aprovacao-da-nova-planta-de-valores-lavras-tera-correcao-de-4-30-na-base-de-calculo-do-iptu-em-2027/", "periodo": "IPTU 2027"},
  {"rotulo": "Desconto no IPTU à vista", "valor": "até 10%", "detalhe": "São 5% pela cota única até 10 de março e mais 5% para quem terminou 2026 sem dívida com o município. Sem desconto, dá para dividir em até dez parcelas.", "fonte": "Lavras 24 Horas, com o Decreto 19.496", "url": "https://lavras24horas.com.br/portal/sem-aprovacao-da-nova-planta-de-valores-lavras-tera-correcao-de-4-30-na-base-de-calculo-do-iptu-em-2027/", "periodo": "IPTU 2027"},
  {"rotulo": "Reajuste da conta de água", "valor": "7,74%", "detalhe": "Aumento médio de água e esgoto da Copasa a partir de 22 de janeiro. A inflação do período foi de 4,04%.", "fonte": "Arsae-MG", "url": "https://www.arsae.mg.gov.br/wp-content/uploads/2026/09/243_2026_aprova_reajuste_anual_copasa_2026_2027.pdf", "periodo": "A partir de 22/1/2027"},
  {"rotulo": "Desconto prometido na água", "valor": "7,5%", "detalhe": "Diferença em relação à tarifa da Copasa, segundo a Prefeitura, quando o novo consórcio assumir o serviço, o que depende do pagamento da indenização à Copasa.", "fonte": "O Fator", "url": "https://ofator.com.br/informacao/comissao-da-prefeitura-de-lavras-da-aval-para-contratacao-de-nova-concessionaria-de-saneamento/", "periodo": "Sem data para começar"},
  {"rotulo": "Gasolina comum, o litro", "valor": "R$ 6,22", "detalhe": "Preço médio em 10 postos, de R$ 5,78 a R$ 6,39. O etanol sai em média por R$ 4,47.", "fonte": "ANP, via Atlas Público", "url": "https://atlaspublico.com.br/infograficos/precos-do-combustivel/mg/lavras", "periodo": "17/12/2026"}
 ],
 "agenda": [
  {"data": "2026-12-31", "rotulo": "31 dez 2026", "evento": "Termina o ano coberto pelo subsídio que mantém a passagem de ônibus em R$ 5.", "fonte": "Câmara de Lavras", "url": "https://www.lavras.mg.leg.br/institucional/noticias/camara-aprova-subsidio-e-garante-tarifa-de-onibus-em-r-5-00-para-2026"},
  {"data": "2027-01-04", "rotulo": "4 jan 2027", "evento": "Bancos começam a aceitar o pagamento do IPVA 2027.", "fonte": "SEF-MG", "url": "https://www.fazenda.mg.gov.br/noticias/2026/2026.12.15_IPVA_2027/"},
  {"data": "2027-01-22", "rotulo": "22 jan 2027", "evento": "Conta de água e esgoto da Copasa sobe 7,74%, em média.", "fonte": "Arsae-MG", "url": "https://www.arsae.mg.gov.br/wp-content/uploads/2026/09/243_2026_aprova_reajuste_anual_copasa_2026_2027.pdf"},
  {"data": "2027-02-15", "rotulo": "15 fev 2027", "evento": "Começam os vencimentos do IPVA 2027, pelo final da placa, em cota única ou três parcelas.", "fonte": "SEF-MG", "url": "https://www.fazenda.mg.gov.br/noticias/2026/2026.12.15_IPVA_2027/"},
  {"data": "2027-03-10", "rotulo": "10 mar 2027", "evento": "Vence o IPTU à vista, com até 10% de desconto, ou a primeira de até dez parcelas.", "fonte": "Lavras 24 Horas, com o Decreto 19.496", "url": "https://lavras24horas.com.br/portal/sem-aprovacao-da-nova-planta-de-valores-lavras-tera-correcao-de-4-30-na-base-de-calculo-do-iptu-em-2027/"}
 ],
 "noticias": []
};
