'use client';

import {useEffect,useRef} from 'react';
import type {PointerEvent as ReactPointerEvent} from 'react';

const vertexShader=`
attribute vec2 a_position;
varying vec2 v_uv;
void main(){
  v_uv=a_position*.5+.5;
  gl_Position=vec4(a_position,0.0,1.0);
}`;

const fragmentShader=`
precision highp float;
varying vec2 v_uv;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_time;

mat2 rotate2d(float a){
  float c=cos(a),s=sin(a);
  return mat2(c,-s,s,c);
}

float sceneDistance(vec3 p){
  float time=u_time*.22;
  p.xz=rotate2d(time+u_pointer.x*.16)*p.xz;
  p.xy=rotate2d(.18*sin(time*.7)+u_pointer.y*.10)*p.xy;

  float major=.83+.025*sin(p.y*3.2+time);
  float minor=.235+.012*sin(atan(p.z,p.x)*3.0+time*.8);
  vec2 q=vec2(length(p.xz)-major,p.y);
  float ring=length(q)-minor;

  float surfaceWave=.012*sin(p.x*3.0+time)*sin(p.z*3.4-time*.65);
  return ring+surfaceWave;
}

vec3 surfaceNormal(vec3 p){
  vec2 e=vec2(.0015,0.0);
  return normalize(vec3(
    sceneDistance(p+e.xyy)-sceneDistance(p-e.xyy),
    sceneDistance(p+e.yxy)-sceneDistance(p-e.yxy),
    sceneDistance(p+e.yyx)-sceneDistance(p-e.yyx)
  ));
}

void main(){
  vec2 uv=(gl_FragCoord.xy-.5*u_resolution.xy)/u_resolution.y;
  vec3 ro=vec3(0.0,0.0,3.15);
  vec3 rd=normalize(vec3(uv*1.72,-2.6));
  float travel=0.0;
  float distanceToSurface=0.0;
  bool hit=false;

  for(int i=0;i<64;i++){
    vec3 p=ro+rd*travel;
    distanceToSurface=sceneDistance(p);
    if(distanceToSurface<.0012){hit=true;break;}
    travel+=distanceToSurface*.82;
    if(travel>7.0)break;
  }

  vec3 background=mix(vec3(.045,.047,.061),vec3(.085,.073,.105),smoothstep(-.9,.9,uv.y));
  float vignette=1.0-smoothstep(.35,1.18,length(uv));
  background*=.72+.28*vignette;

  vec3 color=background;
  if(hit){
    vec3 p=ro+rd*travel;
    vec3 normal=surfaceNormal(p);
    vec3 light=normalize(vec3(-.52,.82,1.1));
    vec3 viewDirection=normalize(-rd);
    vec3 halfDirection=normalize(light+viewDirection);

    float diffuse=max(dot(normal,light),0.0);
    float softLight=max(dot(normal,normalize(vec3(.8,.12,.4))),0.0);
    float specular=pow(max(dot(normal,halfDirection),0.0),72.0);
    float broadSpecular=pow(max(dot(normal,halfDirection),0.0),14.0);
    float fresnel=pow(1.0-max(dot(normal,viewDirection),0.0),3.2);

    float vertical=smoothstep(-.62,.72,p.y);
    vec3 plum=vec3(.22,.075,.34);
    vec3 violet=vec3(.56,.28,.74);
    vec3 pearl=vec3(.83,.72,.86);
    vec3 copper=vec3(.68,.33,.20);
    vec3 base=mix(plum,violet,vertical);
    base=mix(base,pearl,smoothstep(.28,.88,normal.y)*.32);
    base=mix(base,copper,smoothstep(.35,.92,normal.x+normal.z*.24)*.22);

    color=base*(.20+.76*diffuse+.17*softLight);
    color+=vec3(1.0,.88,.97)*specular*1.12;
    color+=vec3(.68,.34,.94)*broadSpecular*.24;
    color+=mix(vec3(.30,.68,.69),vec3(.72,.40,.95),vertical)*fresnel*.58;
    color*=.94+.06*vignette;
    color=color/(vec3(1.0)+color);
  }

  gl_FragColor=vec4(pow(max(color,0.0),vec3(.95)),1.0);
}`;

