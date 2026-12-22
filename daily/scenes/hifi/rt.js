/* Live 3D player for the bar (needs a real graphics card). The scene's own modelling code builds the place
   in the browser; light bounced around it was worked out beforehand by the path tracer (daily/hifi/bake.html)
   and is loaded per vertex and as light grids. Drawn here every frame: camera, wind, sun and moon shadows,
   clouds, mist and light shafts, glass, steam, blown snow, birds, glow. HifiRT(canvas, base, opts).      */
(function(){
"use strict";
const NOISE = `
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
uint hu(uvec3 q){uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>15))*2246822519u;n^=n>>13;n*=3266489917u;return n^(n>>16);}
float h3(vec3 p){return float(hu(uvec3(ivec3(p)+ivec3(1<<20))))/4294967295.;}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return (mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z)-.5)*1.7;}
float fb(vec3 p,int o){float s=0.,a=.5;for(int i=0;i<o;i++){s+=a*n3(p);p=p*2.03+vec3(11.3,4.7,7.9);a*=.5;}return s;}
`;
const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DShadow; precision highp sampler2D;
uniform mat4 VP; uniform vec3 eye; uniform float t; uniform vec3 sunD, sunC; uniform float NIGHT; uniform mat4 SM;
`;
/* wind: a slow gust travelling across the garden, plus flutter that grows toward the tips */
const WIND = `
vec3 gust(vec3 p){float a=t*.9-p.x*.16+p.y*.07;float g=.45+.55*sin(a)*sin(a*.37+1.3)+.35*sin(a*2.3+p.y*.3);return vec3(.9,.35,0.)*g;}
vec3 sway(vec3 p,float m,float tag,float lz,float tie){vec3 o=vec3(0);
  if(tie>.5){float w=clamp((p.z-.9)/3.6,0.,1.3);w*=w;vec3 g=gust(p*.4);o=g*w*.15;float f=t*3.1+p.x*2.7+p.y*1.9+p.z*2.1;o+=vec3(sin(f),cos(f*1.13),.5*sin(f*.83+1.))*w*.030;return o;}
  if(m==7.||m==8.||m==9.||m==11.||m==27.){float w=smoothstep(.4,6.,lz);vec3 g=gust(p*.7+tag*9.);o=(g*.5+vec3(sin(t*.7+tag*40.),cos(t*.6+tag*31.),0.)*.35)*w*.26;if(m!=11.){float f=t*(1.7+tag)+p.x*3.1+p.y*2.3+p.z*1.7+tag*50.;o+=vec3(sin(f)*.6,cos(f*.9)*.6,sin(f*1.21))*(.020+.055*w);}return o;}
  if(m==10.||m==12.){float f=t*1.6+p.x*4.+p.y*3.+tag*60.;return vec3(sin(f),cos(f*.8),.4*sin(f*1.3))*.016*min(1.,lz*2.);}
  if(m==26.){float w=lz*lz*3.;return gust(p)*w*.35+vec3(sin(t*4.+p.x*6.+tag*50.),cos(t*3.3+p.y*5.),0.)*w*.10;}
  if(m==14.||m==13.||(m==1.&&tag>.0&&lz>1.5&&p.y>50.)){float w=clamp(lz/10.,0.,1.);return gust(p*.25)*w*w*.30;}
  return o;}
`;
const LIGHTGRID = `
uniform sampler3D G0,G1; uniform vec4 gp0,gp1; uniform vec3 T0,T1,T2,T3; uniform vec4 mixg;
vec3 toRGB(vec4 e){return T0*e.x*mixg.x+T1*e.y*mixg.y+T2*e.z*mixg.z+T3*e.w*mixg.w;}
vec4 ax(sampler3D G,vec3 q,vec3 n,float cz,int a){float z=clamp(q.z*cz,.5,cz-.5);return texture(G,vec3(q.xy,(z+cz*float(a))/(cz*6.)));}
vec4 grid1(sampler3D G,vec3 q,float cz,vec3 n){vec3 w=n*n;vec4 r=ax(G,q,n,cz,n.x>0.?0:1)*w.x+ax(G,q,n,cz,n.y>0.?2:3)*w.y+ax(G,q,n,cz,n.z>0.?4:5)*w.z;return r;}
vec4 gridE(vec3 p,vec3 n){vec3 a=(p-vec3(-23.75,52.75,.3))/.5+.5;a/=vec3(98.,28.,26.);vec3 b=((p-vec3(-60.,10.,.6))/2.5+.5)/vec3(49.,50.,5.);vec3 c=abs(a-.5);float in0=step(max(c.x,max(c.y,c.z)),.5);
  if(in0>.5)return pow(grid1(G0,a,26.,n),vec4(2.4))*gp0;return pow(grid1(G1,clamp(b,0.,1.),5.,n),vec4(2.4))*gp1;}
`;
const SHADOW = `
uniform sampler2DShadow SH;
float shadow(vec3 p,float bias,float r){vec4 s=SM*vec4(p,1.);vec3 q=s.xyz*.5+.5;if(abs(q.x-.5)>.497||abs(q.y-.5)>.497||q.z>1.)return 1.;float a=h3(floor(vec3(gl_FragCoord.xy,7.)))*6.283,o=0.;for(int i=0;i<8;i++){float k=(float(i)+.5)/8.,b=a+float(i)*2.4;o+=texture(SH,vec3(q.xy+vec2(cos(b),sin(b)*2.1)*sqrt(k)*r/4096.,q.z-bias));}return o/8.;}
`;
const SKY = `
uniform vec3 st[6]; uniform float sz[6];
vec3 skyBase(float z){vec3 c=st[0];for(int i=1;i<6;i++)c=mix(c,st[i],clamp((z-sz[i-1])/(sz[i]-sz[i-1]),0.,1.));return c;}
vec3 skyGlow(vec3 d){float a=acos(clamp(dot(d,sunD),-1.,1.));if(NIGHT>.5)return (.16*exp(-a*26.)+.045*exp(-a*6.))*vec3(.75,.88,1.2);return (2.*exp(-a*5.)+.42*exp(-a*2.4))*vec3(1.45,.85,.42);}
vec3 skyC(vec3 d){return skyBase(max(d.z,-.02))+skyGlow(d);}
vec3 hazeC(vec3 d){vec3 q=normalize(vec3(d.xy,.015));return (skyBase(.015)+(NIGHT>.5?vec3(0):skyGlow(q)))*(NIGHT>.5?.75:.72);}
`;
/* ---------------- surfaces ---------------- */
const VS_SOLID = N => COMMON + WIND + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aA; ${[...Array(N)].map((_, g) => `layout(location=${3 + g}) in float aL${g};`).join("")}
uniform vec3 tint[${N}]; uniform float peak[${N}], mixv[${N}];
out vec3 vP,vR,vN,vE; flat out vec3 vI; flat out float vT;
void main(){float m=floor(aA.x+.5),tag=aA.y/255.;float tie=abs(tag-.77)<.004?1.:0.;vec3 p=aP;if(tie>.5)p+=sway(aP,m,tag,aP.z,1.);else if(m==26.||((m==13.||m==14.)&&aP.y>50.))p+=sway(aP,m,tag,aP.z,0.);
  else if(m==15.&&aP.z>1.)p+=vec3(sin(t*1.4+aP.x*3.),cos(t*1.1+aP.x*2.),sin(t*1.7+aP.x*4.))*.010;
  vE=vec3(0);${[...Array(N)].map((_, g) => `vE+=tint[${g}]*(pow(aL${g},2.4)*peak[${g}]*mixv[${g}]);`).join("")}
  vP=p;vR=aP;vN=aN;vI=vec3(m,tag,aA.z);vT=float(gl_VertexID%4096)*.61803;gl_Position=VP*vec4(p,1.);}`;
const VS_INST = COMMON + WIND + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=4) in vec4 iA; layout(location=5) in vec4 iB; uniform float mat;
out vec3 vP,vR,vN,vE; flat out vec3 vI; flat out float vT;
void main(){vec3 q=vec3(iB.x*aP.x-iB.y*aP.y,iB.y*aP.x+iB.x*aP.y,aP.z)*iA.w;vec3 r=iA.xyz+q;float tag=fract(iB.z);vec3 p=r;if(mat==19.){if(abs(tag-.25)<.01)p+=sway(iA.xyz,1.,.77,iA.z,1.);}else p+=sway(r,mat,tag,q.z,0.);
  vP=p;vR=r;vN=vec3(iB.x*aN.x-iB.y*aN.y,iB.y*aN.x+iB.x*aN.y,aN.z);vE=vec3(-1.);vI=vec3(mat,tag,floor(iB.z));vT=float(gl_VertexID%4096)*.61803+iA.x;gl_Position=VP*vec4(p,1.);}`;
const FS_SURF = COMMON + NOISE + LIGHTGRID + SHADOW + SKY + `
in vec3 vP,vR,vN,vE; flat in vec3 vI; flat in float vT; layout(location=0) out vec4 o; uniform vec4 lampP[8]; uniform vec3 warmC; uniform float twk[6]; uniform float fog;
vec3 tr,nn; float spec,gls;
vec3 bump(vec3 n,vec3 p,float f,float a,int oc){float e=.35/f;float c=fb(p*f,oc);return normalize(n-a*vec3(fb((p+vec3(e,0,0))*f,oc)-c,fb((p+vec3(0,e,0))*f,oc)-c,fb((p+vec3(0,0,e))*f,oc)-c)/e);}
vec3 brick(vec2 u){float r=floor(u.y/.075),U=u.x/.225+mod(r,2.)*.5,c=floor(U),fu=U-c,fv=u.y/.075-r;vec2 w=fwidth(vec2(U,u.y/.075));float q=h1(c*1.37+r*7.7),n=.9+.35*n3(vec3(u*9.,2.));vec3 b=vec3(mix(.27,.42,q),mix(.085,.15,q),mix(.055,.095,q));float j=max(1.-smoothstep(.05,.05+w.x,fu),1.-smoothstep(.13,.13+w.y,fv));j=mix(j,.17,clamp(max(w.x,w.y)*1.5,0.,1.));return mix(b,vec3(.36,.33,.30),j)*n;}
vec3 leaf(vec3 a,vec3 b,float k){float q=fract(vI.y*7.77),n=clamp(.5+.6*n3(vR*1.1)+(q-.5)*.7,0.,1.);vec3 c=mix(a,b,n)*(.82+.36*fract(vT));tr=c*k*vec3(1.15,1.1,.5);spec=1.6;gls=26.;return c*.85;}
void main(){
  float m=vI.x,dist=length(vP-eye);vec3 V=(eye-vP)/dist,g=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(g,V)<0.)g=-g;nn=normalize(vN);if(dot(nn,g)<0.)nn=-nn;vec3 n=nn;tr=vec3(0);spec=0.;gls=20.;vec3 A=vec3(.5),em=vec3(0);vec3 p=vR;float glint=0.;
  if(m==19.){float gr=vI.z;vec3 c=gr>=3.?vec3(26.,15.,5.6):gr==2.?vec3(7.5,4.6,1.9):vec3(7.,4.4,1.9);if(NIGHT<.5)c*=.5;int k=int(gr);float w=twk[k];if(gr>=3.)w*=.55+.9*pow(.5+.5*sin(t*(1.1+2.2*fract(vT*3.7))+vT*40.),2.);o=vec4(c*w,1.);return;}
  if(m==1.||m==28.){A=vec3(.86,.885,.92)+.015*n3(p*5.);if(m==28.&&dist>230.){float f=smoothstep(0.,.35,fb(vec3(p.x*.02,p.y*.008,3.),4)+.1),k=.8+.4*n3(vec3(p.x*.4,p.y*.12,5.));A=mix(A,vec3(.16,.15,.19)*k,f);}float nr=smoothstep(60.,18.,dist);if(nr>0.)n=bump(n,p,9.,.010*nr,3);n=bump(n,p,1.7,.03,2);spec=.5;gls=24.;glint=smoothstep(55.,12.,dist);}
  else if(m==21.){float cx=.6+1.6*pow(clamp((50.-p.y)/32.,0.,1.6),1.6),u=p.x-cx;float r=floor(p.y/.11),U=u/.22+mod(r,2.)*.5,c=floor(U),fu=U-c,fv=p.y/.11-r,q=h1(c*1.37+r*7.7),k=.9+.35*n3(vec3(p.xy*8.,2.));float s=smoothstep(-.02,.24,fb(vec3(p.x*1.6,p.y*1.1,4.),4)+.32*smoothstep(.6,1.2,abs(u))-.10);vec2 w=fwidth(vec2(U,p.y/.11));float j=max(1.-smoothstep(.06,.06+w.x,fu),1.-smoothstep(.12,.12+w.y,fv));j=mix(j,.17,clamp(max(w.x,w.y),0.,1.));A=mix(vec3(mix(.20,.31,q),mix(.095,.15,q),mix(.072,.11,q)),vec3(.20,.18,.17),j)*k;A=mix(A,vec3(.82,.85,.90),s);spec=3.4*(1.-s);gls=34.;n=bump(n,p,10.,.012,2);}
  else if(m==2.){float al=abs(vN.x)>.8?p.y:p.x+p.y*sign(vN.x+.001)*.4;A=brick(vec2(al,p.z));A=mix(A,vec3(.8,.83,.88),(1.-smoothstep(.04,.2,p.z+.12*n3(p*3.)))*.8);}
  else if(m==3.){float k=.85+.35*fb(p*4.,4),q=smoothstep(.2,.5,n3(p*vec3(2.,2.,5.)))*.25;A=vec3(.5-q*.4,.46-q*.35,.39-q*.33)*k;n=bump(n,p,14.,.008,3);}
  else if(m==4.){A=vec3(.74,.78,.73)*(.92+.12*n3(p*vec3(6.,6.,3.)));spec=1.;gls=24.;}
  else if(m==22.){A=vec3(.74,.74,.68)*(.94+.1*n3(p*vec3(5.,5.,2.)));spec=.4;}
  else if(m==7.)A=leaf(vec3(.04,.1,.034),vec3(.09,.165,.046),.8); else if(m==8.){A=leaf(vec3(.06,.13,.034),vec3(.125,.205,.05),.95);} else if(m==9.)A=leaf(vec3(.05,.115,.032),vec3(.11,.185,.045),.9); else if(m==10.){A=leaf(vec3(.026,.075,.03),vec3(.07,.14,.045),.6);spec=2.6;}
  else if(m==15.){float q=fract(vT);A=vec3(.04+.05*q,.105+.09*q,.042+.03*q);spec=.8;} else if(m==14.){float q=fract(vT);A=vec3(.025+.02*q,.052+.035*q,.034+.015*q);}
  else if(m==12.){float q=fract(vI.y*5.31),v=.8+.4*fract(vT);A=(q<.34?vec3(.62,.10,.28):q<.6?vec3(.72,.55,.62):q<.82?vec3(.74,.26,.05):vec3(.40,.12,.52))*v;tr=A*.8;A*=.85;}
  else if(m==27.){A=vec3(.78,.30,.03);spec=2.;gls=30.;} else if(m==16.){A=vec3(.55,.022,.022)*(.75+.5*fract(vT));tr=A*vec3(.6,.25,.25);A*=.85;spec=1.;}
  else if(m==11.){A=vec3(.20,.145,.08)*(.8+.5*n3(p*vec3(4.,4.,16.)));} else if(m==13.){A=vec3(.15,.11,.085)*(.75+.55*n3(p*vec3(7.,7.,2.2)));if(dist<60.)n=bump(n,p*vec3(1.,1.,.4),9.,.02,2);}
  else if(m==17.){A=vec3(.30,.155,.075)*(.8+.4*n3(p*vec3(2.,40.,40.)));spec=1.5;} else if(m==18.){A=vec3(.03,.036,.038);spec=2.5;gls=22.;} else if(m==20.){A=vec3(.75,.47,.12);spec=6.;gls=16.;}
  else if(m==23.){float q=h1(vI.y*37.);if(abs(vN.z)>.3)A=vec3(.8,.82,.88);else{A=vec3(.26+.1*q,.2+.05*q,.19);float a=abs(vN.x)>.7?p.y:p.x;vec2 w=vec2(a/2.4,p.z/2.8),f=fract(w);float id=h1(floor(w.x)*3.17+floor(w.y)*7.3+vI.y*19.);if(f.x>.3&&f.x<.7&&f.y>.3&&f.y<.75){A=vec3(.05,.05,.07);if(NIGHT>.5&&id<.5)em=vec3(1.6,.9,.34);}}}
  else if(m==24.)A=vec3(.055,.038,.025); else if(m==25.){float c=mod(floor(p.x/.6)+floor(p.y/.6),2.);A=c>.5?vec3(.42,.38,.31):vec3(.24,.21,.18);spec=1.;} else if(m==26.){A=vec3(.34,.24,.12)*(.7+.6*fract(vT));tr=A*.6;A*=.85;}
  bool fol=dot(tr,tr)>0.;
  vec3 E;if(vE.x<0.){vec4 e=gridE(vP,n);E=toRGB(e);if(p.z<1.2&&m!=23.)E*=.55+.45*smoothstep(0.,1.2,p.z);}else E=vE;
  vec3 c=A*E;if(fol){vec4 e=gridE(vP,-n);c+=tr*toRGB(e);}
  float ndl=dot(n,sunD),sh=0.;if(dist<140.&&(ndl>0.||fol))sh=shadow(vP+g*.03*sign(dot(g,sunD))*.6,.00035,1.6);else if(dist>=140.)sh=1.;
  c+=sunC*sh*(ndl>0.?A*ndl:tr*-ndl);
  if(spec>0.){vec3 h=normalize(V+sunD);float vh=max(0.,dot(V,h));c+=sunC*sh*max(0.,ndl)*spec*(.04+.96*pow(1.-vh,5.))*pow(max(0.,dot(n,h)),gls)*(gls+8.)/25.;
    for(int i=0;i<8;i++){vec3 L=lampP[i].xyz-vP;float d2=dot(L,L);if(d2>420.||lampP[i].w<=0.)continue;L/=sqrt(d2);vec3 q=normalize(V+L);c+=warmC*twk[2]*lampP[i].w/(d2+.1)*max(0.,dot(n,L))*spec*(.04+.96*pow(1.-max(0.,dot(V,q)),5.))*pow(max(0.,dot(n,q)),gls)*(gls+8.)/25.;}
    /* sky sheen */ vec3 R=reflect(-V,n);R.z=abs(R.z);c+=skyC(R)*(.02+.6*pow(1.-max(0.,dot(n,V)),5.))*min(spec,2.)*.18*(vE.x<0.&&p.z>.5?.3:1.);}
  /* snow crystals: each centimetre of snow has its own facet, so it sparkles as the camera glides */
  if(glint>0.){vec3 q=floor(p*70.);float s=h3(q);if(s>.965){vec3 f=normalize(vec3(h3(q+31.),h3(q+57.),h3(q+83.))-.5+n*.55);float a=pow(max(0.,dot(f,normalize(V+sunD))),180.)*sh;c+=sunC*a*glint*(NIGHT>.5?26.:5.);for(int i=0;i<4;i++){vec3 L=lampP[i].xyz-vP;float d2=dot(L,L);if(d2>260.)continue;c+=warmC*lampP[i].w/(d2+.4)*glint*14.*pow(max(0.,dot(f,normalize(V+L/sqrt(d2)))),160.);}}}
  c+=em; float f=exp(-dist*fog);vec3 d=-V;c=c*f+hazeC(d)*(1.-f);o=vec4(min(c,vec3(60.)),1.);}`;
const VS_DEPTH = VS_SOLID, FS_DEPTH = "#version 300 es\nprecision highp float;void main(){}";
/* ---------------- glass ---------------- */
const VS_GLASS = COMMON + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; out vec3 vP; flat out vec3 vG; flat out float vT; void main(){vP=aP;vG=aN;vT=floor(float(gl_VertexID)/4.);gl_Position=VP*vec4(aP,1.);}`;
const FS_GLASS = COMMON + NOISE + LIGHTGRID + SHADOW + SKY + `in vec3 vP; flat in vec3 vG; flat in float vT; layout(location=0) out vec4 o; uniform sampler2D CL; uniform vec4 lampP[8]; uniform vec3 warmC; uniform float back;
void main(){vec3 V=normalize(eye-vP),n=normalize(vG);if(dot(n,V)<0.)n=-n;n=normalize(n+(vec3(h1(vT),h1(vT+7.),h1(vT+13.))-.5)*.055+.014*vec3(n3(vP*2.5),n3(vP*2.5+9.),n3(vP*2.5+18.)));float c=max(0.,dot(n,V)),F=min(.9,(.045+.955*pow(1.-c,5.))*1.75);vec3 R=reflect(-V,n);
  vec3 r;if(R.z>.03){r=skyC(R);float k=fb(vec3(R.xy/max(R.z,.08)*1.4+vec2(t*.012,0.),2.),4);r=mix(r,NIGHT>.5?vec3(.05,.06,.10):vec3(1.25,1.1,1.05),smoothstep(.05,.4,k)*.6);}else r=NIGHT>.5?vec3(.05,.06,.10):vec3(.62,.62,.72);float tl=.10+.05*n3(vec3(atan(R.x,R.y)*14.,1.,1.))+.05*n3(vec3(atan(R.x,R.y)*60.,2.,1.));if(R.z<tl&&R.z>-.02)r=mix(r,NIGHT>.5?vec3(.015,.018,.03):vec3(.16,.15,.17),.85);
  for(int i=0;i<4;i++){vec3 L=normalize(lampP[i].xyz-vP);r+=warmC*9.*smoothstep(.9992,.9998,dot(R,L))*(back>.5?0.:1.);}
  float z=vP.z,q=fb(vP*3.2,4),low=1.-smoothstep(.9,2.7,z+q*.9),ed=abs(fract(vP.x*2.)-.5)*2.,fr=clamp(mix(.03,.085+.05*q,NIGHT)+.34*low*(.35+ed*.65)+.2*smoothstep(.12,.4,q)*(.3+low),0.,.55);if(back>.5)fr*=.4;
  vec3 lit=vec3(.62,.68,.74)*toRGB(gridE(vP+n*.7,n))+.43*toRGB(gridE(vP-n*.7,-n));float s=dot(n,sunD);lit+=sunC*shadow(vP+n*.05*sign(s),.0004,2.)*(s>0.?.65*s:-.42*s);
  o=vec4(r*F*(1.-fr)*(back>.5?.4:1.)+lit*fr,clamp(F*.8+fr,0.,1.));}`;
