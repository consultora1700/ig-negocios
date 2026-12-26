# Marcas de tiempo del reel 08 a partir de palabras.json (Whisper medium sobre voz.wav ya apretada)
import json, re, unicodedata
W = json.load(open("palabras.json"))
def norm(s):
    s = ''.join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", s)
toks = [norm(w["text"]) for w in W]
K = [("mientras", "y mientras tanto"), ("unaMaq", "una maquina que vende"), ("ocho", "se paga en ocho"),
("sale", "la maquina sale"), ("dieciseis", "16 millones y medio"), ("noEmp", "no tiene empleados"), ("noAlq", "no tiene alquiler"), ("noCierra", "no cierra nunca"),
("suena", "suena perfecto"), ("hagamos", "hagamos la cuenta"),
("cobra", "cada vez que"), ("c4000", "unos 4000"), ("merc", "pero 2200"), ("lugar", "400 se lo"), ("mp", "y mercado pago"), ("quedan1200", "de cada venta"), ("pagar", "y con eso hay"),
("entonces", "entonces cuanto"), ("v78", "78 veces"), ("cada18", "una venta cada 18"), ("tarde", "a las tres de la tarde"), ("manana", "a las tres de la manana"), ("domingo", "un domingo"), ("todos", "todos los dias"),
("invente", "y ese numero"), ("empresa", "es el que da"), ("v7080", "70 u 80"), ("osea", "o sea los"), ("mejor", "son el mejor caso"),
("normal", "una maquina en un lugar"), ("v25", "25 por dia"), ("factura", "factura tres"), ("te700", "te quedan 700"), ("recuperar", "para recuperar"), ("dosAnios", "casi dos anos"),
("mal", "y si la pones"), ("v10", "10 ventas por dia"), ("seis", "seis anos y medio"),
("dos", "pero en este negocio"), ("primero", "el primero es"), ("china", "una parecida en china"), ("elCobra", "el cobra el dia"), ("nota", "y en la nota"), ("tambien", "tambien vende maquinas"),
("segundo", "el segundo es"), ("noPone", "no pone un peso"), ("mitad", "casi la mitad"), ("fiebre", "es la piebre"), ("palas", "las palas"), ("rio", "y el dueno del rio"), ("plata", "el que pone la plata"), ("consigue", "si consigue el rio"),
("porEso", "por eso en este"), ("lugarPrimero", "primero consegui"), ("despues", "despues compra"), ("encerrada", "un lugar donde haya"), ("clinica", "una clinica"), ("fabrica", "una fabrica"), ("terminal", "una terminal"),
("mediaHora", "ahi si se vende"), ("unAnio", "y la recuperas"), ("antes", "y antes de firmar"), ("sus", "de sus clientes no"), ("noSuyas", "no las suyas"), ("vos", "vos te comprarias"), ("seguime", "seguime para")]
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