function compile(gl:WebGLRenderingContext,type:number,source:string){
  const shader=gl.createShader(type);
  if(!shader)return null;
  gl.shaderSource(shader,source);
  gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function LearningMotionScene(){
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const pointerRef=useRef({x:0,y:0});

  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas)return;
    const gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'low-power'});
    if(!gl){canvas.dataset.render='fallback';return;}

    const vertex=compile(gl,gl.VERTEX_SHADER,vertexShader);
    const fragment=compile(gl,gl.FRAGMENT_SHADER,fragmentShader);
    if(!vertex||!fragment){canvas.dataset.render='fallback';return;}

    const program=gl.createProgram();
    if(!program){canvas.dataset.render='fallback';return;}
    gl.attachShader(program,vertex);
    gl.attachShader(program,fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
      gl.deleteProgram(program);
      canvas.dataset.render='fallback';
      return;
    }

    const buffer=gl.createBuffer();
    if(!buffer){gl.deleteProgram(program);canvas.dataset.render='fallback';return;}
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    gl.useProgram(program);

    const position=gl.getAttribLocation(program,'a_position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const resolution=gl.getUniformLocation(program,'u_resolution');
    const timeLocation=gl.getUniformLocation(program,'u_time');
    const pointer=gl.getUniformLocation(program,'u_pointer');
    const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0;
    let started=performance.now();
    let width=0,height=0;

    const render=(now:number)=>{
      const rect=canvas.getBoundingClientRect();
      const coarsePointer=window.matchMedia('(pointer: coarse)').matches;\n      const dpr=Math.min(window.devicePixelRatio||1,coarsePointer?1:1.25);
      const nextWidth=Math.max(1,Math.round(rect.width*dpr));
      const nextHeight=Math.max(1,Math.round(rect.height*dpr));
      if(nextWidth!==width||nextHeight!==height){
        width=nextWidth;height=nextHeight;
        canvas.width=width;canvas.height=height;
      }
      gl.viewport(0,0,width,height);
      gl.useProgram(program);
      gl.uniform2f(resolution,width,height);
      gl.uniform1f(timeLocation,reducedMotion.matches?0.35:(now-started)*.001);
      gl.uniform2f(pointer,pointerRef.current.x,pointerRef.current.y);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      canvas.dataset.render='ready';
    };

    const animate=(now:number)=>{
      render(now);
      if(!reducedMotion.matches)frame=window.requestAnimationFrame(animate);
    };
    const onMotionChange=()=>{
      window.cancelAnimationFrame(frame);
      frame=0;
      if(reducedMotion.matches){
        if(inView&&!document.hidden)render(performance.now());
      }else startAnimation();
    };
    let inView=false;
    const startAnimation=()=>{
      if(!inView||document.hidden)return;
      if(reducedMotion.matches){render(performance.now());return;}
      if(!frame){started=performance.now();frame=window.requestAnimationFrame(animate);}
    };
    const onVisibilityChange=()=>{
      if(document.hidden){window.cancelAnimationFrame(frame);frame=0;}
      else startAnimation();
    };
    const visibilityObserver=new IntersectionObserver(entries=>{
      inView=entries.some(entry=>entry.isIntersecting);
      if(inView)startAnimation();
      else{window.cancelAnimationFrame(frame);frame=0;}
    },{threshold:.01});
    const resizeObserver=new ResizeObserver(()=>{
      if(inView||reducedMotion.matches)render(performance.now());
    });
    visibilityObserver.observe(canvas);
    resizeObserver.observe(canvas);
    reducedMotion.addEventListener('change',onMotionChange);
    document.addEventListener('visibilitychange',onVisibilityChange);

    return ()=>{
      window.cancelAnimationFrame(frame);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      reducedMotion.removeEventListener('change',onMotionChange);
      document.removeEventListener('visibilitychange',onVisibilityChange);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  },[]);

  function updatePointer(event:ReactPointerEvent<HTMLDivElement>){
    if(event.pointerType==='touch')return;
    const bounds=event.currentTarget.getBoundingClientRect();
    pointerRef.current={
      x:Math.max(-1,Math.min(1,((event.clientX-bounds.left)/bounds.width)*2-1)),
      y:Math.max(-1,Math.min(1,((event.clientY-bounds.top)/bounds.height)*2-1))
    };
  }

  function resetPointer(){pointerRef.current={x:0,y:0};}

  return <div className="ec-home-artwork" onPointerMove={updatePointer} onPointerLeave={resetPointer}
    role="img" aria-label="An animated, sculptural three-dimensional loop in polished violet and warm metallic tones">
    <canvas ref={canvasRef} className="ec-home-artwork-canvas" aria-hidden="true"/>
    <div className="ec-home-artwork-caption" aria-hidden="true">
      <span>EDUCORE</span><i/> <span>LEARNING IN MOTION</span>
    </div>
  </div>;
}