/* ---------------- sky ---------------- */
const VS_FS = "#version 300 es\nlayout(location=0) in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,.99999,1.);}";
const CLOUD = `uniform sampler3D NX; uniform vec4 cl;
float nx(vec3 p,int o){float s=0.,a=.5;for(int i=0;i<o;i++){s+=a*(textureLod(NX,p/32.,0.).r-.5)*2.;p=p*2.03+vec3(11.3,4.7,7.9);a*=.5;}return s;}
float cden(vec3 p,int o){float v=(p.z-1500.)/950.;if(v<=0.||v>=1.)return 0.;vec3 w=p+vec3(t*26.,t*6.,0.);float e=nx(vec3(w.x*.00016+12.4,w.y*.00011+2.1,1.5+t*.0011),3)*1.5+cl.x-1.5*v*v-.35*(1.-smoothstep(0.,.12,v));if(e<-.55)return 0.;return clamp((e+1.05*nx(vec3(w.xy*.0011,w.z*.0019+t*.010),o))*2.6,0.,1.);}
vec4 clouds(vec3 d,float j){if(d.z<.022)return vec4(0);float t0=1500./d.z,t1=min(2450./d.z,t0+26000.);if(t0>70000.)return vec4(0);vec3 cs=NIGHT>.5?sunD:normalize(vec3(-.93,.28,.22));float ca=max(0.,dot(d,cs)),ph=cl.y+1.9*pow(ca,60.)+.55*pow(ca,9.);const int N=44;float ss=(t1-t0)/float(N),T=1.,tw=0.,w=0.;vec3 C=vec3(0);
  for(int i=0;i<N;i++){float s=t0+(float(i)+j)*ss;vec3 p=d*s;float q=cden(p,5);if(q<.003)continue;float a=1.-exp(-q*ss*.0042),dd=0.,l=90.;for(int k=0;k<4;k++){dd+=cden(p+cs*l,3)*l*.95;l*=1.9;}float v=(p.z-1500.)/950.,L=(exp(-dd*.0042)*.75+exp(-dd*.001)*.25)*ph;vec3 c=NIGHT>.5?vec3(.11,.13,.19)*L+mix(vec3(.02,.024,.05),vec3(.026,.034,.07),v):vec3(2.7,1.75,1.2)*L+mix(vec3(.5,.44,.56),vec3(.52,.56,.74),v);C+=T*a*c;w+=T*a;tw+=T*a*s;T*=1.-a;if(T<.02)break;}
  if(w<.003)return vec4(0);float f=1.-exp(-(tw/w)*.000026);C=mix(C,skyC(d)*w,f);return vec4(C,w)*smoothstep(.022,.04,d.z);}
`;
const RAY = `in vec2 v; uniform vec3 cR,cU,cF; uniform vec4 lens; vec3 ray(vec2 q){return normalize(cF+cR*(q.x*2560.-lens.x)/lens.z+cU*(lens.y-(1.-q.y)*720.)/lens.z);}`;
const FS_CLOUD = COMMON + NOISE + SKY + CLOUD + RAY + `layout(location=0) out vec4 o;void main(){vec3 d=ray(v);if(d.z<.01){o=vec4(0);return;}o=clouds(d,h3(vec3(gl_FragCoord.xy,3.)));}`;
const FS_SKY = COMMON + NOISE + SKY + RAY + `uniform sampler2D CL; layout(location=0) out vec4 o;
void main(){vec3 d=ray(v);vec3 c=skyC(d);
  if(NIGHT>.5){float a=acos(clamp(dot(d,sunD),-1.,1.)),R=.0132;vec3 u=normalize(cross(sunD,vec3(0,0,1))),w=cross(u,sunD);vec2 q=vec2(dot(d,u),dot(d,w))/R;float r=length(q);if(r<1.05){float m=.74+.5*fb(vec3(q*1.4+3.,2.),5)-.22*smoothstep(.05,.3,n3(vec3(q*1.5,8.)));c=mix(c,vec3(2.5,2.45,2.2)*m*(1.-.25*pow(r,4.)),1.-smoothstep(.96,1.04,r));}
    else{vec2 s=vec2(atan(d.x,d.y),asin(d.z))*95.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 k=floor(s)+vec2(i,j);vec3 K=vec3(k,9.);float h=h3(K);if(h<.45)continue;vec2 f=k+vec2(h3(K+11.),h3(K+23.));float mg=pow(h3(K+37.),9.);float e=length(s-f);float tw=.7+.45*sin(t*(1.3+3.*h3(K+41.))+h*90.)*(.4+.6*h3(K+43.));vec3 col=mix(vec3(.8,.9,1.25),vec3(1.2,.95,.8),h3(K+47.));c+=col*(.10+3.6*mg)*exp(-e*e*(620.-330.*mg))*tw*smoothstep(.01,.10,d.z)*smoothstep(.02,.10,a);}}}
  vec4 k=texture(CL,v);c=c*(1.-k.a)+k.rgb;o=vec4(c,1.);}`;
