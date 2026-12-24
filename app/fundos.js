/* AnabTech · fundos vivos (2.28)
   Treze cenas desenhadas na hora pela placa de vídeo, usadas pelo app do aluno, pelo app do treinador e pelo site.
   AnabFundos.TEMAS  lista de temas (cor do vidro, véu atrás do texto, claro ou escuro)
   AnabFundos.motor(canvas)  devolve { ok, cena(id), pinta(largura, altura, tempo, opções), solta() }
   Cada cena só é compilada quando é escolhida. */
(function (W) {
'use strict';
/* id, nome, claro?, fundo, superfície, superfície alta, véu atrás do texto, opacidade do vidro, sem cor própria (aceita a cor escolhida) */
var T = [
  ['feixe', 'Feixe', 0, '#050607', '#0d0e10', '#24262a', .14, .62, 1],
  ['seda', 'Seda', 0, '#050607', '#0d0e10', '#24262a', .44, .62, 1],
  ['aurora', 'Aurora', 0, '#030a18', '#07111f', '#12243c', .56, .62, 0],
  ['oceano', 'Oceano', 0, '#03101c', '#051626', '#0d2a42', .55, .62, 0],
  ['dunas', 'Dunas', 0, '#1d0a10', '#220d12', '#421b1a', .70, .68, 0],
  ['orbita', 'Órbita', 0, '#0a0705', '#120c09', '#2a1c13', .46, .62, 0],
  ['magma', 'Magma', 0, '#0d0505', '#140807', '#2b110d', .74, .70, 0],
  ['floresta', 'Neblina', 0, '#0a0c0e', '#0f1114', '#262a2f', .76, .68, 1],
  ['cidade', 'Cidade', 0, '#070812', '#0b0d1a', '#1b1f36', .46, .60, 0],
  ['velocidade', 'Velocidade', 0, '#050607', '#0d0e10', '#24262a', .62, .64, 1],
  ['cromo', 'Cromo', 0, '#08090a', '#0d0f10', '#22262a', .80, .74, 1],
  ['nuvens', 'Nuvens', 1, '#f3ecea', '#ffffff', '#ffffff', .52, .66, 0],
  ['porcelana', 'Porcelana', 1, '#f3f2ee', '#ffffff', '#ffffff', .30, .60, 0]];
var TEMAS = T.map(function (x) { return { id: x[0], nome: x[1], claro: !!x[2], fundo: x[3], sup: x[4], alta: x[5], veu: x[6], vid: x[7], neutro: !!x[8] }; });
var G = {
base:`precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float fb3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 tom(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float estrela(vec2 p,float e,float d){vec2 q=p*e,i=floor(q),f=fract(q)-.5;float n=h2(i);vec2 o=vec2(h2(i+3.1),h2(i+7.7))-.5;return step(d,n)*smoothstep(.09,.0,length(f-o*.7))*(.55+.45*sin(t*(1.+2.*h2(i+1.))+n*40.));}
`,
feixe:`vec4 cenaA(vec2 q){float X=abs(q.x),y=q.y;vec3 c=vec3(0);float k=.5586,o=(y-24.74)*k,n=(y-45.26)*k;float bm=exp(-X*X*.9)*smoothstep(20.,30.,y);
float a=smoothstep(-.25,.25,o-X)*smoothstep(-.25,.25,X-n)*smoothstep(93.2,92.8,y);float di=max(X-n,0.),de=max(o-X,0.);vec3 f=vec3(.020,.021,.023)+vec3(.95,.97,1.)*(.10*exp(-X*.055)+.34*exp(-di*.55)*step(45.,y)+.20*exp(-de*.9)*exp(-(y-24.)*.018)+.55*exp(-max(y-24.7,0.)*.13));f*=.82+.18*vn(vec2(q.x*.35,y*2.2));return vec4(f,a);}
vec3 cena(vec2 p){float as=r.x/r.y;float ox=as>1.?as*.46:as*.78;float S=as>1.?1.62:.94;float oy=as>1.?.02:.49;vec2 c0=vec2(ox,oy)-m*.012;vec2 q=vec2(p.x-c0.x,-(p.y-c0.y))*100./S+vec2(0,50.);float ch=93.;float re=step(ch,q.y);float z=q.y-ch;vec2 u=q;if(re>.5){u.y=ch-z*1.12;u.x+=.5*sin(z*1.7+t*.5)*smoothstep(0.,30.,z)+.25*(vn(vec2(q.x*.5,z*2.6))-.5)*z*.10;}
float pu=.94+.06*sin(t*.7);vec2 l=u-vec2(0,14.);float d=length(l);vec3 c=vec3(.0065,.007,.0085)+vec3(.020,.021,.024)*exp(-d*.012);
float ne=fb3(p*1.5+vec2(t*.012,-t*.008));c+=vec3(.9,.94,1.)*(exp(-d*.030)*.105+exp(-d*.085)*.30)*(.72+.56*ne)*pu;
float X=abs(u.x);float al=smoothstep(14.,30.,u.y);c+=vec3(.95,.97,1.)*exp(-X*.16)*al*.13*(.6+.8*ne)*pu;
vec4 A=cenaA(u);c=mix(c,A.rgb,A.a);c+=vec3(1.)*(smoothstep(1.15,.55,X)*.95+exp(-X*.75)*.42)*al*smoothstep(130.,70.,u.y)*pu;c=mix(c,vec3(5.),smoothstep(7.1,6.5,d));c+=vec3(1.)*exp(-max(d-6.8,0.)*.42)*.42*pu;
if(re>.5){float fr=exp(-z*.030);c*=.30*fr;c+=vec3(.95,.97,1.)*(.050*exp(-length(vec2(q.x*.028,z*.075)))+.24*exp(-abs(q.x)*.09)*exp(-z*.05));c+=vec3(.012)*exp(-z*.02);}else c+=vec3(.05)*exp(-(ch-q.y)*.22)*exp(-abs(q.x)*.018);
for(int i=0;i<3;i++){float f=float(i);vec2 g=p*(5.+3.5*f)+vec2(sin(t*.11+f)*.5,-t*(.07+.03*f));vec2 id=floor(g);vec2 h=vec2(h2(id+f*7.),h2(id+f*7.+3.3));float s=length(fract(g)-.2-.6*h);c+=vec3(.95,.97,1.)*step(.62,h2(id+9.1))*smoothstep(.045,.0,s)*(.10+.50*exp(-d*.022))*(.5+.5*sin(t*(.5+h.x)+h.y*20.));}
if(as<.62)c*=mix(1.,.42,smoothstep(24.,46.,q.y));return tom(c*1.12);}`,
seda:`vec3 cena(vec2 p){vec2 v=p*.62+m*.03;float T=t*.07;vec2 q=v;q+=.55*vec2(sin(q.y*1.7+T*3.),cos(q.x*1.5-T*2.6));q=R(.55)*q;q+=.32*vec2(sin(q.y*2.6-T*4.),cos(q.x*2.2+T*3.4));
float f=q.x*1.35+.35*sin(q.y*1.6+T*5.),d=fract(f),b=pow(1.-d,3.2),br=smoothstep(.045,0.,d)*smoothstep(0.,.012,d),s=smoothstep(0.,.03,d),am=.5+.5*sin(q.y*1.3+floor(f)*1.9);
vec3 c1=vec3(.36,.38,.42),c2=vec3(.80,.84,.90),c3=vec3(1.);vec3 c=vec3(.020,.021,.024)+c1*b*s*(.26+.6*am)+c2*pow(b,3.)*s*.36*am+c3*br*.5*am;return tom(c);}`,
aurora:`float cume(float x,float s){return fb3(vec2(x*1.3+s,s))*.62+.16*abs(vn(vec2(x*5.+s,3.))-.5);}
vec3 ceu(vec2 p){vec3 c=mix(vec3(.010,.035,.055),vec3(.004,.008,.028),smoothstep(-.5,1.,p.y));c+=vec3(.8,.9,1.)*(estrela(p,16.,.93)*.8+estrela(p+4.,30.,.95)*.5);
for(int i=0;i<4;i++){float f=float(i);float x=p.x*(.8+.13*f)+f*2.7+m.x*.03*(f+1.);float y0=-.18+.12*f+.30*sin(x*1.1+t*.09+f)+.16*sin(x*2.7-t*.13+f*2.);float d=p.y-y0;float w=x+.12*sin(d*3.+t*.2);
float ra=.35+.65*vn(vec2(w*15.+f*9.,t*.35))*(.5+.5*vn(vec2(w*42.,t*.5+f)));float al=.55+.55*vn(vec2(x*1.4,t*.1+f*3.));float e=smoothstep(-.30,.10,d)*exp(-max(d,0.)*(2.0+.7*f))*ra*al*(.55+.45*smoothstep(.16,.0,abs(d)));
c+=mix(vec3(.42,.78,1.),vec3(.36,.24,.95),smoothstep(.0,.75,d))*e*(.95-.14*f);}return c;}
vec3 cena(vec2 p){float ag=-.56;vec2 q=p;float ref=0.;if(p.y<ag){ref=1.;float z=(ag-p.y);q.y=ag+z*1.05+.012*sin(p.y*110.+t*1.6+sin(p.x*5.))*(.3+z*2.);q.x+=.010*sin(p.y*70.-t*1.2);}
vec3 c=ceu(q);float a=ag+.10+cume(q.x*.9,1.7)*.62-.1,b=ag+cume(q.x*1.7+m.x*.02,6.3)*.42-.06;c=mix(c,vec3(.010,.032,.045)+vec3(.03,.07,.11)*smoothstep(a-.22,a,q.y),smoothstep(.006,-.004,q.y-a));c=mix(c,vec3(.003,.010,.016),smoothstep(.006,-.004,q.y-b));
if(ref>.5)c=c*.62+vec3(.0,.012,.02);return tom(c*1.35);}`,
oceano:`float on(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){float f=float(i);s+=a*(1.-abs(sin(dot(p,vec2(cos(f*1.9+.4),sin(f*1.9+.4)))+t*(.7+.18*f)+f*1.7+.6*vn(p*.6+f))));p*=1.72;a*=.54;}return s;}
vec3 ceu(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.10,.23,.36),vec3(.008,.020,.060),pow(y,.42));vec3 L=normalize(vec3(.10,.20,1.));float k=max(dot(d,L),0.);c+=vec3(.75,.88,1.)*(pow(k,2200.)*7.+pow(k,90.)*.26+pow(k,9.)*.13);return c;}
vec3 cena(vec2 p){vec3 d=normalize(vec3(p.x+m.x*.04,p.y+.02,1.75));vec3 c;if(d.y>0.){c=ceu(d);float n=fb(vec2(d.x*3.+t*.012,d.y*9.));c+=vec3(.16,.22,.30)*smoothstep(.45,.85,n)*exp(-d.y*5.)*.55;c+=vec3(.9)*estrela(p,22.,.95)*smoothstep(.15,.6,d.y);}
else{float z=1.05/max(-d.y,.002);vec2 q=d.xz*z+vec2(0,t*.35);float e=.012+z*.004;float h=on(q);vec2 g=vec2(on(q+vec2(e,0))-h,on(q+vec2(0,e))-h)/e;float am=.34/(1.+z*.13);vec3 n=normalize(vec3(-g.x*am,1.,-g.y*am));vec3 v=reflect(d,n);v.y=abs(v.y);float fr=.03+.97*pow(1.-max(dot(-d,n),0.),5.);
c=mix(vec3(.004,.028,.045)+vec3(.01,.09,.11)*pow(h,2.)*.55,ceu(v),fr);vec3 L=normalize(vec3(.10,.20,1.));c+=vec3(.85,.95,1.)*pow(max(dot(v,L),0.),260.)*2.6;c=mix(c,vec3(.10,.23,.36)*.7,smoothstep(10.,95.,z));}return tom(c*1.15);}`,
dunas:`float du(float x,float s){float w=x*1.05+s*3.7;float a=fract(w*.5+.12*sin(w*1.3));float k=a<.66?smoothstep(0.,.66,a):1.-smoothstep(.66,1.,a);return k*.34+.10*sin(w*.9+s);}
vec3 cena(vec2 p){p.x+=m.x*.03;vec3 so=vec3(1.,.55,.22);vec2 s=vec2(.28,.30);float d=length(p-s);vec3 c=mix(vec3(.98,.46,.20),vec3(.16,.07,.16),smoothstep(-.15,1.15,p.y));c=mix(c,vec3(1.,.72,.38),exp(-d*2.1)*.75);c+=vec3(1.,.86,.62)*smoothstep(.172,.160,d)*1.15;
for(int i=0;i<5;i++){float f=float(i);float x=p.x*(1.25-.17*f)+m.x*.02*f;float y=.10-.235*f+du(x,f*1.31+.6)*(.40+.18*f);float e=.012;float g=(du(x+e,f*1.31+.6)-du(x-e,f*1.31+.6))/(2.*e);float dp=y-p.y;float k=smoothstep(-.003,.004,dp);
float xs=x+.42*dp+.05*sin(dp*9.+f);g=(du(xs+e,f*1.31+.6)-du(xs-e,f*1.31+.6))/(2.*e);float lz=smoothstep(-.10,.10,g)*.86+.10;float rp=.5+.5*sin((p.y*(70.-7.*f)+x*9.+3.*vn(vec2(x*5.,p.y*9.+f)))*(1.+.2*f));vec3 a=mix(vec3(.17,.055,.075),vec3(.98,.50,.19),lz*(.55+.45*exp(-dp*2.2)));a*=1.-.17*rp*smoothstep(.02,.25,dp);a+=vec3(1.,.72,.42)*exp(-dp*46.)*.42*lz;
a=mix(a,vec3(.95,.46,.23),(1.-f/4.)*.46);a*=1.-.13*f;c=mix(c,a,k);}
float po=fb3(vec2(p.x*2.-t*.12,p.y*7.+t*.02));c+=vec3(1.,.62,.34)*smoothstep(.45,.9,po)*exp(-abs(p.y+.08)*5.)*.22;return tom(c*.92);}`,
orbita:`vec3 cena(vec2 p){vec2 q=p-vec2(r.x>r.y*1.3?.52:.30,.12);q+=m*.015;vec3 c=vec3(.010,.008,.014)+vec3(.8,.85,1.)*(estrela(p,15.,.92)+estrela(p+9.,34.,.94)*.5);c+=vec3(.10,.045,.02)*smoothstep(.35,.85,fb(p*1.2+4.));
float Ra=.60;vec3 L=normalize(vec3(-.75,.45,.42));mat2 A=R(.38);vec2 a=A*q;float r0=length(q);vec2 e=vec2(a.x,a.y/.235);float rr=length(e);
float g=smoothstep(.80,.83,rr)*smoothstep(1.56,1.50,rr);float fa=.35+.65*vn(vec2(rr*46.,1.))*(.5+.5*vn(vec2(rr*150.,4.)));fa*=1.-.85*smoothstep(.018,.0,abs(rr-1.22));fa*=1.-.55*smoothstep(.03,.0,abs(rr-.95));
float an=atan(e.y,e.x);fa*=.86+.14*vn(vec2(rr*20.,an*30.+t*.5));vec3 an3=mix(vec3(.55,.34,.17),vec3(1.,.83,.60),vn(vec2(rr*18.,2.)))*fa;float so=smoothstep(.0,.16,abs(dot(normalize(a),normalize(A*vec2(.75,-.45)))-1.)+step(rr,.0));vec2 sd=A*vec2(.857,-.514);float al=dot(a,sd),pe=abs(a.x*sd.y-a.y*sd.x);an3*=mix(1.,.10,step(0.,al)*smoothstep(Ra,Ra-.05,pe*1.6));
vec3 pl=vec3(0);float dentro=smoothstep(Ra+.003,Ra-.003,r0);if(r0<Ra+.01){float z=sqrt(max(Ra*Ra-r0*r0,0.));vec3 n=vec3(q,z)/Ra;vec2 b=A*n.xy;float la=b.y*3.6+n.z*.25;float w=fb3(vec2(b.x*2.+t*.03,la*2.))*.35;vec3 k=mix(vec3(.50,.27,.12),vec3(1.,.78,.50),smoothstep(.2,.8,.5+.5*sin(la*4.6+w*5.)));k=mix(k,vec3(.95,.60,.33),.35*vn(vec2(la*11.,w)));
float l=max(dot(n,L),0.);pl=k*(pow(l,.85)*1.15+.012);float rs=length(vec2(b.x,(b.y+n.z*.10)/.10));pl*=1.-.5*smoothstep(.10,.0,abs(b.y+.10-.10*b.x))*l;pl+=vec3(1.,.70,.42)*pow(1.-n.z,3.)*l*.75;}
float frente=step(a.y,0.);c=mix(c,an3,g*.88*(1.-dentro*(1.-frente)));vec3 at=c;c=mix(c,pl,dentro*(1.-frente*g*.88));c+=vec3(1.,.55,.26)*exp(-max(r0-Ra,0.)*7.)*.16*(1.-dentro)*smoothstep(-.4,.8,dot(normalize(q),L.xy));return tom(c*1.15);}`,
magma:`vec3 cena(vec2 p){vec2 q=p*.86+m*.03;float T=t*.05;vec2 w=vec2(fb(q*1.3+T),fb(q*1.3+7.3-T));vec2 v=q*1.7+1.5*w+vec2(0,-T*1.4);float md=9.,m2=9.;vec2 i=floor(v),f=fract(v);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=vec2(h2(i+g),h2(i+g+17.));o=.5+.42*sin(t*.12+6.28*o);float d=length(g+o-f);if(d<md){m2=md;md=d;}else if(d<m2)m2=d;}
float b=m2-md;float n=fb(v*3.2);float fe=b+n*.16-.07;float qu=exp(-max(fe,0.)*21.);float vv=.55+.45*sin(t*.4+w.x*9.);vec3 pd=vec3(.030,.018,.020)*(.5+1.7*n)+vec3(.10,.035,.02)*pow(n,3.);vec3 c=pd*(1.+.6*smoothstep(.0,.6,b));c+=vec3(.95,.10,.015)*qu*(.85+.5*vv)+vec3(1.,.48,.06)*pow(qu,3.)*1.25*vv+vec3(1.,.90,.55)*pow(qu,9.)*1.5*vv;c+=vec3(.45,.04,.01)*exp(-max(fe,0.)*4.2)*.24;c*=.80-.18*smoothstep(-.2,1.,p.y);
for(int j=0;j<2;j++){float e=9.+6.*float(j);vec2 s=vec2(p.x*e+sin(p.y*3.+t)*.4,(p.y-t*(.10+.04*float(j)))*e);vec2 id=floor(s);c+=vec3(1.,.45,.12)*step(.93,h2(id+float(j)*9.))*smoothstep(.10,.0,length(fract(s)-.5-.3*(vec2(h2(id+2.),h2(id+5.))-.5)))*1.1;}return tom(c);}`,
floresta:`float pinho(vec2 p,float s){float x=p.x*s;float i=floor(x);float mx=0.;for(int k=-1;k<=1;k++){float n=i+float(k);float h=.55+.75*h1(n+s*7.);float cx=n+.5+.5*(h1(n*3.1+s)-.5);float w=abs(x-cx);float y=p.y*s*.55;float u=(h-y)/h;float g=(.42*u)*(.62+.38*fract(u*(6.5+3.*h1(n))))+.02*vn(vec2(w*30.,y*30.));mx=max(mx,smoothstep(.02,-.02,w-g)*step(0.,u));}return mx;}
vec3 cena(vec2 p){p.x+=m.x*.02;vec3 nv=vec3(.50,.66,.60);vec3 c=mix(vec3(.62,.76,.70),vec3(.13,.26,.27),smoothstep(-.25,1.1,p.y));float d=length(p-vec2(-.25,.62));c+=vec3(.95,.92,.70)*exp(-d*2.3)*.55;
for(int i=0;i<5;i++){float f=float(i);float x=p.x+f*3.3+m.x*.012*f;float ch=.18-.225*f+.10*sin(x*1.4+f*2.)+.05*sin(x*3.7);float s=6.6-1.12*f;float a=max(pinho(vec2(x,p.y-ch),s),smoothstep(.01,-.01,p.y-ch));vec3 k=mix(vec3(.36,.52,.49),vec3(.008,.030,.030),pow(f/4.,.62));c=mix(c,k,a);
float n=fb3(vec2(p.x*1.4+t*(.018+.008*f)+f*5.,p.y*3.2));c=mix(c,nv*(.92-.13*f),smoothstep(.28,.85,n)*exp(-abs(p.y-ch+.04)*5.2)*(.62-.09*f));}
float an=atan(p.x+.25,.95-p.y);float ra=pow(vn(vec2(an*7.,t*.05)),2.);float dl=length(p-vec2(-.25,.95));c+=vec3(.90,.92,.66)*ra*exp(-dl*1.1)*smoothstep(.15,.9,dl)*.42;c=vec3(dot(c,vec3(.30,.59,.11)))*vec3(.95,1.,1.07);return tom(c*.80);}`,
cidade:`vec3 bk(vec2 p,float e,float s,float ra,float de){vec2 q=p*e+s*vec2(3.7,1.9);vec2 i=floor(q);vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=i+vec2(x,y);float n=h2(g+s);if(n<de)continue;vec2 o=vec2(h2(g+s+4.),h2(g+s+8.));float R0=ra*(.6+.6*h2(g+2.));float d=length(q-g-o);float a=smoothstep(R0,R0-.10,d)*(.72+.28*smoothstep(R0*.3,R0,d));float k=h2(g+s+11.);vec3 co=k<.42?vec3(1.,.55,.18):k<.62?vec3(1.,.18,.16):k<.80?vec3(.25,.62,1.):k<.92?vec3(.95,.90,.75):vec3(.85,.92,1.);c+=co*a*(.45+.55*sin(t*(.3+n)+n*30.)*.4+.2)*.9;}return c;}
vec3 cena(vec2 p){p.x+=m.x*.02;vec2 g=p*vec2(5.,3.2);vec2 id=floor(g);vec3 c=mix(vec3(.020,.028,.055),vec3(.006,.008,.020),smoothstep(-.4,1.,p.y));float fx=exp(-pow((p.y+.10)/.40,2.));c+=vec3(.20,.085,.05)*exp(-abs(p.y+.18)*2.6)*.7;
c+=bk(p+vec2(t*.006,0),3.4,1.,.36,.52)*fx*.50;c+=bk(p-vec2(t*.010,0),2.1,5.,.42,.60)*fx*.42;c+=bk(p+vec2(t*.004,0),6.2,9.,.30,.55)*fx*.55;
vec2 q=vec2(p.x+.02*sin(p.y*34.+t*.6),-.10-(p.y+.62)*.10);float ch=smoothstep(-.42,-.95,p.y);c+=(bk(q,3.4,1.,.48,.52)+bk(q,2.1,5.,.55,.6))*ch*.11*(.35+.9*vn(vec2(p.x*5.,p.y*34.-t*.3)));
float ga=0.;for(int i=0;i<3;i++){float f=float(i);vec2 s=vec2(p.x*(16.+9.*f)+p.y*1.2,p.y*(1.7+.5*f)+t*(1.7+.6*f)+h1(floor(p.x*(16.+9.*f)+p.y*1.2)+f)*7.);vec2 u=fract(s);ga+=step(.62,h2(floor(s)+f))*smoothstep(.09,.0,abs(u.x-.5))*smoothstep(0.,.5,u.y)*smoothstep(1.,.86,u.y);}c+=vec3(.55,.66,.85)*ga*.055;return tom(c*1.15);}`,
nuvens:`vec3 cena(vec2 p){p.x+=m.x*.02;vec2 s=vec2(.42,.20);float d=length(p-s);vec3 c=mix(vec3(1.,.80,.64),vec3(.46,.66,.90),smoothstep(-.05,1.,p.y));c=mix(c,vec3(1.,.93,.80),exp(-d*2.4)*.85);c+=vec3(1.,.95,.85)*smoothstep(.12,.10,d)*.35;
float ci=fb(vec2(p.x*1.1+t*.008,p.y*4.+2.));c=mix(c,vec3(1.,.95,.92),smoothstep(.50,.85,ci)*smoothstep(.12,.5,p.y)*.60);
for(int i=0;i<6;i++){float f=float(i);float e=2.5-.33*f;vec2 q=vec2(p.x*e+f*4.1+t*(.012+.007*f),f*2.3);float y=.06-.20*f;float h=y+(fb(q)-.42)*(.34+.09*f)+.07*vn(q*4.+t*.02);float dp=h-p.y;float k=smoothstep(-.012,.028,dp);float n=fb(vec2(p.x*e*1.6+f*3.+t*.02,p.y*e*2.1+f));
vec3 a=mix(vec3(1.,.96,.93),vec3(.62,.66,.82),clamp(dp*2.1+(.5-n)*1.1,0.,1.));a=mix(a,vec3(1.,.80,.66),exp(-dp*9.)*.42*(1.-.1*f));a=mix(a,vec3(1.,.90,.84),(1.-f/5.)*.45);c=mix(c,a,k);}return clamp(c*.985,0.,1.);}`,
velocidade:`vec3 cena(vec2 p){p-=vec2(.12,.05)+m*.04;float d=length(p)+1e-3,a=atan(p.y,p.x);vec3 c=vec3(.008,.009,.014);for(int i=0;i<5;i++){float f=float(i);float n=70.+38.*f;float s=(a/6.2832+.5)*n;float id=floor(s);float h=h1(id+f*91.);float w=abs(fract(s)-.5);float z=.16/d+t*(.30+.42*h)+h*13.;float u=fract(z*.42);float tr=smoothstep(0.,.72,u)*smoothstep(1.,.93,u);float l=step(.80,h1(id*1.7+f*13.))*smoothstep(.40*min(1.,.16+d*.3),0.,w)*tr*smoothstep(.03,.42,d);float k=h1(id*3.1+f*7.);
vec3 co=k<.55?vec3(.86,.90,.96):k<.82?vec3(1.):vec3(.42,.52,.66);c+=co*l*(.45+.55*h)*(.30+d*.45);}c+=vec3(.62,.68,.78)*exp(-d*4.2)*.30+vec3(1.)*exp(-d*15.)*.65;return tom(c*1.1);}`,
cromo:`float al(vec2 q){float T=t*.05;vec2 w=vec2(fb3(q*.9+T),fb3(q*.9+5.2-T));return fb3(q*.75+1.9*w+vec2(T,-T*.6));}
vec3 cena(vec2 p){vec2 q=p*.50+m*.03;float e=.008;float h=al(q);vec2 g=vec2(al(q+vec2(e,0))-h,al(q+vec2(0,e))-h)/e;vec3 n=normalize(vec3(-g*.95,1.));vec3 v=reflect(vec3(p*.22,-1.),n);float k=smoothstep(.30,.62,v.y)*1.0+smoothstep(.13,.02,abs(v.x*.8+v.y*.4-.36))*.95+smoothstep(.07,.01,abs(v.x+.45))*.8;float b=.5+.5*sin(v.x*5.2+v.y*7.4+h*9.);
vec3 c=mix(vec3(.012,.014,.016),vec3(.20,.225,.25),smoothstep(.35,.85,b));c=mix(c,vec3(.40,.43,.47),smoothstep(.78,.98,b)*.55);c+=vec3(.93,.97,1.)*k*k*.85;c+=vec3(.90,.94,1.)*pow(max(dot(v,normalize(vec3(-.6,-.35,.7))),0.),22.)*.45;return tom(c*.86);}`,
porcelana:`vec3 cena(vec2 p){vec2 v=p*.62+m*.03;float T=t*.06;vec2 q=v;q+=.55*vec2(sin(q.y*1.7+T*3.),cos(q.x*1.5-T*2.6));q=R(-.7)*q;q+=.32*vec2(sin(q.y*2.6-T*4.),cos(q.x*2.2+T*3.4));float f=q.x*1.25+.35*sin(q.y*1.6+T*5.),d=fract(f),b=pow(1.-d,2.6),br=smoothstep(.05,0.,d)*smoothstep(0.,.012,d),s=smoothstep(0.,.03,d),am=.5+.5*sin(q.y*1.3+floor(f)*1.9);
vec3 c=mix(vec3(.935,.935,.925),vec3(.60,.62,.65),b*s*(.35+.5*am));c=mix(c,vec3(.76,.77,.79),pow(b,2.)*s*.38*(1.-am));return mix(c,vec3(1),br*.95);}`
};
/* toque, recorde e cor escolhida: a luz do app por cima de qualquer cena */
var FIM = '\nuniform vec3 cor;uniform float ck;uniform vec2 pt;uniform float pa;uniform vec2 rc;uniform float rw;uniform float en;uniform float cl;'
 + 'void main(){vec2 p=(gl_FragCoord.xy*2.-r)/r.y;vec3 c=cena(p);float a=r.x/r.y;vec2 uv=gl_FragCoord.xy/r;'
 + 'float l=dot(c,vec3(.30,.59,.11));c=mix(c,mix(l*cor*1.12,vec3(1.),smoothstep(.72,1.,l)),ck);c*=mix(1.,.80+.36*en,1.-cl);'
 + 'vec3 z=mix(vec3(1.),cor,ck);float s=pa*exp(-length((uv-pt)*vec2(a,1.))*6.)*.42;'
 + 'if(rw>=0.){float d=abs(length((uv-rc)*vec2(a,1.))-rw*1.25);s+=exp(-d*d*700.)*(1.-rw)*1.3;}c+=z*s*(1.-cl);'
 + 'c+=(h2(gl_FragCoord.xy*.37+fract(t))-.5)*.010;gl_FragColor=vec4(c,1.);}';
function tema(id) { for (var i = 0; i < TEMAS.length; i++) if (TEMAS[i].id === id) return TEMAS[i]; return null; }
function motor(cv, guarda) {
  var gl = null, P = {}, at = null;
  try { gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', preserveDrawingBuffer: !!guarda }); } catch (e) {}
  if (!gl) return { ok: false };
  function base() { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
  function prog(k) {
    if (P[k]) return P[k]; var pr = gl.createProgram(), bom = true;
    [[gl.VERTEX_SHADER, 'attribute vec2 q;void main(){gl_Position=vec4(q,0,1);}'], [gl.FRAGMENT_SHADER, G.base + G[k] + FIM]].forEach(function (y) { var s = gl.createShader(y[0]); gl.shaderSource(s, y[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { bom = false; if (W.console) console.error('fundo ' + k, gl.getShaderInfoLog(s)); } gl.attachShader(pr, s); });
    gl.bindAttribLocation(pr, 0, 'q'); gl.linkProgram(pr); var o = { p: pr, ok: bom };
    ['r', 't', 'm', 'cor', 'ck', 'pt', 'pa', 'rc', 'rw', 'en', 'cl'].forEach(function (u) { o[u] = gl.getUniformLocation(pr, u); }); return P[k] = o;
  }
  base();
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); }); cv.addEventListener('webglcontextrestored', function () { P = {}; base(); });
  return { ok: true, gl: gl,
    cena: function (id) { at = G[id] && id !== 'base' ? id : 'feixe'; return at; },
    pinta: function (w, h, t, o) {
      if (!at || gl.isContextLost()) return false; var p = prog(at); if (!p.ok) return false; o = o || {};
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.useProgram(p.p); gl.viewport(0, 0, w, h); gl.uniform2f(p.r, w, h); gl.uniform1f(p.t, t); gl.uniform2f(p.m, o.mx || 0, o.my || 0);
      gl.uniform3fv(p.cor, o.cor || [1, 1, 1]); gl.uniform1f(p.ck, o.ck || 0); gl.uniform2f(p.pt, o.px || 0, o.py || 0); gl.uniform1f(p.pa, o.pa || 0);
      gl.uniform2f(p.rc, o.rx || 0, o.ry || 0); gl.uniform1f(p.rw, o.rw == null ? -1 : o.rw); gl.uniform1f(p.en, o.en == null ? .55 : o.en); gl.uniform1f(p.cl, (tema(at) || {}).claro ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
    },
    solta: function () { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
}
W.AnabFundos = { TEMAS: TEMAS, tema: tema, motor: motor };
})(window);
