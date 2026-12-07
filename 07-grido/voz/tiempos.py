# Marcas de tiempo del reel 07 a partir de palabras.json (Whisper medium sobre voz.wav ya apretada)
import json, re, unicodedata
W = json.load(open("palabras.json"))
def norm(s):
    s = ''.join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", s)
toks = [norm(w["text"]) for w in W]
K = [("pregunta","pero la pregunta"),("cap1","1 lo que"),("necesitas","para abrir"),("porcentaje","grido no te cobra"),("enHelado","te cobra en helado"),("vendas","vendas o no"),
("compras","y todo el helado"),("precio","y lo vendes"),("cap2","2 un mes"),("tomemos","tomemos un"),("kilos","casi 2"),("iva","primero el iva"),("helado","el helado que"),("canon","y el canon"),
("empleados","tres empleados"),("alquiler","alquiler la luz"),("luzF","la luz de"),("contador","contador alarma"),("iibb","ingresos brutos"),("posnet","el posnet"),("quedan","te quedan casi"),("unMes","en un solo"),
("cap3","3 llega"),("noIgual","el helado no"),("julio","en julio el"),("dosEmp","ya bajaste"),("peroAlq","pero el alquiler"),("freezers","los freezers siguen"),("kilosTamb","y los 45"),
("dosM","te quedan 2"),("empleado","lo mismo que"),("todoDia","y vos estas"),("siVende","y si ese"),("v18","18 millones"),("v16","16"),("v15","15"),("porque","por que porque"),("cien","de cada 100"),
("cuarentaSeis","te quedan 46"),("siete","y con eso"),("entonces","entonces por que"),("porAnio","porque la cuenta se hace"),("sumando","sumando todo"),("cuatro","4 por mes"),("recuperas","recupieras"),
("fijate","y fijate esto"),("mil","hay 2"),("tiene2","tiene dos"),("dosLoc","dos locales"),("antes","antes de firmar"),("c1","a cuanto te"),("c2","cuantos kilos vendio"),("c3","y cuanto vale"),
("despues","despues"),("gastos","tu gasto"),("minimo","ese es el minimo"),("abririas","abririas un"),("seguime","seguime para")]
i = 0; T = {"gancho": 0.0}
for k, f in K:
    f = f.split()
    while i < len(toks) and toks[i:i + len(f)] != f: i += 1
    if i >= len(toks): raise SystemExit("no encuentro " + k)
    T[k] = W[i]["start"]
T["fin"] = round(W[-1]["end"] + 0.6, 2)
json.dump(T, open("tiempos.json", "w"), indent=0)
open("../video/assets/tiempos.js", "w").write("// generado por voz/tiempos.py — no editar a mano\nexport const T = " + json.dumps(T) + ";\n")
print(T)