/* ---------------- drifting things ---------------- */
const VS_PART = COMMON + NOISE + `uniform float kind; uniform vec3 cR,cU,cF; out vec2 q; out vec4 k; out float K; uniform vec4 vent[3];
void main(){vec2 c=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:-1.);q=c;K=kind;float id=float(gl_InstanceID);float a=h1(id),b=h1(id+.31),d=h1(id+.57),e=h1(id+.83);vec3 p;float s;k=vec4(1);
  if(kind<.5){ /* loose snow running low over the ground in gusts */ float sp=2.2+2.6*a,L=74.,u=fract(b+t*sp/L);float y=12.+38.*pow(d,1.3);p=vec3(-37.+L*u,y+sin(t*.5+a*20.)*1.1,.05);float g=.5+.5*sin(t*.55-p.x*.12+y*.13);p.z=.04+.75*e*e*g+.22*sin(p.x*.9+a*9.)*.3;s=.010+.016*a;k=vec4(vec3(1.),(.30+.7*g)*smoothstep(0.,.08,u)*smoothstep(1.,.92,u));p+=(cR*c.x*(3.4+4.*g)*s)+cU*c.y*s;}
  else if(kind<1.5){ /* powder shaken off the roofs, sliding down the wind */ float T=9.+5.*a,u=fract(b+t/T);vec3 o=e<.5?vec3(-18.+37.*d,60.-1.2*a,6.75):vec3(.6+5.*(d-.5),56.,10.2+a);float pf=pow(max(0.,sin(floor(b+t/T)*17.+floor(o.x*.25)*2.3)),2.);p=o+vec3(u*7.5+sin(u*9.+a*20.)*.4,-u*3.+cos(u*7.+a*9.)*.4,-u*u*5.8+.5*u);s=.016+.02*a;k=vec4(vec3(1.),pf*smoothstep(0.,.05,u)*smoothstep(1.,.5,u)*.9);p+=cR*c.x*s+cU*c.y*s;}
  else if(kind<2.5){ /* steam */ int i=gl_InstanceID%3;float T=7.+2.*a,u=fract(b+t/T);vec4 w=vent[i];p=w.xyz+vec3(u*u*3.4+.25*sin(t*.6+b*9.)*u,u*.6*(d-.5)*2.,u*3.3)*w.w;p+=(vec3(a,b,d)-.5)*.35*(1.+3.*u)*w.w;s=(.16+1.25*u)*w.w;k=vec4(vec3(1.),smoothstep(0.,.08,u)*pow(1.-u,1.6)*.11);float r=a*6.28+t*.2*(b-.5);vec2 z=vec2(c.x*cos(r)-c.y*sin(r),c.x*sin(r)+c.y*cos(r));p+=cR*z.x*s+cU*z.y*s;}
  else { /* birds, by day */ float f=floor(id/14.),T=46.+f*17.,u=fract(t/T+f*.37),m=mod(id,14.);float dir=mod(f,2.)<.5?1.:-1.;vec3 o=vec3((-90.+180.*u)*dir,95.+f*26.,19.+f*5.+4.*sin(u*7.+f));o+=vec3((a-.5)*13.+sin(t*.9+a*9.)*.8,(b-.5)*10.,(d-.5)*4.5+cos(t*1.1+b*9.)*.6);float fl=sin(t*(11.+3.*a)+a*40.)*step(.0,sin(t*.8+b*20.)+.55);bool tip=gl_VertexID==1||gl_VertexID==4;float sd=gl_VertexID<3?-1.:1.;p=o;if(tip)p+=vec3(-.10*dir,sd*.20,0.)+vec3(sd*.34,0.,.05+fl*.30);else if(gl_VertexID==0||gl_VertexID==3)p+=vec3(.26*dir,0.,0.);else p+=vec3(-.22*dir,0.,0.);k=vec4(.05,.045,.05,1.);}
  gl_Position=VP*vec4(p,1.);if(kind<1.5)k.rgb=p;}`;
