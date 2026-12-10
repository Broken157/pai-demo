(() => {
  const roles = {
    pedido: ["Pedido", "A pessoa informa o objetivo e o resultado que quer conferir."],
    principal: ["Agente principal", "Interpreta o pedido, escolhe um percurso proporcional e integra as evidências."],
    contexto: ["Contexto", "Localiza só as fontes autorizadas necessárias para este trabalho."],
    skills: ["Skills", "Carrega um procedimento reutilizável quando ele ajuda a executar ou verificar a tarefa."],
    scripts: ["Ferramentas", "Executa verificações determinísticas, como estado ou mudanças no Git, sem exigir inferência para cada etapa."],
    agentes: ["Especialistas", "Um agente de escopo próprio pode revisar uma parte da tarefa quando houver autorização e benefício verificável."],
    aprovacao: ["Aprovação", "A pessoa confere a versão e o destino antes de autorizar a publicação."],
    qa: ["Verificação", "Compara o resultado aos critérios, registra o que passou e explicita os limites."],
    resultado: ["Entrega", "O principal reúne o resultado, as fontes e as verificações para quem fez o pedido."]
  };
  const routes = {
    rotina: ["pedido","principal","scripts","qa","resultado"],
    revisao: ["pedido","principal","contexto","skills","agentes","qa","resultado"],
    publicar: ["pedido","principal","contexto","skills","qa","aprovacao","resultado"]
  };
  const edges = Object.values(routes).flatMap(route => route.slice(1).map((id,i)=>[route[i],id]));
  const unique = [...new Map(edges.map(pair=>[pair.join("/"),pair])).values()];
  const stage = document.querySelector("#network-stage");
  const canvas = document.querySelector("#network-canvas");
  const ctx = canvas.getContext("2d");
  const nodes = [...stage.querySelectorAll("[data-node]")];
  const scenarios = [...document.querySelectorAll("[data-scenario]")];
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const next = document.querySelector("#next-node");
  const name = document.querySelector("#node-name");
  const detail = document.querySelector("#node-detail");
  const position = document.querySelector("#network-position");
  let route = routes.rotina, index = 0, selected = route[0], frame = 0, since = 0, w=0,h=0;

  function render(now = 0) {
    if (!ctx || !w) return;
    const surface = stage.getBoundingClientRect();
    const points = Object.fromEntries(nodes.map(node => { const b=node.getBoundingClientRect(); return [node.dataset.node,[b.left-surface.left+b.width/2,b.top-surface.top+b.height/2]]; }));
    ctx.clearRect(0,0,w,h);
    unique.forEach(([from,to]) => {
      const [x,y]=points[from], [xx,yy]=points[to];
      const i=route.indexOf(from);
      const inRoute=i>=0 && route[i+1]===to;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.bezierCurveTo((x+xx)/2,y,(x+xx)/2,yy,xx,yy);
      ctx.strokeStyle=inRoute?(i<index?"#ff9d65":"#975a40"):"#343a49";
      ctx.lineWidth=inRoute?2:1; ctx.stroke();
      if(inRoute && i===index-1 && !motion.matches && now-since<650) {
        const t=Math.min(1,(now-since)/650), w1=1-t, mx=(x+xx)/2;
        const px=w1**3*x+3*w1*w1*t*mx+3*w1*t*t*mx+t**3*xx;
        const py=w1**3*y+3*w1*w1*t*y+3*w1*t*t*yy+t**3*yy;
        ctx.beginPath(); ctx.arc(px,py,4,0,Math.PI*2);ctx.fillStyle="#ffe2b7";ctx.fill();
      }
    });
    if(!motion.matches && now-since<650) frame=requestAnimationFrame(render);
  }

  function draw() {
    if (!ctx) return;
    cancelAnimationFrame(frame); since=performance.now(); frame=requestAnimationFrame(render);
  }
  function resize() {
    if (!ctx) return;
    const bounds=stage.getBoundingClientRect(), ratio=Math.min(devicePixelRatio||1,2);
    w=bounds.width; h=bounds.height;
    canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0); draw();
  }
  function paint() {
    nodes.forEach(node => {
      const id=node.dataset.node;
      node.setAttribute("aria-pressed",String(id===selected));
      node.classList.toggle("is-path",route.includes(id));
      node.classList.toggle("is-complete",route.indexOf(id)>=0 && route.indexOf(id)<index);
    });
    position.textContent=selected===route[index]?"Etapa "+(index+1)+" de "+route.length:"Explorar nó";
    name.textContent=roles[selected][0]; detail.textContent=roles[selected][1];
    next.disabled=index===route.length-1;
    draw();
  }
  function choose(button) {
    scenarios.forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
    route=routes[button.dataset.scenario];index=0;selected=route[index];paint();
  }
  scenarios.forEach(button=>button.addEventListener("click",()=>choose(button)));
  nodes.forEach(node=>node.addEventListener("click",()=>{selected=node.dataset.node;paint();}));
  next.addEventListener("click",()=>{index+=1;selected=route[index];paint();});
  document.querySelector("#restart-network").addEventListener("click",()=>{index=0;selected=route[index];paint();});
  new ResizeObserver(resize).observe(stage); resize(); choose(scenarios[0]);
})();
