(() => {
  const canvas = document.querySelector('.cyber-globe');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const TAU = Math.PI * 2;
  const tilt = -0.22;
  let angle = 0.55, clock = 0, last = 0, handle = 0, size = 500;
  let paused = document.body.classList.contains('motion-off');
  const latitudes = [-60, -40, -20, 0, 20, 40, 60];
  const sphere = (latitude, longitude, radius = 1) => {
    const a = latitude * Math.PI / 180, b = longitude * Math.PI / 180;
    return [radius * Math.cos(a) * Math.sin(b), radius * Math.sin(a), radius * Math.cos(a) * Math.cos(b)];
  };
  const project = ([x,y,z]) => {
    const xx = x * Math.cos(angle) + z * Math.sin(angle);
    const zz = z * Math.cos(angle) - x * Math.sin(angle);
    const yy = y * Math.cos(tilt) - zz * Math.sin(tilt);
    const depth = zz * Math.cos(tilt) + y * Math.sin(tilt);
    const scale = 3.6 / (3.6 - depth);
    return { x: size * .53 + xx * size * .335 * scale,
      y: size * .44 - yy * size * .335 * scale, z: depth };
  };
  const lines = [];
  for (const lat of latitudes) {
    const points = []; for(let lon=0;lon<=360;lon+=4) points.push(sphere(lat,lon));
    lines.push(points);
  }
  for(let lon=0;lon<360;lon+=20) {
    const points = []; for(let lat=-90;lat<=90;lat+=4) points.push(sphere(lat,lon));
    lines.push(points);
  }
  // Selected connection nodes give the sphere the visual language of a global network.
  const nodes = [[34,-7],[48,2],[51,0],[40,-74],[37,-122],[-23,-46],[-34,18],[25,55],[1,104],[35,140],[-34,151],[6,-4],[14,-17],[30,31],[19,73],[52,13]].map(([a,b])=>sphere(a,b,1.013));
  const routes = [[0,1],[0,3],[0,11],[1,7],[3,4],[3,5],[7,8],[8,9],[8,10],[11,12],[11,6],[1,15],[7,14],[0,13]];
  const arcPoint = (a,b,t) => {
    const x=a[0]*(1-t)+b[0]*t,y=a[1]*(1-t)+b[1]*t,z=a[2]*(1-t)+b[2]*t;
    const norm=Math.hypot(x,y,z), r=1.02+Math.sin(Math.PI*t)*.17;
    return [x/norm*r,y/norm*r,z/norm*r];
  };
  const strokeSegment = (a,b,alpha,width=1) => {
    ctx.strokeStyle=`rgba(255,92,118,${alpha})`;ctx.lineWidth=width;
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  };
  const draw = () => {
    ctx.clearRect(0,0,size,size);
    const centerX=size*.53, centerY=size*.44;
    const halo=ctx.createRadialGradient(centerX,centerY,0,centerX,centerY,size*.46);
    halo.addColorStop(0,'rgba(122,27,54,.3)');halo.addColorStop(.65,'rgba(99,22,43,.14)');halo.addColorStop(1,'rgba(99,22,43,0)');
    ctx.fillStyle=halo;ctx.fillRect(0,0,size,size);
    // Fine orbital ring, with a slowly moving signal marker.
    ctx.strokeStyle='rgba(255,111,135,.2)';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(centerX,centerY,size*.43,size*.37,-.25,0,TAU);ctx.stroke();
    const orbit=clock*.3;ctx.fillStyle='#ffabb9';
    ctx.beginPath();ctx.arc(centerX+Math.cos(orbit)*size*.43,centerY+Math.sin(orbit)*size*.37,2.2,0,TAU);ctx.fill();
    for(const points of lines) {
      let previous=project(points[0]);
      for(let i=1;i<points.length;i++) {
        const current=project(points[i]), depth=(previous.z+current.z)/2;
        strokeSegment(previous,current,depth>0?.24+depth*.34:.07,depth>0?1:.65);
        previous=current;
      }
    }
    routes.forEach(([from,to],index)=>{
      let previous=project(arcPoint(nodes[from],nodes[to],0));
      for(let step=1;step<=40;step++) {
        const point=project(arcPoint(nodes[from],nodes[to],step/40));
        if(previous.z>0&&point.z>0) strokeSegment(previous,point,.55,1.1);
        previous=point;
      }
      const signal=project(arcPoint(nodes[from],nodes[to],(clock*.15+index*.123)%1));
      if(signal.z>0) {
        ctx.fillStyle='#ffe3ea';ctx.shadowColor='#ff4868';ctx.shadowBlur=7;
        ctx.beginPath();ctx.arc(signal.x,signal.y,1.65,0,TAU);ctx.fill();ctx.shadowBlur=0;
      }
    });
    nodes.forEach((node,index)=>{
      const p=project(node);if(p.z<0)return;
      const pulse=(Math.sin(clock*2+index)+1)/2;
      ctx.strokeStyle=`rgba(255,117,140,${.2+pulse*.2})`;ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(p.x,p.y,5+pulse*3,0,TAU);ctx.stroke();
      ctx.fillStyle='#ffd2dc';ctx.beginPath();ctx.arc(p.x,p.y,2.2,0,TAU);ctx.fill();
    });
    canvas.dataset.rotation=angle.toFixed(4);
  };
  const frame = timestamp => {
    handle=0;
    if(paused || document.hidden){last=0;return;}
    const elapsed=last?Math.min((timestamp-last)/1000,.05):0;
    last=timestamp;clock+=elapsed;angle+=elapsed*.17;draw();
    handle=requestAnimationFrame(frame);
  };
  const start = () => {if(!handle&&!paused&&!document.hidden){last=0;handle=requestAnimationFrame(frame);}};
  const stop = () => {if(handle)cancelAnimationFrame(handle);handle=0;last=0;};
  const resize = () => {
    size=Math.max(1,canvas.getBoundingClientRect().width);
    const pixelRatio=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(size*pixelRatio);canvas.height=Math.round(size*pixelRatio);
    ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);draw();
  };
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  document.addEventListener('bastion-motionchange',event=>{
    paused=event.detail.paused;paused?stop():start();draw();
  });
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  resize();start();
})();
