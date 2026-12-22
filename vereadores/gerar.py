#!/usr/bin/env python3
"""Gera vereadores.js (aba "Vereadores") com os dados do sistema da Câmara de Lavras (SAPL).

Uso: python3 vereadores/gerar.py     (de qualquer pasta; só usa a biblioteca padrão e o curl)
Se algo falhar no meio, o vereadores.js antigo fica como estava.
"""
import collections, datetime, json, pathlib, re, subprocess, sys, time, unicodedata
from concurrent.futures import ThreadPoolExecutor

AQUI = pathlib.Path(__file__).resolve().parent
API = "https://sapl.lavras.mg.leg.br/api/"
SITE = "https://sapl.lavras.mg.leg.br/"
LEGISLATURA, INICIO = 187, "2025-01-01"          # 49ª legislatura (2025 a 2028)
HOJE = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=3)).date().isoformat()
CUR = json.loads((AQUI / "curadoria.json").read_text(encoding="utf-8"))

# ---------- leitura da API ----------
def baixar(caminho):
    for n in range(6):
        r = subprocess.run(["curl", "-sSf", "-m", "60", API + caminho], capture_output=True, text=True)
        try:
            return json.loads(r.stdout)
        except ValueError:
            time.sleep(1 + n)
    raise RuntimeError(f"SAPL não respondeu: {caminho} {r.stderr.strip()}")

def tudo(caminho, filtro=""):
    itens, pagina = [], 1
    while True:
        d = baixar(f"{caminho}/?page_size=100&page={pagina}&o=id{filtro}")   # sem ordem fixa, o SAPL repete e pula registros entre páginas
        itens += d["results"]
        if not d["pagination"]["next_page"]:
            unicos = len({x["id"] for x in itens})
            if unicos != d["pagination"]["total_entries"]:
                raise RuntimeError(f"{caminho}: vieram {unicos} de {d['pagination']['total_entries']} registros")
            return itens
        pagina += 1

anos = range(int(INICIO[:4]), int(HOJE[:4]) + 1)
pedidos = {
    "parlamentares": ("parlamentares/parlamentar",), "filiacoes": ("parlamentares/filiacao",), "partidos": ("parlamentares/partido",),
    "mandatos": ("parlamentares/mandato", f"&legislatura={LEGISLATURA}"), "mesas": ("parlamentares/mesadiretora",),
    "na_mesa": ("parlamentares/composicaomesa",), "cargos": ("parlamentares/cargomesa",), "afastamentos": ("parlamentares/tipoafastamento",),
    "comissoes": ("comissoes/comissao",), "periodos": ("comissoes/periodo",), "composicoes": ("comissoes/composicao",),
    "participacoes": ("comissoes/participacao",), "cargos_com": ("comissoes/cargocomissao",),
    "tipos": ("materia/tipomaterialegislativa",), "autores": ("base/autor",), "autorias": ("materia/autoria",), "anexadas": ("materia/anexada",),
    "votacoes": ("sessao/registrovotacao",), "votos": ("sessao/votoparlamentar",),
    **{f"materias{a}": ("materia/materialegislativa", f"&ano={a}") for a in anos},
    **{f"normas{a}": ("norma/normajuridica", f"&ano={a}") for a in anos},
}
with ThreadPoolExecutor(5) as ex:
    D = dict(zip(pedidos, ex.map(lambda p: tudo(*p), pedidos.values())))

por_id = lambda nome: {x["id"]: x for x in D[nome]}
sigla = {t["id"]: t["sigla"] for t in D["tipos"]}
materias = {m["id"]: m for a in anos for m in D[f"materias{a}"]}
normas = {}
for a in anos:
    for n in D[f"normas{a}"]:
        if n["materia"]:
            normas[n["materia"]] = n
tipo = lambda i: sigla[materias[i]["tipo"]]
PROJETOS = {"PLL", "PLCL", "ELO"}                 # projetos que vereador pode propor
DA_PREFEITA = {"PLE", "PLCE"}
EMENDAS = {"EPLE", "EPLL", "EPLCE", "EPLCL", "SubEm", "EPRE"}
ROTULO = {"PLL": "PL", "PLE": "PL do Executivo", "PLCL": "PL Complementar", "PLCE": "PL Complementar do Executivo", "ELO": "Emenda à Lei Orgânica"}

# ---------- textos ----------
def frase(ementa):
    t = " ".join((ementa or "").split()).strip("“”\" ")
    letras = [c for c in t if c.isalpha()]
    if letras and sum(c.isupper() for c in letras) / len(letras) > .6:
        t = t.capitalize()
        for nome in ("Lavras", "Minas Gerais", "Câmara Municipal", "Poder Executivo", "SUS"):
            t = re.sub(nome, nome, t, flags=re.I)
    t = re.sub(r",? e dá outras providências\.?$", "", t, flags=re.I)
    return t if len(t) <= 180 else t[:177].rsplit(" ", 1)[0] + "…"

