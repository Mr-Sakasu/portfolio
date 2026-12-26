# Independent check of the AHC033 rules.
import sys
A=[[24,10,17,15,13],[14,11,2,1,5],[7,9,6,21,20],[8,4,19,3,16],[18,23,22,0,12]]
assert sorted(sum(A,[]))==list(range(25))
ops=[l.strip() for l in open(sys.argv[1]) if l.strip()]; assert len(ops)==5
g={}; pos=[(i,0) for i in range(5)]; hold=[None]*5; idx=[0]*5; out=[[] for _ in range(5)]; carry=[0]*5; moved=[0]*5; multi=0
for t in range(len(ops[0])):
    for i in range(5):
        if idx[i]<5 and (i,0) not in g and not any(pos[k]==(i,0) and hold[k] is not None for k in range(5)): g[i,0]=A[i][idx[i]]; idx[i]+=1
    old=pos[:]; before=dict(g)
    for k in range(5):
        o=ops[k][t]; y,x=pos[k]
        if o=='P': assert hold[k] is None; hold[k]=g.pop((y,x))
        elif o=='Q': assert hold[k] is not None and (y,x) not in before; g[y,x]=hold[k]; hold[k]=None; carry[k]+=1
        elif o in 'UDLR':
            y+=(o=='D')-(o=='U'); x+=(o=='R')-(o=='L'); assert 0<=y<5 and 0<=x<5
            assert k==0 or hold[k] is None or (y,x) not in before; pos[k]=(y,x)
        else: assert o=='.'
    assert len(set(pos))==5
    for a in range(5):
        for b in range(a): assert not(pos[a]==old[b] and pos[b]==old[a])
    multi+=sum(h is not None for h in hold)>=2
    for i in range(5):
        if (i,4) in g: out[i].append(g.pop((i,4)))
assert out==[[5*i+j for j in range(5)] for i in range(5)],out
print('VALID turns',len(ops[0]),'drops per crane',carry,'turns with 2+ carrying',multi)
