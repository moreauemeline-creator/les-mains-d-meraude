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
  function renderJewelBase(){
    const base=document.getElementById("jewelBase");if(!base)return;
    const gold="#b99a61",light="#e6d2a7",dark="#80643b";
    const path=`M 110 225 C 110 105 190 45 300 45 C 410 45 490 105 490 225 C 490 345 410 405 300 405 C 190 405 110 345 110 225`;
    let svg="";
    if(types[selectedType].chain){
      const bracelet=selectedType==="bracelet";
      const d=bracelet
        ?"M 145 225 C 145 125 205 82 300 82 C 395 82 455 125 455 225 C 455 325 395 368 300 368 C 205 368 145 325 145 225"
        :path;
      const patterns=[
        {dash:"2 5",width:5},       // maillons fins
        {dash:"11 4",width:7},      // maillons ovales
        {dash:"5 3",width:5},       // maillons rapprochés
        {dash:"8 3 2 3",width:6}    // maillons alternés
      ];
      const pattern=patterns[selectedChain]||patterns[0];
      svg=`<svg class="jewelDiagram chainDiagram" viewBox="0 0 600 450" role="img" aria-label="${bracelet?"Schéma du bracelet":"Schéma du collier"} — ${chains[selectedChain]}">
        <defs><filter id="chainShadow"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
        <path d="${d}" fill="none" stroke="#6f5731" stroke-width="${pattern.width+3}" opacity=".18" transform="translate(0 3)" filter="url(#chainShadow)"/>
        <path d="${d}" fill="none" stroke="${dark}" stroke-width="${pattern.width+2}" stroke-linecap="round" stroke-dasharray="${pattern.dash}" opacity=".9"/>
        <path d="${d}" fill="none" stroke="${gold}" stroke-width="${pattern.width}" stroke-linecap="round" stroke-dasharray="${pattern.dash}"/>
        <path d="${d}" fill="none" stroke="${light}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="${pattern.dash}" opacity=".85"/>
      </svg>`;
    }else if(selectedType==="boucles"){
      svg=`<svg class="jewelDiagram" viewBox="0 0 600 450" role="img" aria-label="Schéma d’une paire de boucles d’oreilles">
        <g fill="none" stroke="${gold}" stroke-width="8" stroke-linecap="round">
          <path d="M205 90 C165 90 155 145 180 170 C205 195 225 175 225 150"/>
          <path d="M395 90 C435 90 445 145 420 170 C395 195 375 175 375 150"/>
        </g>
        <g fill="none" stroke="${dark}" stroke-width="3"><path d="M205 170 V245 M395 170 V245"/></g>
        <g fill="${light}" stroke="${gold}" stroke-width="3"><circle cx="205" cy="247" r="7"/><circle cx="395" cy="247" r="7"/></g>
      </svg>`;
    }else if(selectedType==="porte-cle"){
      svg=`<svg class="jewelDiagram" viewBox="0 0 600 450" role="img" aria-label="Schéma d’un porte-clés">
        <circle cx="300" cy="118" r="62" fill="none" stroke="${dark}" stroke-width="14"/>
        <circle cx="300" cy="118" r="62" fill="none" stroke="${gold}" stroke-width="9"/>
        <path d="M300 180 V245" stroke="${gold}" stroke-width="11" stroke-linecap="round"/>
        <path d="M300 180 V245" stroke="${light}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="300" cy="252" r="11" fill="${light}" stroke="${dark}" stroke-width="3"/>
      </svg>`;
    }else{
      svg=`<svg class="jewelDiagram" viewBox="0 0 600 450" role="img" aria-label="Schéma des bijoux de chaussures">
        <path d="M80 185 C190 160 410 160 520 185 M80 245 C190 270 410 270 520 245" fill="none" stroke="#b9a58b" stroke-width="15" stroke-linecap="round"/>
        <path d="M80 185 C190 160 410 160 520 185 M80 245 C190 270 410 270 520 245" fill="none" stroke="#e9ddca" stroke-width="5" stroke-linecap="round"/>
        <g fill="none" stroke="${gold}" stroke-width="8"><path d="M170 173 l-18 83 M300 165 v94 M430 173 l18 83"/></g>
        <g fill="${light}" stroke="${dark}" stroke-width="3"><circle cx="170" cy="215" r="9"/><circle cx="300" cy="215" r="9"/><circle cx="430" cy="215" r="9"/></g>
      </svg>`;
    }
    base.innerHTML=svg;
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
      :hasChain
        ?"Place tes charms sur la chaîne : fais-les glisser directement sur le schéma, avec ta souris ou ton doigt. Tu peux aussi utiliser les flèches."
        :"Organise tes charms avec les flèches. Clique sur un charm dans le schéma pour le retirer.";
    renderJewelBase();renderPlaced();renderSummary();
  }
  function chooseChain(i){selectedChain=i;document.querySelectorAll(".chainChoice").forEach((b,j)=>b.classList.toggle("active",j===i));renderJewelBase();renderPlaced();renderSummary();}
  function addCharm(i){
    if(selectedType==="boucles") selectedCharms.push(i,i);
    else selectedCharms.push(i);
    renderPlaced();renderSummary();
  }
  function removeCharm(index){
    if(selectedType==="boucles"){
      selectedCharms.splice(index,2);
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
    const isEarrings=selectedType==="boucles";
    const shown=isEarrings?selectedCharms.filter((c,i)=>i%2===0):selectedCharms;
    function makeCharm(charm,index,left,top,removeIndex,draggable){
      const info=charmInfo(charm);if(!info.src)return;
      const img=document.createElement("img");img.className="placed";img.src=info.src;img.alt=info.alt;
      img.style.left=left+"%";img.style.top=top+"%";img.style.transform="translate(-50%,-50%)";
      if(draggable){
        img.style.cursor="grab";img.draggable=false;img.style.touchAction="none";
        img.addEventListener("pointerdown",event=>{
          event.preventDefault();img.setPointerCapture(event.pointerId);img.style.cursor="grabbing";
          const move=e=>{
            const r=placed.getBoundingClientRect();
            const x=Math.max(4,Math.min(96,(e.clientX-r.left)/r.width*100));
            const y=Math.max(4,Math.min(96,(e.clientY-r.top)/r.height*100));
            charmPositions[index]={x,y};img.style.left=x+"%";img.style.top=y+"%";
          };
          const end=()=>{img.style.cursor="grab";img.removeEventListener("pointermove",move);img.removeEventListener("pointerup",end);img.removeEventListener("pointercancel",end);};
          img.addEventListener("pointermove",move);img.addEventListener("pointerup",end);img.addEventListener("pointercancel",end);
        });
        img.title="Faire glisser pour déplacer";
      }else{
        img.style.cursor="pointer";img.title="Cliquer pour retirer";img.onclick=()=>removeCharm(removeIndex);
      }
      placed.appendChild(img);
    }
    shown.forEach((charm,index)=>{
      if(types[selectedType].chain){
        const defaultX=50+(index-(shown.length-1)/2)*Math.min(12,64/Math.max(1,shown.length-1));
        const defaultY=78-Math.abs(index-(shown.length-1)/2)*17;
        const pos=charmPositions[index]||{x:defaultX,y:defaultY};
        charmPositions[index]=pos;
        makeCharm(charm,index,pos.x,pos.y,index,true);
      }else if(isEarrings){
        makeCharm(charm,index,38,57,index*2,false);
        makeCharm(charm,index,62,57,index*2,false);
      }else if(selectedType==="porte-cle"){
        const x=50+(index-(shown.length-1)/2)*Math.min(13,60/Math.max(1,shown.length-1));
        makeCharm(charm,index,x,65,index,false);
      }else{
        const x=50+(index-(shown.length-1)/2)*Math.min(13,68/Math.max(1,shown.length-1));
        makeCharm(charm,index,x,49,index,false);
      }
    });
    const count=document.getElementById("count");if(count)count.textContent=isEarrings?`${shown.length} paire${shown.length>1?"s":""}`:`${selectedCharms.length} charm${selectedCharms.length>1?"s":""}`;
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
  chooseType(selectedType);chooseChain(selectedChain);renderJewelBase();renderPlaced();renderSummary();
})();