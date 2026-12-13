'use strict'
const id = name => document.getElementById(name)
const canvas=id('portrait'),stage=id('stage')
const ctx=canvas.getContext('2d'),bg=id('ambient'),sky=bg.getContext('2d')
const {sin,cos,abs,sqrt,max,min,exp,hypot,floor,atan2}=Math
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let active=!reduced.matches,t=0,age=2,px=0,py=0,tx=0,ty=0,tracking=false
let mouseX=-500,mouseY=-500
function rnd(x,y){let v=sin(x*123.23+y*73.7)*43758.545;return v-floor(v)}
function ink(c,col,v){let a=min(1,max(0,v));c.fillStyle='rgb('+col.map(x=>floor(x*a)).join(',')+')'}

function glyph(k,x,y){
 if(x<0||x>1||y<0||y>1)return false
 let d=abs(y-.5)
 if(k===0)return x<.2||x<1-max(0,d-.28)*1.12&&(x>.79-max(0,d-.2)*.85||d>.33)
 if(k===1){let a=abs(x-.5);return a<.114+y*.39&&(a>y*.39-.106||y>.61&&y<.765)}
 if(k===2)return x<.2||(y<.57&&x<1-max(0,abs(y-.285)-.13)&&(x>.78||y<.16||y>.42))||(y>.46&&abs(x-.46-(y-.46)*.84)<.135)
 return x<.2||abs(y-.49+.63*(x-.21))<.123||y>.4&&abs(y-.4-.8*(x-.36))<.142
}

