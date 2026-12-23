#version 300 es
precision highp float;in vec2 q;in float al;flat in vec3 col;uniform float kind;out vec4 o;void main(){float r=length(q);if(r>1.)discard;o=vec4(col,al*(kind<.5?smoothstep(1.,.15,r):smoothstep(1.,.75,r+.25*abs(q.x))));}
