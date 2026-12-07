# Reel 07 · Grido — cuenta de un local de barrio, mes a mes (dic-2026). Todo [CÁLCULO] con supuestos marcados.
# Fuentes: ../estrategia/datos/grido/*.md
PICO = 40_000_000        # venta con IVA de un mes pico (dic/ene). SUPUESTO → promedio anual ≈ $28 M (Los Andes: «facturar $25 M»)
PRECIO_KG = 16_500       # precio realizado por kg con IVA (lista ¼ $6.000 → $24.000/kg, menos 2x1, palitos, promos). SUPUESTO
COSTO_KG = 5_000         # lo que Grido le cobra el kilo al local, sin IVA. NO PÚBLICO: Helacor 2025 $4.290/kg + inflación. SUPUESTO
CANON_KG = 45 * 52 / 12  # 195 kg/mes, fijo (brochure 2025)
SUELDO_VER = 2_214_000   # dependiente 48 h dic-2026, CCT 273/96 con cargas y SAC
SUELDO_INV = 2_182_000
ALQUILER = 1_000_000     # GBA 80 m² (Finaer)
VARIOS = 345_000         # contador 185k + alarma 70k + seguro 40k + internet 50k
IIBB = 0.04              # PBA 5610, sobre venta sin IVA
COBROS = 0.025           # mezcla QR/débito/crédito, sobre venta con IVA. SUPUESTO
IVA = 1.21
INVERSION = 80_000_000   # Los Andes 03/06/2026 (con stock); brochure: desde USD 60.000

MESES = [("dic",1.0),("ene",1.0),("feb",0.9),("mar",0.75),("abr",0.6),("may",0.55),
         ("jun",0.5),("jul",0.5),("ago",0.5),("sep",0.6),("oct",0.75),("nov",0.85)]

def mes(f):
    venta = PICO * f
    neto = venta / IVA
    kg = venta / PRECIO_KG
    helado = kg * COSTO_KG
    canon = CANON_KG * COSTO_KG
    emp = 3.5 if f >= 0.75 else (2.5 if f >= 0.6 else 2)
    sueldos = emp * (SUELDO_VER if f >= 0.75 else SUELDO_INV)
    luz = 680_000 if f >= 0.75 else (560_000 if f >= 0.6 else 450_000)
    iibb = neto * IIBB
    cobros = venta * COBROS
    gasto = helado + canon + sueldos + ALQUILER + luz + VARIOS + iibb + cobros
    return dict(venta=venta, neto=neto, kg=kg, helado=helado, canon=canon, emp=emp, sueldos=sueldos,
                luz=luz, iibb=iibb, cobros=cobros, gana=neto - gasto, canon_pct=CANON_KG / kg)

f = lambda x: f"${x:,.0f}".replace(",", ".")
print("== MES PICO (diciembre) ==")
d = mes(1.0)
for k in ["venta","neto","helado","canon","sueldos","luz","iibb","cobros","gana"]:
    print(f"{k:8} {f(d[k])}")
print(f"kg {d['kg']:.0f} · empleados {d['emp']} · canon = {d['canon_pct']:.1%} de los kilos · margen {d['gana']/d['venta']:.1%} de la venta")
print("ALQUILER", f(ALQUILER), "VARIOS", f(VARIOS))

print("\n== AÑO MES A MES ==")
tot = 0; inv = 0
for n, x in MESES:
    d = mes(x); tot += d["gana"]
    if n in ("may","jun","jul","ago","sep"): inv += d["venta"]
    print(f"{n} venta {f(d['venta']):>13}  kg {d['kg']:5.0f}  emp {d['emp']}  canon {d['canon_pct']:5.1%}  gana {f(d['gana']):>12}")
ventas = sum(mes(x)["venta"] for _, x in MESES)
print("venta anual", f(ventas), "promedio/mes", f(ventas/12), "invierno = ", f"{inv/ventas:.0%}")
print("ganancia anual", f(tot), "promedio/mes", f(tot/12), "recupero", f"{INVERSION/(tot/12):.1f} meses")

print("\n== ¿EN QUÉ VENTA DA CERO? (dotación invierno) ==")
lo, hi = 0.2, 1.0
for _ in range(60):
    m = (lo+hi)/2
    if mes(m)["gana"] > 0: hi = m
    else: lo = m
print("equilibrio venta", f(PICO*hi), "=", f"{hi:.0%} del pico")
print("\n== 2 LOCALES (promedio 2.000 locales / 1.000 dueños) ==", f(2*tot/12), "por mes promedio")

print("\n== ESCALERA DE JULIO (2 empleados) ==")
x = PICO
for v in (20e6, 18e6, 16e6, 15_330_129):
    print(f(v), "→", f(mes(v/PICO)["gana"]))
d = mes(0.5)
fijos = d["canon"] + d["sueldos"] + ALQUILER + d["luz"] + VARIOS
queda = 100/IVA - 100/PRECIO_KG*COSTO_KG - 100/IVA*IIBB - 100*COBROS
print("fijos de julio", f(fijos), "· de cada $100 quedan", f"{queda:.1f}", "· mínimo", f(fijos/queda*100))
print("canon fijo en pesos", f(CANON_KG*COSTO_KG), "· helado = ", f"{COSTO_KG/(PRECIO_KG/IVA):.0%}", "del precio sin IVA")
