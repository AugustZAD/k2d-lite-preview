// Author coordinates use the 1152-wide source art. K2D uses model pixels.
const scale = 32 / 15;
const rad = Math.PI / 180;
const clamp = t => Math.max(0, Math.min(1,t));
const smooth = (a,b,x) => {
  const t = clamp((x-a)/(b-a));
  return t*t*(3-2*t);
};
export function sample(rows, t, eased=false) {
  let i = 1;
  while (i < rows.length-1 && rows[i][0] < t) i++;
  const a = rows[i-1], b = rows[i];
  const u = eased ? smooth(a[0],b[0],t) : clamp((t-a[0])/(b[0]-a[0]));
  return a.slice(1).map((x,j) => x+(b[j+1]-x)*u);
}
function polygon(c, points) {
  c.moveTo(...points[0]);
  for (const p of points.slice(1)) c.lineTo(...p);
  c.closePath();
}
function bounds(points) {
  const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
  const x=Math.min(...xs)-2, y=Math.min(...ys)-2;
  return [x,y,Math.max(...xs)-x+2,Math.max(...ys)-y+2];
}

// Canvas is used only at binding time. All animation goes through K2D grid meshes.
function cut(part, sources) {
  const [x,y,w,h]=part.rect || bounds(part.poly);
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const c=canvas.getContext('2d');
  c.translate(-x,-y);
  if (part.poly) { c.beginPath(); polygon(c,part.poly); c.clip(); }
  if (part.clip) { c.beginPath(); c.rect(...part.clip); c.clip(); }
  sources[part.src](c,part.fg);
  const f=part.fill;
  if (f) {
    // Subtract protected areas only inside the patch polygons.
    c.beginPath();
    for (const poly of f.polys) polygon(c,poly);
    c.clip();
    c.beginPath(); c.rect(x,y,w,h);
    for (const rect of f.keep || []) c.rect(...rect);
    c.clip('evenodd');
    c.clearRect(x,y,w,h);
    const line=f.line ?? y;
    c.save(); c.beginPath(); c.rect(x,line,w,y+h-line); c.clip();
    sources[f.src](c); c.restore();
    if (f.slope) {
      const edge=([a,b,k],v)=>a+(v-b)*k;
      const [l,r]=f.limit;
      c.beginPath();
      polygon(c,[[edge(l,y),y],[edge(r,y),y],[edge(r,line),line],[edge(l,line),line]]);
      c.clip();
      c.translate(0,line); c.scale(1,-1/f.slope); c.translate(0,-line);
      sources[f.src](c);
    }
  }
  if (part.shadow) {
    const [dy,alpha,blur]=part.shadow;
    c.setTransform(1,0,0,1,0,0);
    c.globalCompositeOperation='source-atop';
    const g=c.createRadialGradient(part.bone[1]-x,part.bone[2]-y+dy,0,
      part.bone[1]-x,part.bone[2]-y+dy,blur*10);
    g.addColorStop(0,'rgba(0,0,0,'+alpha+')'); g.addColorStop(1,'transparent');
    c.fillStyle=g; c.fillRect(0,0,w,h);
  }
  return {canvas,x,y,w,h};
}

function bind(part,L,ox,oy) {
  let map;
  if (part.upper || part.bone) L.rigMap=(x,y,out)=>{
    map(x/scale-ox,y/scale-oy,out);
    out[0]=(out[0]+ox)*scale; out[1]=(out[1]+oy)*scale;
  };
  return (phase,keys)=>{
    L.opacity=(part.fade ? smooth(...part.fade,phase) : 1) *
      (part.out ? 1-smooth(...part.out,phase) : 1);
    L.hidden=L.opacity<=.003;
    if (L.hidden || !L.rigMap) return;
    const [index,px,py,a,b,len]=part.upper || part.bone;
    const [ex,ey,angle,length]=keys.slice(index*4,index*4+4);
    if (part.upper) {
      const arc=b*smooth(1,8,phase);
      map=(x,y,o)=>{
        const t=clamp((y-a)/(py-a));
        o[0]=x+(ex-px)*t**1.25+arc*Math.sin(Math.PI*t);
        o[1]=y+(ey-py)*t;
      };
      return;
    }
    const [offset,turn,s,w]=part.adjust ? sample(part.adjust,phase,true) : [0,0,1,1];
    const dist=b*length+offset;
    const tx=ex+Math.sin(angle*rad)*dist, ty=ey+Math.cos(angle*rad)*dist;
    const sa=Math.sin(a*rad), ca=Math.cos(a*rad);
    const st=Math.sin((angle+turn)*rad), ct=Math.cos((angle+turn)*rad);
    const stretch=s*(len ? length/len : 1);
    const warp=part.warp, curl=warp && smooth(warp[0],warp[1],phase);
    map=(x,y,o)=>{
      if (curl) {
        const amount=curl*smooth(warp[2],warp[3],y);
        x+=amount*warp[6]*smooth(warp[4],warp[5],x);
        y+=amount*warp[7];
      }
      const u=((x-px)*sa+(y-py)*ca)*stretch;
      const v=((x-px)*ca-(y-py)*sa)*w;
      o[0]=tx+u*st+v*ct; o[1]=ty+u*ct-v*st;
    };
  };
}

