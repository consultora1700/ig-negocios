# Reel 06 — Franquicia DIA: auditoría de números (todo lo que dice la voz sale de acá)
# Fuentes y supuestos: ../estrategia/datos/franquicia-dia.md
INVERSION   = 30_000_000      # DIA, abr-2026 «desde $30.000.000» (Castagneto)
COMISION    = 0.11            # ex franquiciado A. Levit (Crisis 2018, Cronista 2022) — base no aclarada
BASICO      = 1_370_972       # Cajero A comercio nov-2026 (iProfesional)
PRESENTISMO = 1/12            # 8,33 % CCT 130/75
CARGAS      = 0.27            # SUPUESTO: contribuciones + obra social + ART
EMPLEADOS   = 5               # DIA: «5 empleados por tienda»
AGUINALDO   = 13/12
LUZ         = 1_300_000       # SUPUESTO: 250 m² con heladeras
IIBB        = 0.045           # SUPUESTO: alícuota sobre la comisión
VARIOS      = 500_000         # SUPUESTO: contador, uniformes, mantenimiento liviano
MERMA       = 0.005           # SUPUESTO: tienda bien controlada

sueldo_bruto = BASICO * (1 + PRESENTISMO)
costo_emp = sueldo_bruto * (1 + CARGAS) * AGUINALDO
sueldos = costo_emp * EMPLEADOS
fijos = sueldos + LUZ + VARIOS
por_peso = COMISION * (1 - IIBB) - MERMA   # lo que queda de cada $1 vendido antes de fijos

def mes(venta, merma=MERMA):
    com = venta * COMISION
    iibb = com * IIBB
    m = venta * merma
    return com, iibb, m, com - sueldos - LUZ - VARIOS - iibb - m

f = lambda x: f"${x:,.0f}".replace(",", ".")
print("Sueldo bruto por empleado", f(sueldo_bruto))
print("Costo empresa por empleado (cargas + aguinaldo)", f(costo_emp))
print("Sueldos 5 empleados", f(sueldos))
print("Costos fijos (sueldos + luz + varios)", f(fijos))
print(f"De cada $100 vendidos quedan ${por_peso*100:.2f} para cubrir fijos")
eq = fijos / por_peso
print("PUNTO DE EQUILIBRIO venta/mes", f(eq), " por día (30)", f(eq/30))
print()
for v in (160e6, 150e6, 140e6, 130e6, eq, 110e6):
    com, iibb, m, neto = mes(v)
    print(f"venta {f(v):>14}  comisión {f(com):>12}  iibb {f(iibb):>10}  merma {f(m):>10}  NETO {f(neto):>12}  recupero {INVERSION/neto if neto>0 else float('inf'):5.1f} meses  = {neto/BASICO:4.1f} básicos")
print()
for mm in (0.005, 0.01, 0.015):
    print(f"venta $160 M con merma {mm*100:.1f} % -> NETO", f(mes(160e6, mm)[3]))
print()
for n in (1, 2, 3, 4):
    print(n, "tiendas de $160 M ->", f(n*mes(160e6)[3]))
print("1 % de merma en $160 M =", f(160e6*0.01))
print("venta por día de una tienda de $160 M =", f(160e6/30))