titulo = lambda i: CUR["titulos"].get(str(i)) or frase(materias[i]["ementa"])
rotulo = lambda i: f"{ROTULO[tipo(i)]} {materias[i]['numero']}/{materias[i]['ano']}"
def no_genero(cargo, sexo):
    cargo = " ".join(cargo.split())
    if sexo == "F":
        for m, f in (("º Secretário", "ª Secretária"), ("º Tesoureiro", "ª Tesoureira"), ("Relator Suplente", "Relatora Suplente")):
            cargo = cargo.replace(m, f)
        cargo = re.sub(r"^Relator$", "Relatora", cargo)
    p, *resto = cargo.split(" ")
    return " ".join([p.capitalize() if p[0].isalpha() else p] + [x.lower() for x in resto]).replace("-Presidente", "-presidente")

# ---------- ligação entre substitutivo/veto e projeto ----------
principal, trocado_por = {}, collections.defaultdict(list)
for x in D["anexadas"]:
    p, f = x["materia_principal"], x["materia_anexada"]
    if p in materias and f in materias and tipo(f) in {"Subs", "VETO"} and not x["data_desanexacao"]:
        principal[f] = p
        if tipo(f) == "Subs":
            trocado_por[p].append(f)
achar = {(tipo(i), m["numero"], m["ano"]): i for i, m in materias.items()}
for i, m in materias.items():                    # veto sem anexo: lê o número do projeto na ementa
    if tipo(i) == "VETO" and i not in principal:
        r = re.search(r"Projeto de Lei do (Legislativo|Executivo) n\S*\s*0*(\d+)/(\d{4})", m["ementa"], re.I)
        if r:
            p = achar.get(("PLL" if r[1].lower().startswith("l") else "PLE", int(r[2]), int(r[3])))
            if p:
                principal[i] = p
for i, p in list(principal.items()):              # veto a um substitutivo: vale o projeto de origem
    if tipo(p) == "Subs" and p in principal:
        principal[i] = principal[p]
vetos = {p: v for v, p in principal.items() if tipo(v) == "VETO"}

# ---------- vereadores ----------
P, partidos, comissoes = por_id("parlamentares"), por_id("partidos"), por_id("comissoes")
cargos, cargos_com, periodos, composicoes = por_id("cargos"), por_id("cargos_com"), por_id("periodos"), por_id("composicoes")
vale = lambda ini, fim: ini <= HOJE and (not fim or fim >= HOJE)
mesa = next((m for m in D["mesas"] if vale(m["data_inicio"], m["data_fim"])), None)
na_mesa = {c["parlamentar"]: cargos[c["cargo"]]["descricao"] for c in D["na_mesa"] if mesa and c["mesa_diretora"] == mesa["id"]}
nova = CUR.get("mesa_nova") or {}
if nova and nova["inicio"] <= HOJE < nova["inicio"][:4] + "-12-32" and not (mesa and mesa["data_inicio"][:4] == nova["inicio"][:4]):
    na_mesa = {int(k): v for k, v in nova["cargos"].items()}      # já tomou posse, mas o SAPL ainda não mostra
futuro = {int(k): v for k, v in nova["cargos"].items()} if nova and nova["inicio"] > HOJE else {}

ultima = {}                                       # composição em vigor de cada comissão
for c in D["composicoes"]:
    p = periodos[c["periodo"]]
    if vale(p["data_inicio"], p["data_fim"]) and comissoes[c["comissao"]]["ativa"]:
        if c["comissao"] not in ultima or p["data_inicio"] > periodos[ultima[c["comissao"]]["periodo"]]["data_inicio"]:
            ultima[c["comissao"]] = c
vigentes = {c["id"]: c["comissao"] for c in ultima.values()}
ORDEM = {"Presidente": 0, "Relator": 1, "Membro": 2, "Suplente": 3}
em_comissao = collections.defaultdict(dict)
for p in D["participacoes"]:
    if p["composicao"] in vigentes and not p["data_desligamento"]:
        c = comissoes[vigentes[p["composicao"]]]
        nome = re.sub(r"\s+", " ", c["nome"]).strip(" .")
        nome = re.sub(r"^CEA - ", "", nome)
        em_comissao[p["parlamentar"]][nome] = cargos_com[p["cargo"]]["nome"] if "nome" in cargos_com[p["cargo"]] else cargos_com[p["cargo"]]["__str__"]

