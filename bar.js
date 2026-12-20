(function(){
  const chains=["Chaîne 1","Chaîne 2","Chaîne 3","Chaîne 4"];
  const cart=window.LME.cart;
  let selectedType="collier", selectedChain=0, selectedCharms=[], charmPositions=[];
  const params=new URLSearchParams(location.search);
  const editIndexRaw=params.get("edit");
  const editingCartIndex=editIndexRaw!==null && /^\d+$/.test(editIndexRaw) ? Number(editIndexRaw) : -1;
  const types={
    collier:{label:"Collier",base:12,chain:true},
    bracelet:{label:"Bracelet",base:9,chain:true},
    "porte-cle":{label:"Porte-clés",base:7,chain:false},
    boucles:{label:"Boucles d’oreilles (la paire)",base:7,chain:false},
    chaussures:{label:"Bijoux de chaussures",base:5,chain:false}
  };
  function charmInfo(charm){
    const btn=Array.from(document.querySelectorAll(".charmBtn"))[Number(charm)];
    const image=btn?.querySelector("img"); const label=btn?.querySelector("b");
    const name=label?label.textContent.replace(/\s*·\s*1\s*€\s*$/," ").trim():`Charm ${Number(charm)+1}`;
    return {name:name.replace(/\s+/g," ").trim(),src:image?.src||"",alt:image?.alt||name};
  }
  function defaultPosition(index,total){
    const angle=(Math.PI/4)+(Math.PI/2)*(total<=1?.5:index/(total-1));
    return {x:.5+.31*Math.cos(angle),y:.5+.31*Math.sin(angle)};
  }
  function ensurePositions(){
    if(selectedType==="boucles")return;
    while(charmPositions.length<selectedCharms.length)charmPositions.push(defaultPosition(charmPositions.length,selectedCharms.length));
    charmPositions=charmPositions.slice(0,selectedCharms.length);
  }
  function chooseType(type){
    if(!types[type])return;
    selectedType=type;
    document.querySelectorAll(".typeChoice").forEach(label=>{
      const radio=label.querySelector('input[name="jewelType"]');
      const active=radio?.value===type;
      label.style.border=active?"2px solid var(--gold)":"1px solid var(--line)";
      label.classList.toggle("active",active);
      if(radio)radio.checked=active;
    });
    const hasChain=types[type].chain;
    const chainSection=document.getElementById("chainSection");
    if(chainSection)chainSection.style.display=hasChain?"block":"none";
    const preview=document.querySelector(".chainPreview");
    if(preview)preview.style.display=hasChain?"":"none";
    const intro=document.querySelector(".charmOrderIntro");
    if(intro)intro.textContent=type==="boucles"
      ?"Chaque sélection crée une paire avec deux charms identiques. L’ordre est automatiquement identique sur les deux boucles."
      :"Déplace directement tes charms sur la chaîne avec ton doigt ou ta souris. Tu peux aussi les réorganiser dans la liste ci-dessous.";
    ensurePositions();renderPlaced();renderSummary();
  }
  function chooseChain(i){selectedChain=i;document.querySelectorAll(".chainChoice").forEach((b,j)=>b.classList.toggle("active",j===i));renderSummary();}
  function addCharm(i){
    if(selectedType==="boucles") selectedCharms.push(i,i);
    else {selectedCharms.push(i);charmPositions.push(defaultPosition(charmPositions.length,selectedCharms.length));}
    renderPlaced();renderSummary();
  }
  function removeCharm(index){
    if(selectedType==="boucles"){
      const charm=selectedCharms[index];selectedCharms=selectedCharms.filter(c=>c!==charm);
    }else {selectedCharms.splice(index,1);charmPositions.splice(index,1);}
    renderPlaced();renderSummary();
  }
  function moveSelectedCharm(index,direction){
    if(selectedType==="boucles")return;
    const target=index+direction;if(target<0||target>=selectedCharms.length)return;
    [selectedCharms[index],selectedCharms[target]]=[selectedCharms[target],selectedCharms[index]];
    [charmPositions[index],charmPositions[target]]=[charmPositions[target],charmPositions[index]];
    renderPlaced();renderSummary();
  }
  function makeDraggable(img,index){
    let startX=0,startY=0,moved=false;
    img.addEventListener("pointerdown",event=>{
      if(selectedType==="boucles")return;
      event.preventDefault();event.stopPropagation();
      startX=event.clientX;startY=event.clientY;moved=false;
      img.classList.add("isDragging");
      try{img.setPointerCapture(event.pointerId);}catch(e){}
    });
    img.addEventListener("pointermove",event=>{
      if(!img.hasPointerCapture?.(event.pointerId))return;
      const rect=document.querySelector(".jewel").getBoundingClientRect();
      if(Math.abs(event.clientX-startX)+Math.abs(event.clientY-startY)>3)moved=true;
      const x=Math.max(.045,Math.min(.955,(event.clientX-rect.left)/rect.width));
      const y=Math.max(.06,Math.min(.94,(event.clientY-rect.top)/rect.height));
      charmPositions[index]={x,y};img.style.left=(x*100)+"%";img.style.top=(y*100)+"%";
    });
    const finish=()=>{img.classList.remove("isDragging");img.dataset.dragged=moved?"1":"0";};
    img.addEventListener("pointerup",finish);img.addEventListener("pointercancel",finish);
    img.addEventListener("click",()=>{if(img.dataset.dragged==="1"){img.dataset.dragged="0";return;}removeCharm(index);});
  }
  function renderCharmOrder(){
    const list=document.getElementById("selectedCharmOrder");if(!list)return;list.innerHTML="";
    if(!selectedCharms.length){const empty=document.createElement("li");empty.className="charmOrderEmpty";empty.textContent="Aucun charm sélectionné pour le moment. Ajoute d’abord tes charms dans les collections ci-dessus.";list.appendChild(empty);return;}
    const display=selectedType==="boucles"?selectedCharms.filter((c,i)=>i%2===0):selectedCharms;
    display.forEach((charm,index)=>{
      const info=charmInfo(charm);const item=document.createElement("li");item.className="charmOrderItem";
      const number=document.createElement("span");number.className="charmOrderNumber";number.textContent=String(index+1);
      const img=document.createElement("img");img.src=info.src;img.alt=info.alt;
      const name=document.createElement("span");name.className="charmOrderName";name.textContent=selectedType==="boucles"?info.name+" (paire)":info.name;
      const actions=document.createElement("div");actions.className="charmOrderActions";
      if(selectedType!=="boucles"){
        const up=document.createElement("button");up.type="button";up.className="charmOrderMove";up.textContent="↑";up.disabled=index===0;up.addEventListener("click",()=>moveSelectedCharm(index,-1));
        const down=document.createElement("button");down.type="button";down.className="charmOrderMove";down.textContent="↓";down.disabled=index===display.length-1;down.addEventListener("click",()=>moveSelectedCharm(index,1));
        actions.append(up,down);
      }
      const remove=document.createElement("button");remove.type="button";remove.className="charmOrderMove";remove.textContent="×";remove.setAttribute("aria-label","Retirer "+info.name);remove.addEventListener("click",()=>removeCharm(selectedType==="boucles"?index*2:index));
      actions.append(remove);item.append(number,img,name,actions);list.appendChild(item);
    });
  }
  function renderPlaced(){
    const placed=document.getElementById("placed");if(!placed)return;placed.innerHTML="";
    const shown=selectedType==="boucles"?selectedCharms.filter((c,i)=>i%2===0):selectedCharms;
    if(selectedType!=="boucles")ensurePositions();
    shown.forEach((charm,index)=>{
      const info=charmInfo(charm);if(!info.src)return;
      const img=document.createElement("img");img.className="placed";img.src=info.src;img.alt=info.alt;
      const pos=selectedType==="boucles"?{x:.5,y:.5}:charmPositions[index];
      img.style.left=(pos.x*100)+"%";img.style.top=(pos.y*100)+"%";img.style.transform="translate(-50%,-50%)";
      img.title=selectedType==="boucles"?"Charm de la paire":"Fais glisser pour déplacer · Clique pour retirer";
      if(selectedType!=="boucles")makeDraggable(img,index);
      else img.style.pointerEvents="none";
      placed.appendChild(img);
    });
    const count=document.getElementById("count");if(count)count.textContent=selectedType==="boucles"?`${shown.length} paire${shown.length>1?"s":""}`:`${selectedCharms.length} charm${selectedCharms.length>1?"s":""}`;
    renderCharmOrder();
  }
  function renderSummary(){
    const rows=document.getElementById("rows");if(!rows)return;
    const config=types[selectedType], count=selectedCharms.length;
    rows.innerHTML=`<div><span>${config.label}${config.chain?" — "+chains[selectedChain]:""}</span><strong>${config.base} €</strong></div>`;
    if(selectedType==="boucles"){
      for(let i=0;i<selectedCharms.length;i+=2){const info=charmInfo(selectedCharms[i]);rows.innerHTML+=`<div><span>${info.name} (2 identiques)</span><strong>2 €</strong></div>`;}
    }else selectedCharms.forEach(charm=>{const info=charmInfo(charm);rows.innerHTML+=`<div><span>${info.name}</span><strong>1 €</strong></div>`;});
    const total=document.getElementById("total");if(total)total.textContent=(config.base+count)+" €";
  }
  function addConfiguredToCart(){
    if(selectedType==="boucles" && (!selectedCharms.length || selectedCharms.length%2!==0)){alert("Choisis au moins une breloque pour créer ta paire.");return;}
    const config=types[selectedType], count=selectedCharms.length;
    const item={type:selectedType,chain:config.chain?selectedChain:null,charms:[...selectedCharms],charmNames:selectedCharms.map(ch=>charmInfo(ch).name),positions:charmPositions.map(p=>({x:p.x,y:p.y})),price:config.base+count};
    if(editingCartIndex>=0&&cart[editingCartIndex]&&!(cart[editingCartIndex].type||"").startsWith("catalogue-"))cart[editingCartIndex]=item;else cart.push(item);
    window.LME.saveCart();window.location.href="panier.html?ajoute=1";
  }
  window.chooseType=chooseType;window.chooseChain=chooseChain;window.addCharm=addCharm;window.removeCharm=removeCharm;window.addConfiguredToCart=addConfiguredToCart;
  if(editingCartIndex>=0&&cart[editingCartIndex]&&!(cart[editingCartIndex].type||"").startsWith("catalogue-")){
    const item=cart[editingCartIndex];selectedType=types[item.type]?item.type:"collier";selectedChain=Number(item.chain)||0;selectedCharms=Array.isArray(item.charms)?[...item.charms]:[];charmPositions=Array.isArray(item.positions)?item.positions.map(p=>({x:Number(p.x),y:Number(p.y)})):[];
  }
  chooseType(selectedType);chooseChain(selectedChain);renderPlaced();renderSummary();
})();
