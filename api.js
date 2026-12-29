const ADMIN='cle-admin-pelagie';
const configure=()=>SUPABASE_URL&&SUPABASE_CLE;
// Le lien secret (…/index.html#cle=XXXX) est mémorisé puis retiré de la barre d'adresse
(()=>{
  const c=new URLSearchParams(location.hash.slice(1)).get('cle');
  if(c){localStorage.setItem(ADMIN,c.trim());history.replaceState(null,'',location.pathname);}
})();
const cleAdmin=()=>localStorage.getItem(ADMIN)||'';
async function requete(chemin,{methode='GET',corps,cle}={}){
  const h={apikey:SUPABASE_CLE,'Content-Type':'application/json',Prefer:'return=representation'};
  if(cle)h['x-cle-admin']=cle;
  const r=await fetch(SUPABASE_URL.replace(/\/+$/,'')+chemin,{method:methode,headers:h,body:corps&&JSON.stringify(corps)});
  const t=await r.text(),d=t?JSON.parse(t):null;
  if(!r.ok)throw new Error(d?.message||'Erreur '+r.status);
  return d;
}
const admin=(chemin,options={})=>requete(chemin,{...options,cle:cleAdmin()});
const rpc=(nom,corps)=>requete('/rest/v1/rpc/'+nom,{methode:'POST',corps});
const verifierAdmin=async()=>!!cleAdmin()&&await admin('/rest/v1/rpc/est_admin',{methode:'POST',corps:{}});
const tous=()=>admin('/rest/v1/invites?select=*&order=cree.desc');
const modifier=(id,champs,filtre='')=>admin(`/rest/v1/invites?id=eq.${id}${filtre}`,{methode:'PATCH',corps:champs});

// Pages réservées à l'administrateur : se résout seulement avec la bonne clé
async function exigerAdmin(){
  const main=document.querySelector('main'),nav=document.querySelector('nav');
  let message='Page réservée à l’organisateur.';
  if(!configure())message='Site non configuré : renseignez config.js (voir LISEZMOI).';
  else try{if(await verifierAdmin())return;}catch{message='Connexion internet impossible. Rechargez la page.';}
  main.hidden=nav.hidden=true;
  main.before(el('p',message,'alerte centre'));
  return new Promise(()=>{});
}
// Recharge l'écran toutes les 10 secondes pour voir les réponses arriver
function actualiser(f){
  const g=()=>{if(!document.hidden&&document.activeElement?.tagName!=='SELECT')f().catch(()=>{});};
  setInterval(g,10000);document.addEventListener('visibilitychange',g);
}
addEventListener('hashchange',()=>{if(location.hash.startsWith('#cle='))location.reload();});
