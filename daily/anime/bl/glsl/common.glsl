#version 330
#define TAU 6.28318530718
uint hu(uvec3 q){uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>15))*2246822519u;n^=n>>13;n*=3266489917u;return n^(n>>16);}
float h3(vec3 p){return float(hu(uvec3(ivec3(floor(p))+ivec3(1<<20))))/4294967295.;}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p,int o){float s=0.,a=.5;for(int i=0;i<o;i++){s+=a*(n3(p)-.5);p=p*2.03+vec3(11.3,4.7,7.9);a*=.52;}return s;}
