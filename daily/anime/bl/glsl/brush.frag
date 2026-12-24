#version 330
uniform sampler2D A,T;uniform float k;out vec4 o;
void main(){ivec2 p=ivec2(gl_FragCoord.xy),mx=textureSize(A,0)-1;vec4 raw=texelFetch(A,p,0);if(k<=0.){o=raw;return;}
  vec3 t=texelFetch(T,p,0).xyz;float r=sqrt(max(0.,(t.x-t.y)*(t.x-t.y)+4.*t.z*t.z)),l1=.5*(t.x+t.y+r),l2=.5*(t.x+t.y-r);vec2 d=vec2(l1-t.x,-t.z);d=length(d)>1e-6?normalize(d):vec2(1,0);float an=l1+l2>1e-7?(l1-l2)/(l1+l2):0.;float R=2.1*k,a=R*(1.+.9*an),b=R/(1.+.9*an);
  vec4 m[8];vec3 s[8];for(int i=0;i<8;i++){m[i]=vec4(0);s[i]=vec3(0);}int N=int(ceil(a));mat2 SR=mat2(d.x/a,-d.y/b,d.y/a,d.x/b);
  for(int j=-N;j<=N;j++)for(int i=-N;i<=N;i++){vec2 q=SR*vec2(i,j);float e=dot(q,q);if(e>1.)continue;vec3 c=max(texelFetch(A,clamp(p+ivec2(i,j),ivec2(0),mx),0).rgb,0.);c=sqrt(c/(1.+c));float g=exp(-2.*e);if(e<1e-4){for(int z=0;z<8;z++){m[z]+=vec4(c,1.)*.125;s[z]+=c*c*.125;}continue;}float f=atan(q.y,q.x)/.78539816+8.;int k0=int(floor(f));f-=float(k0);int ka=k0%8,kb=(k0+1)%8;float wa=g*(1.-f),wb=g*f;m[ka]+=vec4(c,1.)*wa;s[ka]+=c*c*wa;m[kb]+=vec4(c,1.)*wb;s[kb]+=c*c*wb;}
  vec4 z=vec4(0);for(int i=0;i<8;i++){vec3 c=m[i].rgb/max(m[i].w,1e-5),v=abs(s[i]/max(m[i].w,1e-5)-c*c);float w=1./(1.+pow(sqrt(v.r+v.g+v.b)*70.,4.));z+=vec4(c,1.)*w;}vec3 c=z.rgb/z.w;c=c*c;c=c/max(1.-c,.02);
  /* keep a little of the fine drawing underneath */o=vec4(mix(c,raw.rgb,.38),raw.a);}
