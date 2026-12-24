#version 330
uniform sampler2D A;out vec4 o;
float L(ivec2 p){vec3 c=texelFetch(A,clamp(p,ivec2(0),textureSize(A,0)-1),0).rgb;c=sqrt(max(c,0.)/(1.+max(c,0.)));return dot(c,vec3(.3,.59,.11));}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 s=vec4(0);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ivec2 q=p+ivec2(i,j);float a=L(q+ivec2(-1,-1)),b=L(q+ivec2(0,-1)),c=L(q+ivec2(1,-1)),d=L(q+ivec2(-1,0)),e=L(q+ivec2(1,0)),f=L(q+ivec2(-1,1)),g=L(q+ivec2(0,1)),h=L(q+ivec2(1,1));float x=(c+2.*e+h-a-2.*d-f)*.25,y=(f+2.*g+h-a-2.*b-c)*.25;s+=vec4(x*x,y*y,x*y,1.);}o=s/9.;}
