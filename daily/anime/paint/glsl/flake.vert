#version 300 es
precision highp float;uniform float w,kind;uniform float amt;out vec2 q;out float al;flat out vec3 col;uniform vec3 tint;
uint hu(uvec3 q){uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>15))*2246822519u;n^=n>>13;n*=3266489917u;return n^(n>>16);}
float h3(vec3 p){return float(hu(uvec3(ivec3(floor(p))+ivec3(1<<20))))/4294967295.;}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return (mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z)-.5)*2.;}
float fb(vec3 p){return n3(p)*.55+n3(p*2.03+7.)*.28+n3(p*4.1+19.)*.17;}

void main(){int vi=gl_VertexID;vec2 c=vec2(vi==1||vi==2||vi==4?1.:-1.,vi==2||vi==4||vi==5?1.:-1.);q=c;float id=float(gl_InstanceID),a=h3(vec3(id,1.,0.)),b=h3(vec3(id,2.,0.)),e=h3(vec3(id,3.,0.)),z=pow(h3(vec3(id,4.,0.)),2.4),ph=w/6.2831853;
  float n=1.+floor(z*2.99+e*.8);float u=fract(b+ph*n);vec2 p=vec2(a*2700.-70.+sin(w*2.+e*40.)*(9.+22.*z)+sin(w*(3.+floor(e*3.))+a*30.)*5.+u*70.*(.3+z),u*790.-35.);float s=(kind<.5?1.1+3.3*z:3.+6.*z);
  col=tint;if(kind>.5){float t=w*(4.+floor(a*4.))+b*30.;float f=cos(t);c=vec2(c.x*mix(.35,1.,abs(f)),c.y*.62);float r=t*.5+e*6.;c=mat2(cos(r),sin(r),-sin(r),cos(r))*c;col=mix(tint,tint*vec3(.8,.55,.4),e);}
  al=(kind<.5?(.30+.45*(1.-z)):.9)*smoothstep(0.,.05,u)*smoothstep(1.,.93,u);p+=c*s;gl_Position=vec4(p.x/1280.-1.,1.-p.y/360.,0.,1.);}