export function bindRig(d,coat) {
  const [ox,oy]=d.origin;
  const states=[d.fromState,d.toState];
  const sources=states.map((state,i)=>{
    const layers=coat.filter(L=>(L.pose || 'stand')===state);
    if (!layers.length) throw Error('Missing rig state '+state);
    const [dx,dy]=d.offset?.[i] || [0,0];
    return (c,fg)=>{
      for (const L of layers) if ((L.slot==='fg')===!!fg)
        c.drawImage(L.img,L.x/scale-ox-dx,L.y/scale-oy-dy,L.w/scale,L.h/scale);
    };
  });
  const layers=[], updates=[];
  for (const part of d.parts) {
    const {canvas,x,y,w,h}=cut(part,sources);
    const L={name:'rig_'+states.join('_')+'_'+layers.length,seq:true,hidden:true,
      neckFollow:true,path:'上半身',blend:'normal',outfit:coat[0].outfit,slot:part.slot,
      x:(x+ox)*scale,y:(y+oy)*scale,w:w*scale,h:h*scale,img:canvas};
    updates.push(bind(part,L,ox,oy));
    layers.push(L);
  }
  const last=d.keys.length-1;
  const timeline=(d.phases || d.keys.map((_,i)=>i)).map((p,i,arr)=>
    [.45*i/(arr.length-1)+.55*p/last,p]);
  const curves=d.keys.map((row,i)=>[i,...row]);
  return {from:d.fromState,to:d.toState,layers,updates,timeline,curves,finish:d.finish};
}

// The baked pack and raw v1 test files keep their original timing.
export const defaultMotion = {
  duration:.25, ease:1.25, dipEnd:.16, swayPeak:.4, settleStart:.628,
  dip:2.45, overshoot:.94, damping:2, reboundTurns:.75, counterSway:1.32,
  shift:1.55, rotation:.00245, roll:1.1, nod:.61
};

export function composeRig(template, binding) {
  const {v,fromState,toState,tracks,phases}=template;
  const {rest,...art}=binding;
  if (v!==1 || tracks.length<2 || !rest.length) throw Error('Invalid motion template');
  const keys=tracks.map(row=>{
    if (row.length!==4*rest.length) throw Error('Rig chain count mismatch');
    return rest.flatMap(([x,y,angle,length,unit=length],i)=>{
      const j=i*4;
      return [x+row[j]*unit,y+row[j+1]*unit,angle+row[j+2],length*row[j+3]];
    });
  });
  const data={v,fromState,toState,...art,keys};
  if (phases) data.phases=phases.map(p=>p*(keys.length-1));
  return data;
}

export async function rigTable(eng,coat,q,countTexture,root='./callum_rig/', binding, onlyFiles) {
  const table=new Map();
  const read=async file=>{
    const r=await fetch(file,{cache:'no-cache'});
    if (!r.ok) throw Error(file+' HTTP '+r.status);
    return r.json();
  };
  const override=q.get('rigtest')==='1' && q.get('rigfile');
  const [files,bindings]=override ? [[override],null] :
    await Promise.all([onlyFiles ?? read(root+'index.json?v=35nic105e'),binding ?? read(root+'binding.json?v=35nic105e')]);
  await Promise.all(files.map(async file=>{
    try {
      const source=await read(override ? file : './rig_templates/'+file+'?v=35nic105e');
      const d=override ? source : composeRig(source,bindings[file]);
      if (d.v!==1 || d.keys.length<2 || !d.parts.length) throw Error('Invalid rig '+file);
      let rig;
      const get=()=>rig ||= eng.installRig(d,coat,countTexture,source.motion);
      table.set(d.fromState+'/'+d.toState,get);
      table.set(d.toState+'/'+d.fromState,get);
    } catch(e) { console.warn('Rig unavailable',file,e); }
  }));
  return table;
}