const FS_PART = COMMON + LIGHTGRID + `in vec2 q; in vec4 k; in float K; layout(location=0) out vec4 o; uniform vec3 ambC; uniform vec3 steamC;
void main(){if(K>2.5){o=k;return;}float r=dot(q,q);if(r>1.)discard;float a=k.a*pow(1.-r,K>1.5?1.3:1.);vec3 c;if(K>1.5)c=steamC;else{vec3 p=k.rgb;c=toRGB(gridE(p,vec3(0,0,1)))*.75+ambC;}o=vec4(c*a,a);}`;
/* ---------------- air: shafts, mist in the house, lamp halos ---------------- */
const FS_AIR = COMMON + NOISE + LIGHTGRID + SHADOW + SKY + RAY + `uniform sampler2D DP; uniform sampler3D NX; uniform vec2 nf; uniform vec4 lampP[8]; uniform vec3 warmC; layout(location=0) out vec4 o;
float tx(vec3 p){return textureLod(NX,p/32.,0.).r;}
void main(){vec3 d=ray(v);float z=texture(DP,v).r,ze=2.*nf.x*nf.y/(nf.y+nf.x-(z*2.-1.)*(nf.y-nf.x)),L=min(ze/dot(d,cF),z>.99999?95.:95.);float j=h3(vec3(gl_FragCoord.xy,5.));vec3 C=vec3(0);float T=1.;
  /* open air */ const int N=26;float st=L/float(N);float cs=dot(d,sunD),g=.62,ph=(1.-g*g)/pow(1.+g*g-2.*g*cs,1.5)*.08;for(int i=0;i<N;i++){vec3 p=eye+d*(float(i)+j)*st;float den=exp(-max(0.,p.z)/3.2)*(.35+1.3*smoothstep(.42,.68,tx(p*vec3(.22,.16,.5)+vec3(-t*.10,0.,0.))*.6+tx(p*vec3(.7,.5,1.4)+vec3(-t*.22,0.,t*.03))*.4));float a=1.-exp(-den*st*.0046);float s=shadow(p,.0006,2.);vec3 l=sunC*ph*s*(NIGHT>.5?1.4:1.)+hazeC(d)*.35+toRGB(gridE(p,vec3(0,0,1)))*.10;C+=T*a*l;T*=1.-a;}
  /* damp warm air under the glass */ vec3 lo=vec3(-22.,53.6,0.),hi=vec3(23.2,64.,11.4),a0=(lo-eye)/d,a1=(hi-eye)/d,mn=min(a0,a1),mx=max(a0,a1);float t0=max(max(mn.x,mn.y),max(mn.z,0.)),t1=min(min(mx.x,mx.y),min(mx.z,L));if(t1>t0){const int M=18;float s2=(t1-t0)/float(M);for(int i=0;i<M;i++){vec3 p=eye+d*(t0+(float(i)+j)*s2);float r=length(p.xy-vec2(.6,58.)),in1=step(r,6.3)*step(p.z,5.6+5.*sqrt(max(0.,1.-r*r/40.))),vx=length(vec2(p.y-60.,max(0.,p.z-3.2))),in2=step(vx,3.45)*step(abs(p.x-.6),19.2),in3=step(abs(abs(p.x-.6)-19.5),2.95)*step(p.z,6.5-abs(abs(p.x-.6)-19.5)*.85);float q=max(in1,max(in2,in3));if(q<.5)continue;vec3 w=p*vec3(.55,.55,.8)+vec3(t*.10,-t*.05,-t*.16);float m=smoothstep(.40,.72,tx(w)*.6+tx(w*2.3+3.)*.4);float den=(.012+.060*m)*exp(-p.z*.10);float a=1.-exp(-den*s2);vec3 l=toRGB(gridE(p,vec3(0,0,1))+gridE(p,vec3(0,-1,0)))*.42+sunC*shadow(p,.0006,2.)*ph*2.2;C+=T*a*l;T*=1.-a;}}
  /* halos round the lamps: light scattered along the line of sight, in closed form */ for(int i=0;i<8;i++){if(lampP[i].w<=0.)continue;vec3 q=lampP[i].xyz-eye;float b=dot(q,d),c=dot(q,q)-b*b+.02,s=sqrt(c),D=ze/dot(d,cF);C+=warmC*lampP[i].w*(atan((D-b)/s)+atan(b/s))/s*(NIGHT>.5?.0042:.0010);}
  o=vec4(C,T);}`;
