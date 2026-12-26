USD=1650; TICKET=4000; COGS=.55; MP=.02; MERMA=.02
LUZ=40000; CONEX=25000; MANT=25000; NAFTA_VISITA=1.5*2090; HORA=7000
MONO1={'malo':56379.08,'medio':108267.51,'bueno':317895.01}
MONO3={'malo':129930.65,'medio':702103.24,'bueno':None}
VD={'malo':10,'medio':25,'bueno':50}
VIS={'malo':1,'medio':2,'bueno':3}
COMPRAS_H={'malo':1,'medio':1.5,'bueno':2}
def run(n, precio_maq, ubic):
  out={}
  for e in ['malo','medio','bueno']:
    ventas=VD[e]*TICKET*30*n
    merc=ventas*COGS; mp=ventas*MP; ub=ventas*ubic; mer=ventas*MERMA
    fijos=(LUZ+CONEX+MANT)*n
    visitas=VIS[e]*4.33
    nafta=visitas*NAFTA_VISITA*(1 if n==1 else 1.5)
    horas=(VIS[e]*1.5*(1 if n==1 else 2)+COMPRAS_H[e]*(1 if n==1 else 1.5))*4.33
    if n==1: imp=MONO1[e]; reg='monotributo'
    else:
      if MONO3[e] is not None: imp=MONO3[e]; reg='monotributo'
      else:
        iva=0.21/1.21*(ventas-merc); iibb=0.03*ventas/1.21; cont=150000
        imp=iva+iibb+cont; reg='RI (IVA+IIBB+contador)'
    caja=ventas-merc-mp-ub-mer-fijos-nafta-imp
    amort=precio_maq*n/60
    real=caja-amort-horas*HORA
    rec=precio_maq*n/caja if caja>0 else float('inf')
    out[e]=dict(ventas=ventas,anual=ventas*12,merc=merc,mp=mp,ub=ub,mer=mer,fijos=fijos,nafta=nafta,imp=imp,reg=reg,caja=caja,amort=amort,horas=horas,tiempo=horas*HORA,real=real,rec=rec,caja_usd=caja/USD,hora_neta=(caja-amort)/horas)
  return out
import sys
for n in (1,3):
  for pm,lab in ((16.5e6,'US$10.000 (Yellow Bear)'),(10e6,'$10M (ColVending)')):
    for ub in (0.10,0.0,0.20):
      r=run(n,pm,ub)
      print(f"\n== {n} máquina(s) | máquina {lab} | ubicación {int(ub*100)}% ==")
      for k in ['ventas','anual','merc','mp','ub','mer','fijos','nafta','imp','reg','caja','caja_usd','amort','horas','tiempo','real','rec','hora_neta']:
        row=[r[e][k] for e in ['malo','medio','bueno']]
        print(f"{k:10s}", *[(f"{v:>14,.0f}" if isinstance(v,(int,float)) and v!=float('inf') else f"{str(v):>14s}") for v in row])