de_autor = {a["id"]: a["object_id"] for a in D["autores"] if a["tipo"] == 1}
autoria, assinam = collections.defaultdict(dict), collections.defaultdict(dict)
for a in D["autorias"]:
    v, m = de_autor.get(a["autor"]), a["materia"]
    if v and m in materias:
        autoria[v][m] = autoria[v].get(m, False) or a["primeiro_autor"]
        assinam[m][v] = autoria[v][m]

# ---------- situação dos projetos de vereadores ----------
meus = sorted({m for v in autoria.values() for m in v if tipo(m) in PROJETOS})
def lei(i):
    for x in [i, *trocado_por[i]]:
        if x in normas:
            return normas[x]
def situacao(i):
    n = lei(i)
    if n:
        nome = re.match(r"(.+? nº [\d.]+)", n["__str__"])
        ano = str(n["ano"])
        return "lei", f"Virou {nome[1].replace('Lei Ordinária', 'Lei')}, de {ano}", f"{SITE}norma/{n['id']}"
    t = sorted(baixar(f"materia/tramitacao/?materia={i}&page_size=100")["results"], key=lambda x: (x["data_tramitacao"], x["id"]))
    st = [x["__str__"].split("|")[1].strip() for x in t]
    fim, juntos = (st[-1] if st else ""), " / ".join(st).lower()
    if "retirada pelo autor" in juntos or "retirado (a) pelo autor" in juntos: return "fora", "Retirado por quem propôs", ""
    if "rejeitada pelo plenário" in juntos: return "fora", "Rejeitado em plenário", ""
    if i in vetos and "arquivad" in fim.lower(): return "fora", "Vetado pela prefeita; o veto foi mantido", ""
    if "arquivad" in fim.lower(): return "fora", "Arquivado", ""
    if "sobrestada" in fim.lower(): return "and", "Suspenso por decisão do plenário", ""
    if "vista" in fim.lower(): return "and", "Em tramitação, com pedido de vista", ""
    if "aprovada" in fim.lower() or "sanção" in fim.lower(): return "and", "Aprovado, à espera das próximas etapas", ""
    return "and", "Em tramitação", ""
with ThreadPoolExecutor(5) as ex:
    sit = dict(zip(meus, ex.map(situacao, meus)))
projetos = {i: {"r": rotulo(i), "t": titulo(i), "d": materias[i]["data_apresentacao"], "s": sit[i][0], "st": sit[i][1],
                **({"lei": sit[i][2]} if sit[i][2] else {}), "n": len(assinam[i])} for i in meus}

# ---------- votações nominais de projetos de lei e vetos ----------
votos = collections.defaultdict(dict)
for v in D["votos"]:
    votos[v["votacao"]][v["parlamentar"]] = v["voto"]
LETRA = {"Sim": "S", "Não": "N", "Abstenção": "A", "Não Votou": "X"}
regs = collections.defaultdict(list)
for r in D["votacoes"]:
    if r["data_hora"] and r["data_hora"] >= INICIO and r["materia"] in materias and r["tipo_resultado_votacao"] in (1, 2, 3):
        if re.search(r"parecer.*(derrubado|rejeitado|aprovado|mantido)", r["observacao"] or "", re.I | re.S):
            continue                              # votação do parecer de uma comissão, não do projeto
        i = r["materia"]
        alvo = principal.get(i, i) if tipo(i) == "Subs" else i
        if tipo(alvo) in PROJETOS | DA_PREFEITA | {"VETO"}:
            regs[alvo].append(r)
votacoes, sem_nome = [], 0
for i, rs in regs.items():
    nominais = [r for r in rs if votos[r["id"]]]
    if not nominais:
        sem_nome += 1
        continue
    r = max(nominais, key=lambda r: r["data_hora"])       # a votação mais recente com nome a nome
    veto = tipo(i) == "VETO"
    p = principal.get(i) if veto else i
    s, n, a = r["numero_votos_sim"], r["numero_votos_nao"], r["numero_abstencoes"]
    if veto:
        res = "Veto derrubado" if n >= 9 else "Veto mantido"      # derrubar exige 9 dos 17 votos
    else:
        res = "Rejeitado" if r["tipo_resultado_votacao"] == 2 else "Aprovado"
    parcial = veto and "parcial" in materias[i]["ementa"].lower()
    votacoes.append({"id": i, "veto": veto, "r": f"Veto {'parcial ' if parcial else ''}ao {rotulo(p)}" if p and veto else rotulo(i) if not veto else materias[i]["__str__"],
                     "t": titulo(p) if p else frase(materias[i]["ementa"]), "d": r["data_hora"][:10], "res": res,
                     "pl": f"{s} a {n}" + (f", com {a} {'abstenção' if a == 1 else 'abstenções'}" if a else ""),
                     "pref": tipo(i) in DA_PREFEITA, "v": {str(k): LETRA[x] for k, x in votos[r["id"]].items()}})
