// AHC033: five cranes planned together. Randomised rollouts (greedy job choice + PIBT moves),
// improved by replaying a prefix of the best plan and re-rolling the rest.
#include <bits/stdc++.h>
using namespace std;
const int A[5][5]={{24,10,17,15,13},{14,11,2,1,5},{7,9,6,21,20},{8,4,19,3,16},{18,23,22,0,12}};
struct Rng{uint64_t s;uint32_t n(){s^=s<<13;s^=s>>7;s^=s<<17;return s>>16;}double d(){return (n()&0xffffff)/double(1<<24);}};
struct St{int g[25],pos[5],hold[5],job[5],dst[5],in[5],need[5],t,done;};
int nb[25][5];const char MC[6]="UDLR.";
void receive(St&s){for(int i=0;i<5;i++)if(s.in[i]<5&&s.g[i*5]<0){bool h=false;for(int k=0;k<5;k++)if(s.pos[k]==i*5&&s.hold[k]>=0)h=true;if(!h)s.g[i*5]=A[i][s.in[i]++];}}
void bfs(const St&s,int src,bool walls,int*d){fill(d,d+25,99);int q[25],h=0,e=0;q[e++]=src;d[src]=0;while(h<e){int u=q[h++];for(int k=0;k<4;k++){int v=nb[u][k];if(v<0||d[v]<99)continue;if(walls&&s.g[v]>=0)continue;d[v]=d[u]+1;q[e++]=v;}}}
int man(int a,int b){return abs(a/5-b/5)+abs(a%5-b%5);}
struct Par{double wReady,wBlock,noise,mv;};
bool step(St&s,Rng&r,const Par&P,char*out){
  receive(s);
  int tgt[5];int act[5];// act 1 = pick/drop
  bool claimed[25]={};
  auto ready=[&](int c){return s.need[c/5]==c%5;};
  auto coming=[&](int c){ // every earlier one of its row is in hand already
    for(int o=s.need[c/5];o<c%5;o++){bool f=false;for(int k=0;k<5;k++)if(s.hold[k]==c/5*5+o)f=true;if(!f)return false;}return true;};
  for(int k=0;k<5;k++){if(s.hold[k]>=0)s.job[k]=-1;else if(s.job[k]>=0&&s.g[s.job[k]]<0)s.job[k]=-1;}
  // reassign now and then so a nearer crane can take over
  for(int k=0;k<5;k++)if(s.hold[k]<0&&s.job[k]>=0&&s.pos[k]!=s.job[k]&&r.d()<0.25)s.job[k]=-1;
  for(int k=0;k<5;k++)if(s.job[k]>=0)claimed[s.job[k]]=true;
  bool resv[25]={};
  for(int k=0;k<5;k++)if(s.hold[k]>=0){int c=s.hold[k];
    if(coming(c))s.dst[k]=c/5*5+4;
    else if(s.dst[k]<0||s.dst[k]%5==4||s.g[s.dst[k]]>=0||resv[s.dst[k]]){
      double b=1e9;int bi=-1;for(int p=0;p<25;p++){int x=p%5;if(x==0||x==4||s.g[p]>=0||resv[p])continue;double v=man(s.pos[k],p)+0.6*man(p,c/5*5+4)+(x==3?1.0:0)+r.d()*P.noise;if(v<b)b=v,bi=p;}
      s.dst[k]=bi;}
    if(s.dst[k]>=0&&s.dst[k]%5!=4)resv[s.dst[k]]=true;
  }else s.dst[k]=-1;
  // greedy matching of free cranes to containers
  while(true){double b=1e9;int bk=-1,bp=-1;for(int k=0;k<5;k++)if(s.hold[k]<0&&s.job[k]<0)for(int p=0;p<25;p++)if(s.g[p]>=0&&!claimed[p]){int c=s.g[p];double v;
      if(coming(c))v=-P.wReady; else if(p%5==0&&s.in[p/5]<5)v=-P.wBlock*(1+0.15*(5-s.in[p/5])); else continue;
      v+=man(s.pos[k],p)+r.d()*P.noise;if(v<b)b=v,bk=k,bp=p;}
    if(bk<0)break;s.job[bk]=bp;claimed[bp]=true;}
  for(int k=0;k<5;k++){act[k]=0;if(s.hold[k]>=0){tgt[k]=s.dst[k];if(tgt[k]==s.pos[k]){int c=s.hold[k];if(s.g[s.pos[k]]<0&&(tgt[k]%5!=4||ready(c)))act[k]=1;}
      else if(tgt[k]>=0&&tgt[k]%5==4&&!ready(s.hold[k])&&man(s.pos[k],tgt[k])==1)tgt[k]=s.pos[k];}
    else{tgt[k]=s.job[k];if(tgt[k]==s.pos[k]&&tgt[k]>=0)act[k]=1;}}
  double pr[5];int od[5]={0,1,2,3,4};for(int k=0;k<5;k++){pr[k]=(s.hold[k]>=0?(ready(s.hold[k])?6:3):tgt[k]>=0?1.5:0)+r.d()*3;}
  sort(od,od+5,[&](int a,int b){return pr[a]>pr[b];});
  int nx[5];int cost[5][5];int ord[5][5];
  for(int k=0;k<5;k++){nx[k]=-1;if(act[k])nx[k]=s.pos[k];}
  for(int k=0;k<5;k++)if(!act[k]){int d[25];double v[5];if(tgt[k]>=0)bfs(s,tgt[k],k&&s.hold[k]>=0,d);
    for(int m=0;m<5;m++){ord[k][m]=m;int p=nb[s.pos[k]][m];if(p<0){v[m]=1e9;continue;}if(m<4&&k&&s.hold[k]>=0&&s.g[p]>=0){v[m]=1e9;continue;}
      v[m]=(tgt[k]>=0?d[p]:(m==4?0:0.3)+(p%5==4||p%5==0?0.4:0))+r.d()*P.mv;}
    sort(ord[k],ord[k]+5,[&](int a,int b){return v[a]<v[b];});for(int m=0;m<5;m++)cost[k][m]=v[ord[k][m]]>=1e9;}
  function<bool(int,int)> pibt=[&](int k,int from)->bool{for(int m=0;m<5;m++){if(cost[k][m])continue;int p=nb[s.pos[k]][ord[k][m]];bool bad=false;for(int j=0;j<5;j++)if(j!=k&&nx[j]==p)bad=true;if(bad||(from>=0&&p==s.pos[from]))continue;
      for(int j=0;j<5;j++)if(j!=k&&nx[j]==s.pos[k]&&s.pos[j]==p)bad=true;if(bad)continue;
      nx[k]=p;int o=-1;for(int j=0;j<5;j++)if(j!=k&&nx[j]<0&&s.pos[j]==p)o=j;if(o>=0&&!pibt(o,k)){continue;}return true;}
    nx[k]=s.pos[k];return false;};
  for(int i=0;i<5;i++)if(nx[od[i]]<0)pibt(od[i],-1);
  for(int a=0;a<5;a++)for(int b=a+1;b<5;b++)if(nx[a]==nx[b]||(nx[a]==s.pos[b]&&nx[b]==s.pos[a]))return false;
  for(int k=0;k<5;k++){int p=s.pos[k];
    if(act[k]){if(s.hold[k]>=0){s.g[p]=s.hold[k];s.hold[k]=-1;s.dst[k]=-1;out[k]='Q';}else{s.hold[k]=s.g[p];s.g[p]=-1;s.job[k]=-1;out[k]='P';}}
    else{out[k]='.';for(int m=0;m<4;m++)if(nb[p][m]==nx[k])out[k]=MC[m];s.pos[k]=nx[k];}}
  for(int i=0;i<5;i++){int c=s.g[i*5+4];if(c>=0){if(c/5!=i||c%5!=s.need[i])return false;s.g[i*5+4]=-1;s.need[i]++;s.done++;}}
  s.t++;return true;}
