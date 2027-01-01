# Every drawn member of the copied library as flat facts: size, ground, edge, corner, words. For comparing with the browser.
import json,sys
src,dst=sys.argv[1:3]; d=json.load(open(src)); n=d['nodes']
def paint(p):
    out=[]
    for f in p or []:
        if f.get('visible',True) and f.get('type')=='solid':
            c=f['color']; a=c['a']*f.get('opacity',1); out.append([round(c[k]*255) for k in 'rgb']+[round(a,2)])
    return out[-1] if out else None
def node(i,m=4):
    x=n[str(i)]; st=x.get('stroke') or {}
    r=(x.get('corners') or {}).get('radii')
    o={'type':x.get('type'),'name':x.get('name'),'w':round(x.get('width') or 0,1),'h':round(x.get('height') or 0,1),'fill':paint(x.get('fills')),'stroke':paint(x.get('strokes')),'sw':st.get('weight'),'sides':st.get('sides'),'r':r[0] if r else None,'opacity':x.get('opacity'),'visible':x.get('visible',True)}
    if x.get('type')=='text':
        s=x.get('style') or {}; o['px']=s.get('font_size'); o['font']=s.get('font_family'); o['wght']=(s.get('variations') or {}).get('wght'); o['text']=x.get('characters')
    if m: o['children']=[node(c,m-1) for c in x.get('children') or []]
    return o
out={x['name']:{n[str(c)].get('name'):node(c) for c in x['children']} for x in n.values() if x.get('type')=='componentSet'}
json.dump(out,open(dst,'w'))
def line(o,d=0,m=2):
    h=lambda p:'-' if not p else '#%02x%02x%02x'%tuple(p[:3])+('' if p[3]>.99 else '/%s'%p[3])
    s=f"{'  '*d}{str(o['type'])[:5]} {o['name'] if d else ''} {o['w']:g}x{o['h']:g} f{h(o['fill'])} s{h(o['stroke'])}*{o['sw']} r{o['r']}"
    if o['type']=='text': s+=f" {o.get('px')}px {o.get('wght')}"
    l=[s]
    if d<m:
        for c in o.get('children',[]): l+=line(c,d+1,m)
    return l
if len(sys.argv)>3:
    for name in sys.argv[3:]:
        k=next(iter(out[name])); print(name,'|',k); print('\n'.join(line(out[name][k])[:8]))
