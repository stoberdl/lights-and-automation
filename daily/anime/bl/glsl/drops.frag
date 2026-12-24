#version 330
in vec2 q;in float al;flat in float d;uniform sampler2D Z;uniform vec3 col;out vec4 o;void main(){float z=texelFetch(Z,ivec2(gl_FragCoord.xy),0).g;if(z<d-.35)discard;float r=dot(q,q);if(r>1.)discard;o=vec4(col*.95,al*(1.-r));}
