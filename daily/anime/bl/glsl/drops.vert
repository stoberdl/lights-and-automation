#include common
uniform float t,kind;uniform vec4 A,B,cam;out vec2 q;out float al;flat out float d;
void main(){int v=gl_VertexID;vec2 c=vec2(v==1||v==2||v==4?1.:-1.,v==2||v==4||v==5?1.:-1.);q=c;float i=float(gl_InstanceID);float a=h3(vec3(i,B.z,1.)),b=h3(vec3(i,B.z,2.));vec3 P;vec2 s;
  if(kind<.5){float n=float(16+int(a*30.));float u=fract(t*n+b);float f=min(1.,u*2.6);float x=mix(A.x,A.y,(i+.3+.4*a)/max(1.,floor((A.y-A.x)*9.)));P=vec3(x,A.z,mix(B.x,B.y,f*f));s=vec2(.9,1.6+7.*f);al=u*2.6<1.?.55:0.;}
  else{float n=float(90+int(a*50.));float w=t*n+b;float k=mod(floor(w),n),u=fract(w);P=vec3(mix(A.x,A.y,h3(vec3(i,k,B.z+3.))),mix(A.z,A.w,pow(h3(vec3(i,k,B.z+4.)),1.4)),B.x+.05*sin(3.14*u));s=vec2(.7+1.5*u,.6+.9*sin(3.14*u));al=.30*(1.-u)*step(.35,a);}
  d=P.y;vec2 p=vec2(1280.+cam.x*P.x/P.y,cam.y-cam.x*(P.z-cam.z)/P.y)+c*s;gl_Position=vec4(p.x/1280.-1.,p.y/360.-1.,0.,1.);}
