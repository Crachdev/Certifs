#!/usr/bin/env python3
"""Génère search-index.json à partir de toutes les fiches (*/fiche.html).
Chaque entrée = une section repérable par un ancre (id) : cert, id, titre, texte brut.
Usage : python3 scripts/build_search.py   (à relancer quand une fiche change)"""
import glob,json,os,re
from html.parser import HTMLParser
SKIP={'script','style','noscript','svg','head'}
ANCH={'h1','h2','h3','h4','section'}
class P(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True)
        s.chunks=[];s.cur=None;s.skip=0;s.title='';s.in_title=False;s.head=None;s.hbuf='';s.prio=False
    def new(s,i):
        s.cur={'id':i,'t':'','x':[]};s.chunks.append(s.cur)
    def handle_starttag(s,tag,a):
        a=dict(a)
        if tag=='title':s.in_title=True
        if tag in SKIP:s.skip+=1;return
        i=a.get('id')
        isanch=i and (tag in ANCH or (tag=='div' and any(k.startswith('section') for k in (a.get('class') or '').split())))
        if isanch:s.new(i)
        if any(k.startswith('section-title') for k in (a.get('class') or '').split()):s.head=tag;s.hbuf='';s.prio=True
        elif tag in ('h1','h2','h3','h4'):s.head=tag;s.hbuf='';s.prio=False
    def handle_endtag(s,tag):
        if tag=='title':s.in_title=False
        if tag in SKIP and s.skip:s.skip-=1;return
        if tag==s.head:
            if s.cur is not None and (s.prio or not s.cur['t']) and s.hbuf.strip():s.cur['t']=re.sub(r'\s+',' ',s.hbuf).strip()
            s.head=None
    def handle_data(s,d):
        if s.in_title:s.title+=d;return
        if s.skip:return
        if s.head:s.hbuf+=d
        if s.cur is not None:s.cur['x'].append(d)
def main():
    out=[];certs={}
    for f in sorted(glob.glob('*/fiche.html')):
        d=f.split('/')[0]
        p=P();p.feed(open(f,encoding='utf-8').read())
        name=re.sub(r'\s*[—-]\s*(Fiche.*|Formation.*)$','',p.title.strip()) or d
        name=re.sub(r'^Fiche\s+(de révision\s*)?[—:-]?\s*','',name).strip() or d
        certs[d]=name;n=0
        for c in p.chunks:
            txt=re.sub(r'\s+',' ',' '.join(c['x'])).strip()
            if len(txt)<40:continue
            out.append({'c':d,'i':c['id'],'t':c['t'] or c['id'],'x':txt});n+=1
        print(d,n)
    json.dump({'certs':certs,'items':out},open('search-index.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    print('items',len(out),'taille',os.path.getsize('search-index.json')//1024,'Ko')
main()
