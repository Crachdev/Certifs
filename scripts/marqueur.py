#!/usr/bin/env python3
"""Marqueurs invisibles dans les explications des questions (preuve d'origine).
  python3 scripts/marqueur.py pose      -> ajoute le marqueur (idempotent)
  python3 scripts/marqueur.py detecte F -> cherche le marqueur dans un fichier ou un texte copié
Chaque explication reçoit 32 caractères invisibles : signature 0xC0DE + numéro."""
import re,sys,glob
Z0,Z1,SEP="\u200b","\u200c","\u2060"
SIG=0xC0DE
def enc(n):
    bits=format(SIG,'016b')+format(n&0xFFFF,'016b')
    return SEP+''.join(Z1 if b=='1' else Z0 for b in bits)+SEP
RX=re.compile(r'((?:"exp"|\bexp|\n\s+e):\s*")((?:[^"\\]|\\.)*)(")')
def pose():
    tot=0
    for f in sorted(glob.glob('*/questions.js')):
        s=open(f,encoding='utf-8').read(); n=[0]
        def sub(m):
            v=m.group(2)
            if SEP in v or ' ' not in v: return m.group(0)
            n[0]+=1; i=v.index(' ')
            return m.group(1)+v[:i+1]+enc(n[0])+v[i+1:]+m.group(3)
        t=RX.sub(sub,s)
        if n[0]: open(f,'w',encoding='utf-8').write(t)
        print(f,n[0]); tot+=n[0]
    print('total',tot)
def detecte(txt):
    out=[]
    for m in re.finditer(SEP+'([\u200b\u200c]{32})'+SEP,txt):
        v=int(''.join('1' if c==Z1 else '0' for c in m.group(1)),2)
        if v>>16==SIG: out.append(v&0xFFFF)
    return out
if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='pose': pose()
    elif len(sys.argv)>2 and sys.argv[1]=='detecte':
        try: txt=open(sys.argv[2],encoding='utf-8').read()
        except OSError: txt=sys.argv[2]
        r=detecte(txt); print(len(r),'marqueur(s) Crachdev trouvé(s)',r[:10])
    else: print(__doc__)