function drawHunter(){
 const pulse=sin(Math.PI*max(0,1-age*2.5))
 const blink=1-.98*max(Math.pow(max(0,cos(1.45*t+2)),95),pulse)
 const accent=[255,46,55],paper=[255,241,225]
 ctx.clearRect(0,0,1400,440)
 ctx.font='bold 10px Consolas,monospace'
 const sweep=sin(t*.95)*54
 for(let j=0;j<44;j++){
  for(let i=0;i<233;i++){
   const X=(i-116)*.6,Y=j-21.5,u=rnd(i,j),q=rnd(i,j+floor(t*5))
   let col=accent,v=0,ch=' '
   const k=min(3,max(0,Math.round(X/24+1.5)))
   const a=(X-(k-1.5)*24)/18+.5,b=(Y+11)/16+.5
   if(glyph(k,a,b)){
    const edge=!glyph(k,a+.046,b)||!glyph(k,a-.046,b)||!glyph(k,a,b+.07)||!glyph(k,a,b-.07)
    col=paper
    v=(edge?1:.48+.4*u+.12*q)+.21*exp(-abs(X-sweep)*.15)
    ch='@#8%$'[floor(u*5)]
   }
   const dx=abs(X)-26,dy=Y-9+dx*.21
   const d=7.8*blink*(1-Math.pow(abs(dx/23),1.68))-abs(dy)
   if(d> -1.3&&abs(dx)<24){
    col=accent
    v=1.1*exp(min(0,d)*2)
    if(d>=0){
     const rx=dx-px*11*Math.sign(X),ry=dy-py*3,r=hypot(rx,ry)
     v=(.45+.52*u)*min(1,.32+d*.42)
     if(r<7.6){
      v=.58+.24*sin(36*atan2(ry,rx)+sin(.75*r))+.3*u+.4*exp(-abs(r-4))
      if(r<2.8+.32*sin(t*2)||r>7)v=.055
      if(abs(r-3.3)<.48)v=1.42
      if(hypot(rx+2.6,ry+2.55)<1.22){col=paper;v=1.35}
     }
    }
    v*=1.2+pulse
   }else if(Y> -2&&abs(dx)<26){
    v=.5*exp(d*.53)*q
    if(Y>11&&Y<20&&u>.6&&abs(X)%9<1)v+=.42*q
   }
   if(v>.13){
    if(v>1)col=col.map(z=>z+(255-z)*min(1,(v-1)*1.65))
    if(ch===' ')ch=' .:;=+ox%#@'[min(10,floor(v*9+u))]
    ink(ctx,col,v);ctx.fillText(ch,i*6,9+j*10)
   }
  }
 }
}
// Keep pointer redraws local, independent of the slow background wave.
const trail=document.createElement('canvas')
trail.id='trail'
trail.setAttribute('aria-hidden','true')
bg.after(trail)
const brush=trail.getContext('2d'),radius=170
function drawTrail(){
 if(!tracking){trail.hidden=true;return}
 trail.hidden=false
 const left=Math.round(mouseX)-radius,top=Math.round(mouseY)-radius
 trail.style.transform='translate3d('+left+'px,'+top+'px,0)'
 brush.clearRect(0,0,2*radius,2*radius)
 brush.fillStyle='#ff424a'
 for(let x=Math.ceil(left/13)*13;x<left+2*radius;x+=13){
  for(let y=Math.ceil(top/16)*16;y<top+2*radius;y+=16){
   const dx=x-mouseX,dy=y-mouseY,r=sqrt(dx*dx+dy*dy)
   if(r>=radius)continue
   const near=exp(-r*.012)*min(1,(radius-r)/48)
   brush.globalAlpha=near*.72
   const offset=near*19*sin(r*.055-t*8)/(r+1)
   brush.fillText(':~+x*'[min(4,floor(rnd(x,y)*2+near*3))],x-left+offset*dx,y-top+offset*dy)
  }
 }
}
function ambient(){
 const w=bg.clientWidth,h=bg.clientHeight
 sky.clearRect(0,0,w,h)
 sky.font='11px monospace'
 const scroll=scrollY*.09
 const step=max(1,Math.round(sqrt(w*h/1700000)))
 for(let x=0;x<w;x+=13*step){
  const wave=h*(.54+.17*sin(x*.005+t*.29)+.07*sin(x*.009-t*.35))
  for(let y=0;y<h+16;y+=16*step){
   const u=rnd(x,y)
   const band=abs(y-wave+scroll)
   const glow=exp(-band*.012)*(.25+.75*Math.pow(abs(2*x/w-1),2))
   const intensity=.035+u*.045+glow*.36
   sky.fillStyle='rgba(244,72,79,'+intensity+')'
   sky.fillText('..:~+x*'[min(6,floor(u*3+glow*3))],x,y+3*sin(x*.025+t*.45))
  }
 }
}
function resize(){
 const scale=min(2,devicePixelRatio)
 bg.width=innerWidth*scale;bg.height=innerHeight*scale;sky.setTransform(scale,0,0,scale,0,0)
 trail.width=trail.height=2*radius*scale
 trail.style.width=trail.style.height=2*radius+'px'
 brush.setTransform(scale,0,0,scale,0,0)
 brush.font='12px monospace'
 ambient();drawHunter()
}
function track(e){
 mouseX=e.clientX
 mouseY=e.clientY
 tracking=true
}
function release(){
 tracking=false
 mouseX=mouseY=-500
}
addEventListener('pointermove',track)
addEventListener('pointerdown',track)
document.documentElement.addEventListener('pointerleave',release)
addEventListener('pointercancel',release)
addEventListener('blur',release)
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release()})
stage.onpointerdown=()=>{age=0}
stage.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();age=0}}
addEventListener('resize',resize)
resize()
let last=0,lastBg=0
function frame(now){
 requestAnimationFrame(frame)
 if(!active)return
 const dt=min(.08,(now-last)/1000);last=now;t+=dt;age+=dt
 const box=stage.getBoundingClientRect()
 if(tracking){
  // The eyes sit on row 31 of the 44-row portrait.
  tx=Math.tanh((mouseX-box.left-box.width/2)/(box.width*.4))
  ty=Math.tanh((mouseY-box.top-box.height*31/44)/(box.height*.56))
 }else{tx=.64*sin(t*1.25);ty=.44*sin(t*1.8)}
 const follow=tracking?1:1-exp(-dt*12)
 px+=(tx-px)*follow;py+=(ty-py)*follow
 drawTrail()
 if(box.bottom>0)drawHunter()
 if(now-lastBg>65){ambient();lastBg=now}
}
requestAnimationFrame(frame)
