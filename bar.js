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
  function chooseType(type){
    if(!types[type])return;
    const wasChain=!!types[selectedType]?.chain;
    const willBeChain=!!types[type].chain;
    if(willBeChain&&!wasChain) charmPositions=selectedCharms.map(()=>null);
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
      :"Choisis l’ordre de placement de tes charms, de gauche à droite. Utilise les flèches pour les déplacer.";
    renderSummary();
  }
  function chooseChain(i){selectedChain=i;document.querySelectorAll(".chainChoice").forEach((b,j)=>b.classList.toggle("active",j===i));renderSummary();}
  function addCharm(i){
    if(selectedType==="boucles") selectedCharms.push(i,i);
    else selectedCharms.push(i);
    renderPlaced();renderSummary();
  }
  function removeCharm(index){
    if(selectedType==="boucles"){
      const charm=selectedCharms[index];
      selectedCharms=selectedCharms.filter(c=>c!==charm);
    }else selectedCharms.splice(index,1);
    if(types[selectedType].chain) charmPositions.splice(index,1);
    renderPlaced();renderSummary();
  }
  function moveSelectedCharm(index,direction){
    if(selectedType==="boucles")return;
    const target=index+direction;if(target<0||target>=selectedCharms.length)return;
    [selectedCharms[index],selectedCharms[target]]=[selectedCharms[target],selectedCharms[index]];
    if(types[selectedType].chain) [charmPositions[index],charmPositions[target]]=[charmPositions[target],charmPositions[index]];
    renderPlaced();renderSummary();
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
    shown.forEach((charm,index)=>{
      const info=charmInfo(charm);if(!info.src)return;
      const img=document.createElement("img");img.className="placed";img.src=info.src;img.alt=info.alt;
      if(types[selectedType].chain){
        const pos=charmPositions[index]||{x:50+(index-(shown.length-1)/2)*Math.min(11,60/Math.max(1,shown.length-1)),y:67+Math.abs(index-(shown.length-1)/2)*1.5};
        charmPositions[index]=pos;
        img.style.left=pos.x+"%";img.style.top=pos.y+"%";img.style.transform="translate(-50%,-50%)";
        img.style.cursor="grab";img.draggable=false;
        img.addEventListener("pointerdown",event=>{
          event.preventDefault();img.setPointerCapture(event.pointerId);img.style.cursor="grabbing";
          const move=e=>{const r=placed.getBoundingClientRect();const x=Math.max(3,Math.min(97,(e.clientX-r.left)/r.width*100));const y=Math.max(3,Math.min(97,(e.clientY-r.top)/r.height*100));charmPositions[index]={x,y};img.style.left=x+"%";img.style.top=y+"%";};
          const end=()=>{img.style.cursor="grab";img.removeEventListener("pointermove",move);img.removeEventListener("pointerup",end);img.removeEventListener("pointercancel",end);};
          img.addEventListener("pointermove",move);img.addEventListener("pointerup",end);img.addEventListener("pointercancel",end);
        });
        img.title="Faire glisser pour déplacer";
      }else{
        const angle=(index*137)%360,radius=110+(index%3)*45;
        img.style.transform=`translate(${Math.cos(angle*Math.PI/180)*radius}px,${Math.sin(angle*Math.PI/180)*radius}px)`;
        img.title="Cliquer pour retirer";img.style.cursor="pointer";img.onclick=()=>removeCharm(selectedType==="boucles"?index*2:index);
      }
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
    const item={type:selectedType,chain:config.chain?selectedChain:null,charms:[...selectedCharms],charmNames:selectedCharms.map(ch=>charmInfo(ch).name),...(config.chain?{positions:charmPositions.map(p=>p?{...p}:null)}:{}),price:config.base+count};
    if(editingCartIndex>=0&&cart[editingCartIndex]&&!(cart[editingCartIndex].type||"").startsWith("catalogue-"))cart[editingCartIndex]=item;else cart.push(item);
    window.LME.saveCart();window.location.href="panier.html?ajoute=1";
  }
  window.chooseType=chooseType;window.chooseChain=chooseChain;window.addCharm=addCharm;window.removeCharm=removeCharm;window.addConfiguredToCart=addConfiguredToCart;
  if(editingCartIndex>=0&&cart[editingCartIndex]&&!(cart[editingCartIndex].type||"").startsWith("catalogue-")){
    const item=cart[editingCartIndex];selectedType=types[item.type]?item.type:"collier";selectedChain=Number(item.chain)||0;selectedCharms=Array.isArray(item.charms)?[...item.charms]:[];charmPositions=Array.isArray(item.positions)?item.positions.map(p=>p?{...p}:null):[];
  }
  chooseType(selectedType);chooseChain(selectedChain);renderPlaced();renderSummary();
})();