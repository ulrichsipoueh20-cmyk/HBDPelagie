function el(tag,texte,cls){const e=document.createElement(tag);if(texte)e.textContent=texte;if(cls)e.className=cls;return e;}
function dessinerTicket(c,img,nom,url){
  const x=c.getContext('2d');
  c.width=img.width;c.height=img.height;x.drawImage(img,0,0);
  x.textAlign='center';x.textBaseline='middle';x.fillStyle='#1e1414';
  const m=nom.split(' ');let l=[nom];
  if(m.length>1&&nom.length>16){const k=Math.ceil(m.length/2);l=[m.slice(0,k).join(' '),m.slice(k).join(' ')];}
  let t=51;const f=()=>x.font=t+'px Georgia,serif';f();
  while(t>12&&l.some(s=>x.measureText(s).width>570)){t--;f();}
  l.forEach((s,n)=>x.fillText(s,2904,l.length>1?645+n*66:678));
  const q=qrcode(0,'M');q.addData(url);q.make();
  const nb=q.getModuleCount(),px=Math.floor(492/(nb+8)),s=px*(nb+8),x0=2904-s/2,y0=756;
  x.fillStyle='#fff';x.fillRect(x0,y0,s,s);x.fillStyle='#000';
  for(let r=0;r<nb;r++)for(let k=0;k<nb;k++)if(q.isDark(r,k))x.fillRect(x0+(k+4)*px,y0+(r+4)*px,px,px);
}
function creerPDF(c,url){
  const h=210*c.height/c.width,d=new jspdf.jsPDF({orientation:'landscape',unit:'mm',format:[210,h+18]});
  d.addImage(c.toDataURL('image/jpeg',0.92),'JPEG',0,0,210,h);
  d.setFillColor(162,13,27);d.rect(0,h,210,18,'F');
  d.setTextColor(255,255,255);d.setFontSize(13);
  d.text('Cliquez ici pour voir votre billet en ligne et confirmer votre présence',105,h+8,{align:'center'});
  d.setTextColor(243,218,148);d.setFontSize(7);d.text(url,105,h+14,{align:'center'});
  d.link(0,0,210,h+18,{url});
  return d;
}
const date=v=>v?new Date(v).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
const STATUT={attente:'En attente de confirmation',oui:'Confirmé',non:'Refusé'};
