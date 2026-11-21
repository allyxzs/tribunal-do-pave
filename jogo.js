const el = id => document.getElementById(id);
let pauta, rodada, acertos, ata, ouvidas, encerrado;
function botao(texto, acao, classe='') {
  const b=document.createElement('button');
  b.textContent=texto; b.className=classe; b.onclick=acao; return b;
}
function iniciar(){
  pauta=Array.from(casos);
  for(let i=pauta.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pauta[i],pauta[j]]=[pauta[j],pauta[i]];}
  rodada=0; acertos=0; ata=[]; mostrar();
}
function mostrar(){
  const caso=pauta[rodada];
  encerrado=false; ouvidas=0;
  el('meta').textContent='AUDIÊNCIA '+(rodada+1)+' / '+pauta.length+' · '+acertos+' acerto(s)';
  el('title').textContent=caso.titulo; el('story').textContent=caso.crime;
  el('hearing').hidden=false; el('next').hidden=true; el('receipt').hidden=true;
  for(const id of ['notes','votes','ruling','witnesses'])el(id).replaceChildren();
  for(const [nome,fala] of caso.provas){
    const b=botao(nome,()=>{
      if(encerrado || b.disabled || ouvidas>=2)return;
      ouvidas++; b.disabled=true;
      const q=document.createElement('blockquote'); q.textContent=nome+' — “'+fala+'”'; el('notes').append(q);
      if(ouvidas===2)for(const w of el('witnesses').children)w.disabled=true;
    }); el('witnesses').append(b);
  }
  caso.reus.forEach((nome,i)=>el('votes').append(botao(nome,()=>julgar(i),'vote')));
}
function julgar(i){
  if(encerrado)return;
  encerrado=true; const caso=pauta[rodada]; const certo=i===caso.culpa;
  if(certo)acertos++;
  ata.push(caso.titulo+' — voto: '+caso.reus[i]+'. Responsável: '+caso.reus[caso.culpa]+'. '+caso.fim);
  for(const id of ['votes','witnesses'])for(const b of el(id).children)b.disabled=true;
  el('ruling').textContent=(certo?'Veredito confirmado. ':'Recurso aceito! ')+caso.fim;
  el('next').textContent=rodada+1===pauta.length?'Encerrar sessão':'Próxima audiência →'; el('next').hidden=false;
}
el('next').onclick=()=>{
  if(rodada===pauta.length){iniciar();return;}
  rodada++;
  if(rodada<pauta.length){mostrar();return;}
  el('hearing').hidden=true; el('meta').textContent='ATA FINAL · '+acertos+' / '+pauta.length;
  el('title').textContent=acertos===5?'Meritíssimo do Merengue':acertos>=3?'Juiz do Cafezinho':'Estagiário da Farofa';
  el('story').textContent='Sessão encerrada. A louça continua sem advogado.';
  el('ruling').textContent='Você identificou o responsável em '+acertos+' dos cinco casos.';
  el('receipt').hidden=false; el('next').textContent='Abrir nova sessão';
};
el('receipt').onclick=()=>{
  const url=URL.createObjectURL(new Blob([['TRIBUNAL DO PAVÊ',el('title').textContent,acertos+' / 5',...ata].join('\n\n')],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='ata-do-pave.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
iniciar();