const FS_DOWN = `#version 300 es
precision highp float;in vec2 v;uniform sampler2D A;uniform vec2 px;uniform float first;layout(location=0) out vec4 o;vec3 g(vec2 u){vec3 c=texture(A,u).rgb;if(first>.5)c=min(c,vec3(24.));return c;}void main(){vec3 c=g(v)*4.;c+=g(v+px*vec2(1,1))+g(v+px*vec2(-1,1))+g(v+px*vec2(1,-1))+g(v+px*vec2(-1,-1));o=vec4(c/8.,1.);}`;
const FS_UP = `#version 300 es
precision highp float;in vec2 v;uniform sampler2D A;uniform vec2 px;uniform float k;layout(location=0) out vec4 o;void main(){vec3 c=vec3(0);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)c+=texture(A,v+px*vec2(i,j)).rgb*(i==0?2.:1.)*(j==0?2.:1.);o=vec4(c/16.*k,1.);}`;
const FS_OUT = `#version 300 es
precision highp float;in vec2 v;uniform sampler2D A,B,F;uniform vec2 px;uniform float ex,sat,t;layout(location=0) out vec4 o;
vec3 film(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
void main(){vec4 f=vec4(0);vec2 fp=1./vec2(textureSize(F,0));for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)f+=texture(F,v+fp*vec2(i,j)*.9);f/=9.;vec3 b=texture(B,v).rgb,s=vec3(0);for(int i=0;i<4;i++){vec2 q=vec2(i%2==0?-.25:.25,i<2?-.25:.25)*px;vec3 c=texture(A,v+q).rgb*f.a+f.rgb;s+=film((c*.90+b*.10)*ex);}s*=.25;
  float y=dot(s,vec3(.2126,.7152,.0722));s=clamp(mix(vec3(y),s,sat),0.,1.);vec2 e=(v-.5)*vec2(1.,.8);s*=1.-.30*dot(e,e);s=mix(12.92*s,1.055*pow(max(s,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,s));s+=(fract(sin(dot(v*2560.+t,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;o=vec4(s,1.);}`;