votacoes.sort(key=lambda x: (x["d"], x["id"]), reverse=True)

# ---------- perfis ----------
perfis = []
for m in D["mandatos"]:
    if not vale(m["data_inicio_mandato"], m["data_fim_mandato"]):
        continue
    k = m["parlamentar"]; q = P[k]
    fil = max((f for f in D["filiacoes"] if f["parlamentar"] == k and not f["data_desfiliacao"]), key=lambda f: f["data"], default=None)
    fora = m["tipo_afastamento"]
    # Só o afastamento para cargo no Executivo é detalhado; nos demais o site diz apenas "afastado".
    estado = "" if not fora else "Licenciado para exercer função na Prefeitura" if fora == 7 else "Afastado do mandato"
    foto = AQUI / "fotos" / f"{k}.jpg"
    if not foto.exists() and q["fotografia"]:
        subprocess.run(["curl", "-sSf", "-m", "60", "-o", str(foto), q["fotografia"].replace("http://", "https://")])
    conta = collections.Counter("ind" if tipo(x) == "IND" else "moc" if tipo(x) == "MOC" else "eme" if tipo(x) in EMENDAS else "" for x in autoria[k])
    perfis.append({"id": k, "nome": CUR["nomes"].get(str(k), q["nome_parlamentar"]), "completo": q["nome_completo"], "sexo": q["sexo"],
        "partido": partidos[fil["partido"]]["sigla"] if fil else "", "partidoNome": partidos[fil["partido"]]["nome"] if fil else "",
        "foto": f"vereadores/fotos/{k}.jpg" if foto.exists() else "", "url": f"{SITE}parlamentar/{k}", "bio": CUR["bios"].get(str(k), ""),
        "ativo": not fora, "estado": estado, "suplente": not m["titular"], "desde": m["data_inicio_mandato"],
        "mesa": no_genero(na_mesa[k], q["sexo"]) if k in na_mesa else "", "mesaNova": no_genero(futuro[k], q["sexo"]) if k in futuro else "",
        "comissoes": sorted(([no_genero(c, q["sexo"]), n] for n, c in em_comissao[k].items()), key=lambda x: (ORDEM.get(x[0].replace("Relatora", "Relator"), 9), x[1])),
        "autor": sorted((i for i in autoria[k] if tipo(i) in PROJETOS), key=lambda i: (projetos[i]["d"], i), reverse=True),
        "outras": {x: conta[x] for x in ("eme", "ind", "moc")}})
perfis.sort(key=lambda p: unicodedata.normalize("NFD", p["nome"]).encode("ascii", "ignore").lower())

# ---------- conferência e gravação ----------
erros = []
if len([p for p in perfis if p["ativo"]]) != 17: erros.append(f"{len([p for p in perfis if p['ativo']])} vereadores em exercício (a Câmara tem 17)")
if len(votacoes) < 40: erros.append(f"só {len(votacoes)} votações nominais")
if len(projetos) < 100: erros.append(f"só {len(projetos)} projetos")
if erros:
    sys.exit("vereadores.js NÃO foi atualizado: " + "; ".join(erros))
dados = {"atualizado": HOJE, "mesaNova": nova.get("inicio", "") if futuro else "", "mesaNovaFonte": nova.get("fonte", "") if futuro else "",
         "semNome": sem_nome, "perfis": perfis, "projetos": projetos, "votacoes": votacoes}
linhas = ",\n".join(f"{json.dumps(k)}:" + (("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in v) + "\n]") if isinstance(v, list)
    else json.dumps(v, ensure_ascii=False, separators=(",", ":"))) for k, v in dados.items())
(AQUI.parent / "vereadores.js").write_text("/* Gerado por vereadores/gerar.py com dados do SAPL da Câmara de Lavras. Não edite à mão. */\nconst PERFIS = {\n" + linhas + "\n};\n", encoding="utf-8")
print(f"vereadores.js: {len(perfis)} perfis, {len(projetos)} projetos, {len(votacoes)} votações nominais, {sem_nome} sem registro nominal.")
faltam = [f"{i} ({rotulo(i)}): {materias[i]['ementa'][:140]}" for i in {*projetos, *(v["id"] for v in votacoes if not v["veto"])} if str(i) not in CUR["titulos"]]
print("Sem título simples em curadoria.json:", *(faltam or ["nenhum"]), sep="\n  ")
