#version 300 es
precision highp float;precision highp int;uniform sampler2D F,S,M;uniform float w;uniform vec4 fire[8];uniform vec4 smoke[12];uniform vec4 puff[6];uniform vec4 pdir[6];uniform int np;uniform int nf,ns;uniform vec3 smL,smD;uniform float stars,cloud,shade,aurora,flick,smA;uniform float hz;out vec4 o;

uint hu(uvec3 q){uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>15))*2246822519u;n^=n>>13;n*=3266489917u;return n^(n>>16);}
float h3(vec3 p){return float(hu(uvec3(ivec3(floor(p))+ivec3(1<<20))))/4294967295.;}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return (mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z)-.5)*2.;}
float fb(vec3 p){return n3(p)*.55+n3(p*2.03+7.)*.28+n3(p*4.1+19.)*.17;}

vec4 tx(sampler2D t,vec2 p){return texture(t,vec2(p.x/2560.,p.y/720.));}
float turn(float k,float f){return sin(k*w+f);}
void main(){vec2 p=vec2(gl_FragCoord.x,720.-gl_FragCoord.y);float ph=w/6.2831853;vec4 m0=tx(M,p);
  /* wind through the branches */float g=.55*turn(2.,-p.x*.004)+.3*turn(3.,-p.x*.007+1.)+.15*turn(7.,p.x*.02+p.y*.01);vec2 d=vec2(g*2.6,abs(g)*.35)*m0.b;d.x+=m0.b*.5*turn(11.,p.x*.05+p.y*.04);
  /* water */if(m0.g>.01){float y=p.y;float a=m0.g*(1.+2.2*clamp((y-400.)/320.,0.,1.));d+=a*vec2(1.3*turn(5.,y*.21+p.x*.006)+.9*turn(8.,y*.37-p.x*.011),.45*turn(6.,y*.15+p.x*.02));}
  /* flames lick upward */float fl=0.;for(int i=0;i<nf;i++){vec4 f=fire[i];vec2 q=(p-f.xy)/f.z;float a=smoothstep(1.,.35,length(vec2(q.x*1.3,q.y*.9+.45)));if(a>0.){for(int j=0;j<2;j++){float u=fract(ph*24.+float(j)*.5),W=1.-abs(2.*u-1.);d+=a*W*f.z*.16*clamp(-q.y+.25,0.,1.2)*vec2(n3(vec3(q.x*4.,q.y*3.+u*1.6,float(j)*9.+float(i))),.6*n3(vec3(q.x*4.+9.,q.y*3.+u*1.6,float(j)*9.+3.)));}}float r=length((p-f.xy)*vec2(1.,1.25))/f.z;float k=.5*sin(17.*w+float(i)*2.)+.3*sin(29.*w+float(i))+.2*sin(47.*w+2.);fl+=k*exp(-r*r*.022)*f.w;}
  vec4 F0=tx(F,p+d);vec4 m=tx(M,p+d);vec3 c=F0.rgb;
  /* clouds: the sky slides slowly to and fro behind everything, and folds a little */
  if(F0.a<.996){float far=clamp(p.y/hz,0.,1.);vec2 e=vec2(sin(w)*17.*(1.-.55*far),0.);vec2 t=vec2(cos(w),sin(w))*.6;e+=3.2*vec2(n3(vec3(p*.012+t,1.)),.6*n3(vec3(p*.012-t,5.)));vec3 s=tx(S,p+e*cloud).rgb;
    if(aurora>0.){float cu=.5+.5*n3(vec3(p.x*.006+t.x*.8,t.y*.8,3.));float ry=.5+.5*n3(vec3(p.x*.045+t.y*1.5,t.x*1.5,8.));float gr=clamp((s.g-max(s.r,s.b*.8))*4.,0.,1.);s*=1.+aurora*gr*(cu*.7+ry*.5-.55);}
    if(stars>0.){float l=dot(s,vec3(.3,.59,.11));vec2 q=p/26.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 b=floor(q)+vec2(i,j);float h=h3(vec3(b,5.));if(h>.42)continue;vec2 f=(b+vec2(h3(vec3(b,6.)),h3(vec3(b,7.))))*26.-p;float mg=pow(h3(vec3(b,8.)),5.),R=.75+1.5*mg,tw=.62+.38*sin(float(2+int(8.*h3(vec3(b,9.))))*w+h*70.);float e2=smoothstep(R+.6,R-.6,length(f));float cr=mg>.45?exp(-abs(f.x)*1.6)*exp(-abs(f.y)*.32)+exp(-abs(f.y)*1.6)*exp(-abs(f.x)*.32):0.;s+=stars*(e2*(.3+.7*mg)+cr*.45*mg)*tw*mix(vec3(.75,.85,1.),vec3(1.,.93,.82),h3(vec3(b,10.)))*smoothstep(.40,.14,l)*smoothstep(1.,.45,p.y/hz);}}
    c=mix(s,c,F0.a);}
  /* painted smoke and steam: carried along its direction, two copies half a turn apart */
  for(int i=0;i<np;i++){vec2 q=(p-puff[i].xy)/puff[i].zw;float r=length(q);if(r>1.)continue;float a=smoothstep(1.,.45,r);vec3 s=vec3(0.);for(int j=0;j<2;j++){float u=fract(ph*pdir[i].z+float(j)*.5),W=1.-abs(2.*u-1.);vec2 v=(u-.5)*pdir[i].xy+7.*(u-.3)*vec2(n3(vec3(p*.02,float(i)+3.)),n3(vec3(p*.02,float(i)+11.)));s+=W*tx(F,p-v*a).rgb;}c=mix(c,s,smoothstep(0.,.35,a));}
  /* lamps and fairy lights, each in its own time */
  if(m.r>.01){float a=n3(vec3(p*.03,2.))*9.+n3(vec3(p*.11,4.))*5.;float t=.6*sin(3.*w+a)+.4*sin(5.*w+a*1.7);c*=1.+flick*m.r*(.10+.13*t);}
  c*=1.+vec3(.30,.17,.05)*fl;
  /* cloud shadows over the land */
  if(shade>0.&&F0.a>.5){float s=0.;for(int j=0;j<2;j++){float u=fract(ph+float(j)*.5);s+=(1.-abs(2.*u-1.))*fb(vec3((p.x-(u-.5)*420.)*.0019,p.y*.005,float(j)*0.+2.));}c*=1.-shade*smoothstep(.05,.45,s)*(1.-m.r)*F0.a;}
  if(m.g>.01){float sp=n3(vec3(p.x*.05+.5*turn(2.,p.y*.1),p.y*.42,3.+.4*sin(4.*w)));c+=m.g*.22*smoothstep(.62,.95,sp)*(.4+.6*dot(c,vec3(.33)));}
  /* smoke */for(int i=0;i<ns;i++){vec4 s=smoke[i];vec2 q=(p-s.xy)/s.z;if(q.y>.3||q.y<-9.||abs(q.x)>6.)continue;float dn=0.,lt=0.;for(int j=0;j<11;j++){float a=h3(vec3(j,i,1.)),u=fract(ph*5.+(float(j)+.6*a)/11.);vec2 k=vec2(u*u*3.1+.45*sin(u*5.+a*6.+w)*u,-u*7.2);float R=.30+1.25*u;vec2 z=(q-k)/R;float r=length(z);if(r>1.35)continue;float e=n3(vec3(q*1.1-k*.8+a*17.,a*9.))*.42;float v=smoothstep(1.05,.05,r+e)*smoothstep(0.,.10,u)*pow(1.-u,1.35);dn+=v;lt+=v*(.5-.5*z.y+.35*z.x);}if(dn>0.){float al=(1.-exp(-dn*1.5))*smA*s.w;c=mix(c,mix(smD,smL,clamp(lt/dn,0.,1.)),al);}}
  o=vec4(clamp(c+(h3(vec3(p,w*0.))-.5)/255.,0.,1.),1.);}