struct Plan{vector<St> st;vector<array<char,5>> op;double score=1e9;};
// Fewer turns first; then more shared work among the cranes.
double rate(const Plan&p){int T=p.op.size();int carry=0;for(auto&s:p.st)for(int k=1;k<5;k++)carry+=s.hold[k]>=0;return T-0.002*carry;}
int main(int c,char**v){int secs=atoi(v[1]);for(int p=0;p<25;p++){int y=p/5,x=p%5;nb[p][0]=y?p-5:-1;nb[p][1]=y<4?p+5:-1;nb[p][2]=x?p-1:-1;nb[p][3]=x<4?p+1:-1;nb[p][4]=p;}
  int TH=16;vector<Plan> res(TH);vector<thread> th;vector<long> cnt(TH);
  for(int h=0;h<TH;h++)th.emplace_back([&,h]{Rng r{uint64_t(h+101)*0x9E3779B97F4A7C15ull};auto t0=chrono::steady_clock::now();
    St s0;memset(&s0,0,sizeof s0);fill(s0.g,s0.g+25,-1);for(int k=0;k<5;k++){s0.pos[k]=k*5;s0.hold[k]=s0.job[k]=s0.dst[k]=-1;}
    Plan cur,best;double T=1;int stale=0;
    while(true){double el=chrono::duration<double>(chrono::steady_clock::now()-t0).count();if(el>secs)break;cnt[h]++;
      double ph=fmod(el,secs/4.0)/(secs/4.0);T=1.2*(1-ph)+0.1;if(ph<0.002)cur=Plan{};
      Plan n;int cut=0;if(cur.op.size()){cut=r.n()%cur.op.size();n.st.assign(cur.st.begin(),cur.st.begin()+cut+1);n.op.assign(cur.op.begin(),cur.op.begin()+cut);}else n.st.push_back(s0);
      Par P{r.d()*5,r.d()*5,r.d()*3,r.d()<0.5?0.4:1.3};int lim=cur.op.size()?cur.op.size()+6:200;bool ok=true;
      while(n.st.back().done<25){St s=n.st.back();array<char,5> o;if((int)n.op.size()>=lim||!step(s,r,P,o.data())){ok=false;break;}n.op.push_back(o);n.st.push_back(s);}
      if(!ok)continue;n.score=rate(n);
      if(cur.op.empty()||n.score<=cur.score||r.d()<exp((cur.score-n.score)/T))cur=n;
      if(n.score<best.score)best=n;}
    res[h]=best;});
  for(auto&t:th)t.join();long tot=0;int b=0;for(int h=0;h<TH;h++){tot+=cnt[h];fprintf(stderr,"%zu ",res[h].op.size());if(res[h].score<res[b].score)b=h;}
  fprintf(stderr,"\n%ld rollouts, best %zu\n",tot,res[b].op.size());
  for(int k=0;k<5;k++){for(auto&o:res[b].op)putchar(o[k]);puts("");}}
