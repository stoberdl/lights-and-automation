#include common
uniform sampler2D H;uniform float t,sat,con,expo,glowk;uniform vec3 tint,lift;out vec4 o;
vec3 B(vec2 u,float l){vec2 e=exp2(l)/vec2(2560.,720.)*.5;return .25*(textureLod(H,u+e*vec2(1,1),l)+textureLod(H,u+e*vec2(-1,1),l)+textureLod(H,u+e*vec2(1,-1),l)+textureLod(H,u+e*vec2(-1,-1),l)).rgb;}
vec3 hot(vec3 c){float v=max(c.r,max(c.g,c.b));return c*smoothstep(.75,2.2,v);}
void main(){vec2 u=gl_FragCoord.xy/vec2(2560.,720.);vec3 c=texelFetch(H,ivec2(gl_FragCoord.xy),0).rgb;vec3 g=vec3(0);g+=.16*hot(B(u,2.));g+=.20*hot(B(u,3.)*1.5);g+=.20*hot(B(u,4.)*2.);g+=.14*B(u,5.)*vec3(1.05,.95,.85);g+=.10*B(u,6.)*vec3(1.08,.96,.84);c=c*.86+g*glowk;
  c*=expo;c=c*(1.+c/9.)/(1.+c*.86);c=max(c,0.);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031,c));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=(c-.46)*con+.46;/* cool shadows, warm lights */c*=mix(vec3(.93,1.,1.07),vec3(1.05,1.,.94),smoothstep(.15,.85,l));c=c*tint+lift;vec2 e=u-.5;c*=1.-.30*(e.x*e.x+.6*e.y*e.y);
  c+=(h3(vec3(gl_FragCoord.xy,1.))-.5)/255.;o=vec4(clamp(c,0.,1.),1.);}
