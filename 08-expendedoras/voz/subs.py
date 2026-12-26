# Subtítulos del reel 08 desde palabras.json (Whisper medium): corrige palabras, une cifras y resalta las claves con <em>.
import json, re
W = json.load(open("palabras.json"))
toks = [{"text": w["text"], "start": w["start"], "end": w["end"]} for w in W]
# puntuación tomada del guion (texto.txt) alineando palabras: Whisper medium casi no puntúa
import difflib, unicodedata
def nz(x): return re.sub(r"[^a-z0-9ñ]", "", "".join(c for c in unicodedata.normalize("NFD", x.lower()) if unicodedata.category(c) != "Mn"))
S = open("texto.txt").read().split()
sm = difflib.SequenceMatcher(None, [nz(t["text"]) for t in toks], [nz(x) for x in S], autojunk=False)
for op, a1, a2, b1, b2 in sm.get_opcodes():
    if op == "equal":
        for k in range(a2 - a1): toks[a1 + k]["p"] = re.search(r"[.,:?…]*$", S[b1 + k]).group().replace("...", "…")
    elif op == "replace" and a2 > a1:
        toks[a2 - 1]["p"] = re.search(r"[.,:?…]*$", S[b2 - 1]).group().replace("...", "…")
# 1) secuencias de varias palabras → una (se queda con el inicio de la primera)
SEQ = [(["53", "mil"], "<em>53.000</em>"), (["24", "horas"], "<em>24 horas</em>"), (["ocho", "meses"], "<em>8 meses</em>"),
       (["10", "mil", "dólares"], "<em>US$10.000</em>"), (["16", "millones", "y", "medio", "de", "pesos"], "<em>$16,5 millones</em>"),
       (["te", "embuestran"], "te muestran"), (["hay", "en", "compra"], "alguien compra"), (["4000", "pesos"], "<em>$4.000</em>"), (["2200"], "<em>$2.200</em>"),
       (["400"], "<em>$400</em>"), (["160"], "<em>$160</em>"), (["1200", "pesos"], "<em>$1.200</em>"), (["78", "veces"], "<em>78 veces</em>"),
       (["18", "minutos"], "<em>18 minutos</em>"), (["70", "u", "80"], "<em>70 u 80</em>"), (["25", "por", "día"], "<em>25</em> por día"),
       (["tres", "millones"], "<em>$3 millones</em>"), (["700", "mil"], "<em>$700.000</em>"), (["16", "millones"], "<em>$16 millones</em>"),
       (["casi", "dos", "años"], "casi <em>2 años</em>"), (["10", "ventas"], "<em>10</em> ventas"), (["seis", "años", "y", "medio"], "<em>6 años y medio</em>"),
       (["1250", "dólares"], "<em>US$1.250</em>"), (["300", "mil"], "<em>$300.000</em>"), (["queda", "vos"], "queda a vos."), (["piebre"], "fiebre"),
       (["ganas", "seguro"], "gana seguro"), (["ganas", "sólo"], "gana solo"), (["por", "días", "en"], "por día hacen"), (["media", "hora"], "<em>media hora</em>"),
       (["un", "año"], "<em>un año</em>"), (["mitad"], "<em>mitad</em>"), (["palas"], "<em>palas</em>"), (["río"], "<em>río</em>")]
FIX = {"tardas": "tardás", "pones": "ponés", "recuperas": "recuperás", "preguntarle": "preguntale", "compra": "comprá", "coméntalo": "Comentalo.", "ésta": "esta.",
       "china": "China", "conseguí": "conseguí", "Mercado": "Mercado"}
out, i = [], 0
while i < len(toks):
    for pat, rep in SEQ:
        if [t["text"].lower().strip(".,?¿:") for t in toks[i:i + len(pat)]] == [p.lower() for p in pat]:
            out.append({"text": rep, "start": toks[i]["start"], "end": toks[i + len(pat) - 1]["end"], "p": toks[i + len(pat) - 1].get("p", "")}); i += len(pat); break
    else:
        t = dict(toks[i]); t["text"] = FIX.get(t["text"], t["text"]); out.append(t); i += 1
# «compra» solo lleva tilde en «después comprá la máquina»
for k, t in enumerate(out):
    if t["text"] == "comprá" and not (k and out[k - 1]["text"].startswith("después")): t["text"] = "compra"
for t in out:
    t["text"] = re.sub(r"[.,:?¿]+$", "", t["text"]); p = t.get("p", "")
    if p: t["text"] += p
cap = True
for t in out:
    if cap and t["text"][:1].isalpha(): t["text"] = t["text"][0].upper() + t["text"][1:]
    elif cap and t["text"].startswith("<em>"): pass
    cap = bool(re.search(r"[.?:]$", t["text"])) and not t["text"].endswith(":")
# preguntas: «¿» al inicio de la frase que termina en «?»
for k, t in enumerate(out):
    if t["text"].endswith("?"):
        j = k
        while j > 0 and not re.search(r"[.?:,]$", out[j - 1]["text"]): j -= 1
        if not out[j]["text"].startswith("¿"): out[j]["text"] = "¿" + out[j]["text"]
# 2) puntuación a partir del guion (Whisper medium sin puntuación): cierres de frase por pausas y palabras clave
FIN = {"kioscos", "esto", "meses", "pesos", "empleados", "alquiler", "nunca", "perfecto", "muestran", "mayorista", "pusiste", "más", "día", "minutos", "tarde", "mañana", "enero", "días",
       "yo", "puntos", "promedio", "caso", "hora", "años", "sí", "máquina", "dólares", "no", "máquinas", "lugar", "mes", "oro", "río", "revés", "hambre", "terminal", "firmar", "clientes", "suyas", "una"}
SUB, cur = [], []
def cerrar():
    global cur
    if cur: SUB.append([round(cur[0]["start"] - 0.05, 2), " ".join(t["text"] for t in cur)]); cur = []
for k, t in enumerate(out):
    if cur and (len(cur) >= 4 or t["start"] - cur[-1]["end"] > 0.45): cerrar()
    cur.append(t)
    sig = out[k + 1]["start"] if k + 1 < len(out) else 1e9
    if re.search(r"[.?:…]$", t["text"]) or (re.search(r",$", t["text"]) and len(cur) >= 2): cerrar()
cerrar()
json.dump(SUB, open("../video/assets/subtitulos.json", "w"), ensure_ascii=False, indent=0)
for s in SUB: print(s)