window.HifiRT = async function(canvas, base, opts = {}){
  const J = await (await fetch(base + "-rt.json", { cache: "no-cache" })).json(), NG = J.groups, NIGHT = J.time === "night";
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: opts.at != null }); if(!gl) throw new Error("no WebGL2"); if(!gl.getExtension("EXT_color_buffer_float")) throw new Error("no float targets"); gl.getExtension("OES_texture_float_linear");
  const unzip = async p => new Uint8Array(await new Response((await fetch(p)).body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()), dir = base.slice(0, base.lastIndexOf("/") + 1), src = opts.src || dir;
  /* build the scene off the main thread so the dashboard never stalls */
  const code = `self.LAYERED=1;self.window=self;importScripts(${["engine.js", "model.js", "layered.js", "unify.js"].map(f => JSON.stringify(new URL(src + f, location.href).href)).join()});importScripts(${JSON.stringify(new URL((opts.scenes || dir) + J.scene + ".js", location.href).href)});self.onmessage=e=>{const o=e.data,S=SCENE.setup(o),B=new Builder();S.lights=[[],[]];SCENE.build(B,S,o);const U=unify(B),q=[];for(const g of [U.solid,U.glass,...U.inst])for(const k in g)if(ArrayBuffer.isView(g[k]))q.push(g[k].buffer);postMessage(U,q);};`;
  const world = new Promise((ok, no) => { const w = new Worker(URL.createObjectURL(new Blob([code], { type: "text/javascript" }))); w.onerror = e => no(new Error("build: " + e.message)); w.onmessage = e => { ok(e.data); w.terminate(); }; w.postMessage({ time: J.time, rt: true }); });
  const [U, light, gridB] = await Promise.all([world, unzip(base + "-light.gz.json"), unzip(base + "-grid.gz.json")]);
  if(U.solid.P.length / 3 !== J.verts || U.solid.T.length !== J.check) throw new Error("scene and light do not match: bake again");
  const sh = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); return x; }, progs = [], prog = (v, f) => { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); p.u = {}; p.s = [a, b]; progs.push(p); return p; };
  const P = { solid: prog(VS_SOLID(NG), FS_SURF), inst: prog(VS_INST, FS_SURF), dSolid: prog(VS_SOLID(NG), FS_DEPTH), dInst: prog(VS_INST, FS_DEPTH), glass: prog(VS_GLASS, FS_GLASS), cloud: prog(VS_FS, FS_CLOUD), sky: prog(VS_FS, FS_SKY), part: prog(VS_PART, FS_PART), air: prog(VS_FS, FS_AIR), down: prog(VS_FS, FS_DOWN), up: prog(VS_FS, FS_UP), out: prog(VS_FS, FS_OUT) };
  for(const k in P) if(!gl.getProgramParameter(P[k], gl.LINK_STATUS)) throw new Error(k + ": " + P[k].s.map(s => gl.getShaderInfoLog(s)).join(" ") + gl.getProgramInfoLog(P[k]));
  const loc = (p, n) => p.u[n] === undefined ? (p.u[n] = gl.getUniformLocation(p, n)) : p.u[n]; let cur; const use = p => gl.useProgram(cur = p), f1 = (n, v) => gl.uniform1f(loc(cur, n), v), f3 = (n, v) => gl.uniform3fv(loc(cur, n), v), f4 = (n, v) => gl.uniform4fv(loc(cur, n), v), i1 = (n, v) => gl.uniform1i(loc(cur, n), v), m4 = (n, v) => gl.uniformMatrix4fv(loc(cur, n), false, v);
  /* geometry */
  const buf = (d, ty = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(ty, b); gl.bufferData(ty, d, gl.STATIC_DRAW); return b; }, attr = (l, b, n, ty, norm, div = 0, st = 0, of = 0) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, ty, norm, st, of); if(div) gl.vertexAttribDivisor(l, div); };
  const n8 = N => { const o = new Int8Array(N.length / 3 * 4); for(let i = 0, j = 0; i < N.length; i += 3, j += 4){ o[j] = N[i] * 127; o[j + 1] = N[i + 1] * 127; o[j + 2] = N[i + 2] * 127; } return o; };
  const vao = f => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const r = f() || {}; gl.bindVertexArray(null); r.v = v; return r; }, nv = J.verts;
  const solid = vao(() => { attr(0, buf(U.solid.P), 3, gl.FLOAT, false); attr(1, buf(n8(U.solid.N)), 3, gl.BYTE, true, 0, 4); attr(2, buf(U.solid.A), 4, gl.UNSIGNED_BYTE, false); const b = buf(light); for(let g = 0; g < NG; g++) attr(3 + g, b, 1, gl.UNSIGNED_BYTE, true, 0, 1, g * nv); buf(U.solid.T, gl.ELEMENT_ARRAY_BUFFER); return { n: U.solid.T.length }; });
  const isBack = []; { /* far-side panes first */ const T = U.glass.T, Q = U.glass.P, a = [], b = []; for(let i = 0; i < T.length; i += 3){ const o = T[i] * 3, N = U.glass.N; (Q[o + 1] > 58.6 || N[o + 1] * (Q[o + 1] - 2) > 0 && false ? a : b).push(T[i], T[i + 1], T[i + 2]); } isBack.push(a.length); U.glass.T = Uint32Array.from([...a, ...b].length > 1e6 ? T : a.concat(b)); }
  const glass = vao(() => { attr(0, buf(U.glass.P), 3, gl.FLOAT, false); attr(1, buf(n8(U.glass.N)), 3, gl.BYTE, true, 0, 4); buf(U.glass.T, gl.ELEMENT_ARRAY_BUFFER); return { n: U.glass.T.length, back: isBack[0] }; });
  const inst = U.inst.map(q => vao(() => { attr(0, buf(q.P), 3, gl.FLOAT, false); attr(1, buf(n8(q.N)), 3, gl.BYTE, true, 0, 4); const b = buf(q.M); attr(4, b, 4, gl.FLOAT, false, 1, 32, 0); attr(5, b, 4, gl.FLOAT, false, 1, 32, 16); buf(q.T, gl.ELEMENT_ARRAY_BUFFER); let near = 1e9; for(let i = 0; i < q.n; i++) near = Math.min(near, q.M[i * 8 + 1]); return { n: q.T.length, c: q.n, mat: q.mat, near }; })).sort((a, b) => a.near - b.near);
  const quad = vao(() => attr(0, buf(new Float32Array([-1, -1, 3, -1, -1, 3])), 2, gl.FLOAT, false)), empty = vao(() => {});
  /* textures */
  let unit = 0; const tex = (ty, f) => { const x = gl.createTexture(), u = unit++; gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(ty, x); f(); return { x, u }; }, par = (ty, ...a) => { for(let i = 0; i < a.length; i += 2) gl.texParameteri(ty, a[i], a[i + 1]); }, CE = gl.CLAMP_TO_EDGE, LN = gl.LINEAR;
  let at = 0; const grids = [[98, 28, 26], [49, 50, 5]].map(([a, b, c]) => tex(gl.TEXTURE_3D, () => { const n = a * b * c * 24; gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, a, b, c * 6, 0, gl.RGBA, gl.UNSIGNED_BYTE, gridB.subarray(at, at + n)); at += n; par(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, LN, gl.TEXTURE_MAG_FILTER, LN, gl.TEXTURE_WRAP_S, CE, gl.TEXTURE_WRAP_T, CE, gl.TEXTURE_WRAP_R, CE); }));
  const noise = tex(gl.TEXTURE_3D, () => { const n = 32, k = 2, N = n * k, lat = new Float32Array(n * n * n); let a = 7; for(let i = 0; i < lat.length; i++){ a = (Math.imul(a, 1664525) + 1013904223) | 0; lat[i] = (a >>> 8) / 16777216; } const g = (x, y, z) => lat[((z & 31) * 32 + (y & 31)) * 32 + (x & 31)], o = new Uint8Array(N * N * N), s = v => v * v * (3 - 2 * v), L = (p, q, t) => p + (q - p) * t; for(let z = 0; z < N; z++) for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){ const X = x >> 1, Y = y >> 1, Z = z >> 1, u = s((x & 1) / 2 + .0), v = s((y & 1) / 2), w = s((z & 1) / 2); o[(z * N + y) * N + x] = 255 * L(L(L(g(X, Y, Z), g(X + 1, Y, Z), u), L(g(X, Y + 1, Z), g(X + 1, Y + 1, Z), u), v), L(L(g(X, Y, Z + 1), g(X + 1, Y, Z + 1), u), L(g(X, Y + 1, Z + 1), g(X + 1, Y + 1, Z + 1), u), v), w); } gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, N, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, o); par(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, LN, gl.TEXTURE_MAG_FILTER, LN, gl.TEXTURE_WRAP_S, gl.REPEAT, gl.TEXTURE_WRAP_T, gl.REPEAT, gl.TEXTURE_WRAP_R, gl.REPEAT); });
  const SMN = 4096, shadowT = tex(gl.TEXTURE_2D, () => { gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT32F, SMN, SMN); par(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE, gl.TEXTURE_MIN_FILTER, LN, gl.TEXTURE_MAG_FILTER, LN, gl.TEXTURE_WRAP_S, CE, gl.TEXTURE_WRAP_T, CE); });
  const fbo = (c, d) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if(c) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c.x, 0); else gl.drawBuffers([gl.NONE]); if(d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d.x, 0); return f; }, shadowF = fbo(null, shadowT);
  const unit0 = unit; let R = null; const target = (w, h, fm = gl.RGBA16F, fl = LN) => { const T = tex(gl.TEXTURE_2D, () => { gl.texStorage2D(gl.TEXTURE_2D, 1, fm, w, h); par(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fl, gl.TEXTURE_MAG_FILTER, fl, gl.TEXTURE_WRAP_S, CE, gl.TEXTURE_WRAP_T, CE); }); T.w = w; T.h = h; return T; };
  const resize = k => { if(R){ for(const x of R.tx) gl.deleteTexture(x.x); for(const f of R.fb) gl.deleteFramebuffer(f); gl.deleteRenderbuffer(R.rc); gl.deleteRenderbuffer(R.rd); } unit = unit0; const w = Math.round(2560 * k), h = Math.round(720 * k), S = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); R = { k, w, h, tx: [], fb: [] }; const mk = (...a) => { const x = target(...a); R.tx.push(x); return x; }, fb = (c, d) => { const f = fbo(c, d); R.fb.push(f); return f; };
    R.rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, R.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, gl.RGBA16F, w, h); R.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, R.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, gl.DEPTH_COMPONENT32F, w, h); R.ms = gl.createFramebuffer(); R.fb.push(R.ms); gl.bindFramebuffer(gl.FRAMEBUFFER, R.ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, R.rc); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, R.rd);
    R.col = mk(w, h); R.dep = mk(w, h, gl.DEPTH_COMPONENT32F, gl.NEAREST); R.full = fb(R.col, R.dep); R.air = mk(1280, 360); R.airF = fb(R.air); R.cl = mk(1280, 360); R.clF = fb(R.cl); R.bl = []; let a = 1280, b = 360; for(let i = 0; i < 6; i++){ const x = mk(a, b); R.bl.push({ x, f: fb(x) }); a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); } };
  canvas.width = 2560; canvas.height = 720; resize(opts.scale || 1.5);
  /* light and camera */
  const sun = [J.sun.x, J.sun.y, J.sun.z], sunC = [J.sun.r, J.sun.g, J.sun.b], sc = (a, k) => a.map(v => v * k), mul = (A, B) => { const o = new Float32Array(16); for(let c = 0; c < 4; c++) for(let r = 0; r < 4; r++){ let s = 0; for(let k = 0; k < 4; k++) s += A[k * 4 + r] * B[c * 4 + k]; o[c * 4 + r] = s; } return o; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nz = a => sc(a, 1 / Math.hypot(...a)), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], view = (r, u, f, e) => new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]);
  const smM = (() => { const f = sc(sun, -1), r = nz(cross(f, [0, 0, 1])), u = cross(r, f), c = [0, 44, 4], hw = 56, hh = 30, d = 130; const V = view(r, u, f, c); return mul(new Float32Array([1 / hw, 0, 0, 0, 0, 1 / hh, 0, 0, 0, 0, -1 / d, 0, 0, 0, 0, 1]), V); })();
  const skyS = NIGHT ? [[-.02, .085, .105, .21], [0, .080, .102, .21], [.04, .052, .073, .175], [.10, .025, .042, .122], [.17, .013, .025, .083], [.24, .012, .023, .075]] : [[-.02, 1.28, .80, .56], [.03, 1.02, .73, .64], [.07, .62, .60, .73], [.12, .34, .46, .74], [.19, .18, .32, .65], [.4, .15, .27, .58]];
  const lampA = new Float32Array(32); { const L = J.lamps.filter(l => l[2] < 8).sort((a, b) => a[1] - b[1]).slice(0, 8); L.forEach((l, i) => lampA.set(l, i * 4)); }
  const T3 = [0, 1, 2].map(c => NG > 3 ? (J.tint[3][c] + J.tint[4][c] + J.tint[5][c]) / 3 : 0), NF = [.5, 2600];
  const camera = s => { const w = 6.28318, g = (p, q) => Math.sin(s / p * w + q); const e = [5.6 * g(64, 0) + .5 * g(23, 1), -1.5 + 5.0 * g(47, 1.9), 2.95 + .85 * g(39, .7) + .05 * g(7, 0)], tx = .6 + 2.1 * g(64, .5), yaw = Math.atan2(tx - e[0], 56 - e[1]) * .93, pit = -.004 * g(31, 2) - (e[2] - 2.95) * .006, f = [Math.sin(yaw) * Math.cos(pit), Math.cos(yaw) * Math.cos(pit), Math.sin(pit)], r = [Math.cos(yaw), -Math.sin(yaw), 0], u = cross(r, f); const F = 1830 - 14 * (e[1] + 1.5); return { e, f, r, u, lens: [1280, 432, F, 0] }; };
  const common = (C, VP, s) => { m4("VP", VP); f3("eye", C.e); f1("t", s); f3("sunD", sun); f3("sunC", sunC); f1("NIGHT", NIGHT ? 1 : 0); m4("SM", smM); gl.uniform3fv(loc(cur, "st"), skyS.flatMap(q => q.slice(1))); gl.uniform1fv(loc(cur, "sz"), skyS.map(q => q[0])); i1("SH", shadowT.u); i1("G0", grids[0].u); i1("G1", grids[1].u); i1("NX", noise.u); f4("gp0", J.gpeak[0]); f4("gp1", J.gpeak[1]); f3("T0", J.tint[0]); f3("T1", J.tint[1]); f3("T2", J.tint[2]); f3("T3", T3); f4("mixg", mix4); f4("lampP", lampA); f3("warmC", NIGHT ? [1, .57, .22] : [.55, .31, .12]); gl.uniform1fv(loc(cur, "twk"), tw); f1("fog", NIGHT ? .0011 : .0010); f3("cR", C.r); f3("cU", C.u); f3("cF", C.f); f4("lens", C.lens); };
  let mix4 = [1, 1, 1, 1], tw = new Float32Array(6); const wob = (s, a, b) => .5 + .25 * Math.sin(s * a + b) + .25 * Math.sin(s * a * 1.73 + b * 2.1), tri = (n = 3) => { gl.bindVertexArray(quad.v); gl.drawArrays(gl.TRIANGLES, 0, n); };
  const steam = [[.6, 57.4, 13.4, 1], [-18.9, 54.5, 7.0, .55], [20.1, 54.5, 7.0, .55]].flat(), vis = q => q.mat !== 23;
  const draw = s => { const C = camera(s), [cx, cy, F] = C.lens, n = NF[0], f = NF[1]; const Pm = new Float32Array([2 * F / 2560, 0, 0, 0, 0, 2 * F / 720, 0, 0, -(1 - 2 * cx / 2560) * -1, -(2 * cy / 720 - 1) * -1 * -1, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]); Pm[8] = 1 - 2 * cx / 2560; Pm[9] = -(1 - 2 * cy / 720); const VP = mul(Pm, view(C.r, C.u, C.f, C.e));
    const fl = 1 + .10 * (wob(s, 9.1, 0) - .5) + .07 * (wob(s, 23, 2) - .5), fy = NG > 3 ? [.62 + .75 * wob(s, .9, 0), .62 + .75 * wob(s, 1.13, 2), .62 + .75 * wob(s, 1.37, 4)] : [1, 1, 1]; tw.set([1, 1 + .03 * wob(s, .7, 1), fl, ...fy]); const cloudSh = NIGHT ? 1 : 1; mix4 = [1, tw[1], NG > 3 ? fl : 1, (fy[0] + fy[1] + fy[2]) / 3]; const mv = NG > 3 ? [1, tw[1], fl, ...fy] : [cloudSh, 1, fl];
    const solidU = () => { gl.uniform3fv(loc(cur, "tint"), J.tint.flat()); gl.uniform1fv(loc(cur, "peak"), J.peak); gl.uniform1fv(loc(cur, "mixv"), mv); }, dSolid = () => { gl.bindVertexArray(solid.v); gl.drawElements(gl.TRIANGLES, solid.n, gl.UNSIGNED_INT, 0); }, dInst = skip => { for(const q of inst){ if(skip && skip(q)) continue; f1("mat", q.mat); gl.bindVertexArray(q.v); gl.drawElementsInstanced(gl.TRIANGLES, q.n, gl.UNSIGNED_INT, 0, q.c); } };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.depthFunc(gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowF); gl.viewport(0, 0, SMN, SMN); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3); use(P.dSolid); common(C, smM, s); solidU(); dSolid(); use(P.dInst); common(C, smM, s); dInst(q => q.mat === 19 || q.mat === 23 || q.near > 75); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, R.clF); gl.viewport(0, 0, R.cl.w, R.cl.h); use(P.cloud); common(C, VP, s); f4("cl", NIGHT ? [-.46, .10, 0, 0] : [-.36, .52, 0, 0]); tri(); gl.enable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.ms); gl.viewport(0, 0, R.w, R.h); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); use(P.solid); common(C, VP, s); solidU(); dSolid(); use(P.inst); common(C, VP, s); dInst();
    use(P.sky); common(C, VP, s); i1("CL", R.cl.u); tri();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); use(P.glass); common(C, VP, s); i1("CL", R.cl.u); gl.bindVertexArray(glass.v); f1("back", 1); gl.drawElements(gl.TRIANGLES, glass.back, gl.UNSIGNED_INT, 0); f1("back", 0); gl.drawElements(gl.TRIANGLES, glass.n - glass.back, gl.UNSIGNED_INT, glass.back * 4);
    use(P.part); common(C, VP, s); f4("vent", steam); f3("ambC", NIGHT ? [.10, .13, .21] : [1.5, 1.2, .95]); f3("steamC", NIGHT ? [.42, .34, .30] : [1.75, 1.45, 1.2]); gl.bindVertexArray(empty.v); for(const [k, c] of [[2, 210], [1, 2600], [0, 5200], ...(NIGHT ? [] : [[3, 42]])]){ f1("kind", k); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, c); }
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.full); gl.blitFramebuffer(0, 0, R.w, R.h, 0, 0, R.w, R.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.blitFramebuffer(0, 0, R.w, R.h, 0, 0, R.w, R.h, gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.airF); gl.viewport(0, 0, R.air.w, R.air.h); use(P.air); common(C, VP, s); i1("DP", R.dep.u); gl.uniform2f(loc(cur, "nf"), n, f); tri();
    use(P.down); let from = R.col; R.bl.forEach((b, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.x.w, b.x.h); i1("A", from.u); f1("first", i ? 0 : 1); gl.uniform2f(loc(cur, "px"), 1 / from.w, 1 / from.h); tri(); from = b.x; });
    use(P.up); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); f1("k", .82); for(let i = R.bl.length - 2; i >= 0; i--){ const a = R.bl[i + 1].x, b = R.bl[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.x.w, b.x.h); i1("A", a.u); gl.uniform2f(loc(cur, "px"), 1 / a.w, 1 / a.h); tri(); } gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, 2560, 720); use(P.out); i1("A", R.col.u); i1("B", R.bl[0].x.u); i1("F", R.air.u); gl.uniform2f(loc(cur, "px"), 1 / 2560, 1 / 720); f1("ex", J.exposure); f1("sat", J.saturation); f1("t", s % 10); tri(); };
  if(opts.at != null){ draw(opts.at); return { stop(){}, draw, err: () => gl.getError() }; }
  let live = true, last = 0, t = Math.random() * 300, seen = 0, slow = 0, every = 1, k = 0; const cap = opts.fps || 60;
  const stats = { frames: 0 }, tick = now => { if(!live) return; requestAnimationFrame(tick); const gap = now - last; if(gap < 1000 / cap - 3 || (k++ % every)) return; last = now; const dt = Math.min(.1, gap / 1000); t += dt; draw(t); stats.frames++;
    if(gap < 500 && ++seen >= 120){ /* keep it smooth: spend less on sharpness if frames run late (a game is using the card, say) */ if(slow > 50){ if(R.k > 1) resize(R.k > 1.25 ? 1.25 : 1); else if(every < 3) every++; } seen = slow = 0; } if(gap > 1000 / cap * 1.6 * every) slow++; };
  draw(t); last = performance.now(); requestAnimationFrame(tick);
  return { stats, scale: () => R.k, stop(){ live = false; const x = gl.getExtension("WEBGL_lose_context"); if(x) x.loseContext(); } };
};
})();
