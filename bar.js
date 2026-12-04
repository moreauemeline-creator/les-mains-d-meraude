(function(){
  const chains=["Chaîne 1","Chaîne 2","Chaîne 3","Chaîne 4"];
  const cart=window.LME.cart;
  let selectedType="collier", selectedChain=0, selectedCharms=[];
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
    renderBase();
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
    renderPlaced();renderSummary();
  }
  function moveSelectedCharm(index,direction){
    if(selectedType==="boucles")return;
    const target=index+direction;if(target<0||target>=selectedCharms.length)return;
    [selectedCharms[index],selectedCharms[target]]=[selectedCharms[target],selectedCharms[index]];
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
  function renderBase(){
    const base=document.getElementById("jewelBase");if(!base)return;
    const defs=`<defs><linearGradient id="goldMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b5"/><stop offset=".25" stop-color="#d49b35"/><stop offset=".5" stop-color="#f8d879"/><stop offset=".78" stop-color="#a96e1b"/><stop offset="1" stop-color="#f2cb68"/></linearGradient></defs>`;
    const link=(x,y,a,rx=7.2,ry=4.1)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"><ellipse rx="${rx}" ry="${ry}" fill="none" stroke="#8f5d17" stroke-width="4.8"/><ellipse rx="${rx}" ry="${ry}" fill="none" stroke="url(#goldMetal)" stroke-width="3.2"/><path d="M-${rx*.45} -${ry*.48} Q0 -${ry*1.25} ${rx*.5} -${ry*.45}" fill="none" stroke="#fff0b4" stroke-width="1.1"/></g>`;
    function necklace(){let out="";for(let i=0;i<=100;i++){const t=i/100,x=82+336*t,y=28+202*Math.sin(Math.PI*t);if(i%3===0)out+=link(x,y,Math.atan2(202*Math.PI*Math.cos(Math.PI*t)/336,1)*180/Math.PI,7.2,4.1);}return out;}
    function bracelet(){let out="";for(let i=0;i<60;i++){const a=-Math.PI/2+i/60*Math.PI*2,x=250+145*Math.cos(a),y=125+83*Math.sin(a);out+=link(x,y,(a*180/Math.PI)+90,7.4,4.3);}return out;}
    let drawing="";
    if(selectedType==="collier")drawing=necklace();
    else if(selectedType==="bracelet")drawing=bracelet();
    else if(selectedType==="boucles")drawing=`<g fill="none" stroke="#8f5d17" stroke-width="11"><ellipse cx="175" cy="105" rx="48" ry="73"/><ellipse cx="325" cy="105" rx="48" ry="73"/></g><g fill="none" stroke="url(#goldMetal)" stroke-width="8"><ellipse cx="175" cy="105" rx="48" ry="73"/><ellipse cx="325" cy="105" rx="48" ry="73"/></g><g fill="none" stroke="#fff0b4" stroke-width="1.8"><path d="M135 40 Q105 105 145 165"/><path d="M285 40 Q255 105 295 165"/></g>`;
    else if(selectedType==="porte-cle")drawing=`<circle cx="250" cy="65" r="55" fill="none" stroke="#8f5d17" stroke-width="13"/><circle cx="250" cy="65" r="55" fill="none" stroke="url(#goldMetal)" stroke-width="9"/><circle cx="250" cy="65" r="47" fill="none" stroke="#fff0b4" stroke-width="1.5"/><g fill="none" stroke="url(#goldMetal)" stroke-width="8"><path d="M250 120 L250 142 L238 155 L262 168 L250 183"/></g>`;
    else drawing=`<path d="M48 112 C145 78 355 78 452 112" fill="none" stroke="#b94f35" stroke-width="22" stroke-linecap="round"/><path d="M48 106 C145 72 355 72 452 106" fill="none" stroke="#e9a083" stroke-width="2.5" stroke-dasharray="3 7"/><g fill="url(#goldMetal)" stroke="#95621e" stroke-width="2"><circle cx="112" cy="91" r="13"/><circle cx="388" cy="91" r="13"/></g><g fill="none" stroke="url(#goldMetal)" stroke-width="7"><path d="M112 104v18M388 104v18"/></g>`;
    base.innerHTML=`<svg viewBox="0 0 500 250" role="img" aria-label="Support doré sans breloques">${defs}${drawing}</svg>`;
    const hint=document.getElementById("previewHint");if(hint)hint.textContent=({collier:"Chaîne seule — ajoute tes breloques",bracelet:"Chaîne seule — ajoute tes breloques",boucles:"Créoles seules — ajoute une paire de breloques identiques","porte-cle":"Anneau et chaîne seuls — ajoute tes breloques",chaussures:"Lacet et attaches seuls — ajoute tes breloques"})[selectedType];
  }
  function charmPositions(type,count){
    if(type==="boucles")return count?[[35,73],[65,73]]:[];
    if(type==="porte-cle")return Array.from({length:count},(_,i)=>[50+(i-(count-1)/2)*10,78+Math.abs(i-(count-1)/2)*3]);
    if(type==="chaussures")return Array.from({length:count},(_,i)=>[50+(i-(count-1)/2)*13,63+Math.abs(i-(count-1)/2)*3]);
    if(type==="bracelet")return Array.from({length:count},(_,i)=>{const a=(-145+(count===1?0:i*290/(count-1)))*Math.PI/180;return [50+31*Math.cos(a),49+35*Math.sin(a)];});
    return Array.from({length:count},(_,i)=>{const a=(25+(count===1?0:i*130/(count-1)))*Math.PI/180;return [50+31*Math.cos(a),68+36*Math.sin(a)];});
  }
  function renderPlaced(){
    const placed=document.getElementById("placed");if(!placed)return;placed.innerHTML="";
    const shown=selectedType==="boucles"?selectedCharms.filter((c,i)=>i%2===0):selectedCharms;
    const positions=charmPositions(selectedType,shown.length);
    shown.forEach((charm,index)=>{
      const info=charmInfo(charm);if(!info.src)return;
      const img=document.createElement("img");img.className="placed";img.src=info.src;img.alt=info.alt;
      const [x,y]=positions[index]||[50,50];img.style.left=x+"%";img.style.top=y+"%";
      img.title="Cliquer pour retirer";img.style.cursor="pointer";img.onclick=()=>removeCharm(selectedType==="boucles"?index*2:index);placed.appendChild(img);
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
    const item={type:selectedType,chain:config.chain?selectedChain:null,charms:[...selectedCharms],charmNames:selectedCharms.map(ch=>charmInfo(ch).name),price:config.base+count};
    if(editingCartIndex>=0&&cart[editingCartIndex]&&!(cart[editingCartIndex].type||"").startsWith("catalogue-"))cart[editingCartIndex]=item;else cart.push(item);
    window.LME.saveCart();window.location.href="panier.html?ajoute=1";
  }
  window.chooseType=chooseType;window.chooseChain=chooseChain;window.addCharm=addCharm;window.removeCharm=removeCharm;window.addConfiguredToCart=addConfiguredToCart;
  if(editingCartIndex>=0&&cart[editingCartIndex]&&!(cart[editingCartIndex].type||"").startsWith("catalogue-")){
    const item=cart[editingCartIndex];selectedType=types[item.type]?item.type:"collier";selectedChain=Number(item.chain)||0;selectedCharms=Array.isArray(item.charms)?[...item.charms]:[];
  }
  chooseType(selectedType);chooseChain(selectedChain);renderPlaced();renderSummary();
})();