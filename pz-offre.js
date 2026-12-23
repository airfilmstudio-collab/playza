/* Playza : Pass Playza (achat unique), essai du jour, publicité entre les parties.
   Tout reste inactif tant que la configuration ci-dessous n'est pas remplie :
   - le Pass n'est vendu qu'à partir de SALE_MIN jeux payants publiés ;
   - la pub ne s'affiche que si un identifiant AdMob est renseigné (iPhone, iPad, Android). */
PZ.CFG={
  TESTER:false,             // true = versions testeurs (tous les jeux ouverts).
  FREE_COUNT:14,            // les 14 premiers jeux restent gratuits pour toujours
  SALE_MIN:10,              // vente du Pass ouverte à partir de 10 jeux payants
  PASS_ID:'playza_pass',    // même identifiant sur App Store, Google Play, Amazon et Microsoft Store
  // RevenueCat (projet « Playza ») : clés publiques du SDK, faites pour être dans l'appli
  RC:{ios:'appl_vVXkwPXfTfffIulcVnZYoLrRIoP',android:'goog_HBOvyaOXhJlfVVXpLPtWkTeNwzu',amazon:'amzn_IfjrYMcfMDxqTQmqylsJuXxGUSz'},
  RC_ENT:'pass',            // droit RevenueCat débloqué par le Pass
  PRICE_FALLBACK:'2,99 €',  // affiché si le store ne répond pas
  ADS_EVERY:3,              // une pub au plus toutes les 3 parties gratuites
  ADMOB:{ios:'ca-app-pub-7861964311388841/7121802226',android:'ca-app-pub-7861964311388841/2903355612'},// identifiants des blocs « interstitiel » (vides = pas de pub)
  LINKS:{
    ios:'https://testflight.apple.com/join/xPTtSZZv',
    android:'https://play.google.com/store/apps/details?id=app.playza.multigame',
    windows:'https://apps.microsoft.com/detail/9MTW7Q5XLG8G'
  }
};

(function(){
const C=PZ.CFG,st={get:(k,d)=>PZ.store.get(k,d),set:(k,v)=>PZ.store.set(k,v)};
const cap=window.Capacitor,native=!!(cap&&cap.isNativePlatform&&cap.isNativePlatform());
const plugin=n=>native&&cap.Plugins&&cap.Plugins[n];
const MS_BILLING='https://store.microsoft.com/billing';
// Windows : appli installée depuis le Microsoft Store (PWA empaquetée), avec l'API Digital Goods
const isWin=()=>!native&&'getDigitalGoodsService' in window&&(matchMedia('(display-mode: standalone)').matches||document.referrer.startsWith('app-info:'));
const platform=()=>native?cap.getPlatform():isWin()?'windows':'web';

/* ---------- Pass ---------- */
let price=C.PRICE_FALLBACK;
const P={
  platform,
  has:()=>!!C.TESTER||!!st.get('pass',false),
  canBuy:()=>platform()!=='web',
  saleOpen:n=>n>=C.SALE_MIN,
  price:()=>price,
  _set(v){st.set('pass',!!v);PZ.onPassChange&&PZ.onPassChange()}
};
async function msService(){try{return await window.getDigitalGoodsService(MS_BILLING)}catch(e){return null}}
/* iPhone, Android et tablettes Fire : achat via RevenueCat (App Store, Google Play ou Amazon) */
let rcReady=null;
function rc(){
  if(rcReady)return rcReady;
  rcReady=(async()=>{
    const R=plugin('Purchases');if(!R)return null;
    let amazon=false;
    try{const D=plugin('Device');if(D){const i=await D.getInfo();amazon=/amazon/i.test(i.manufacturer||'')}}catch(e){}
    const key=cap.getPlatform()==='ios'?C.RC.ios:amazon?C.RC.amazon:C.RC.android;
    await R.configure({apiKey:key,useAmazon:amazon});
    return R;
  })().catch(()=>null);
  return rcReady;
}
const rcOwns=ci=>!!(ci&&ci.entitlements&&ci.entitlements.active&&ci.entitlements.active[C.RC_ENT]);
async function rcPackage(R){
  const o=await R.getOfferings();const cur=o&&o.current;
  if(!cur)return null;
  return cur.lifetime||(cur.availablePackages||[]).find(p=>p.product&&p.product.identifier.split(':')[0]===C.PASS_ID)||null;
}
P.refresh=async function(){
  try{
    const p=platform();
    if(p==='ios'||p==='android'){
      const R=await rc();if(!R)return;
      try{const pk=await rcPackage(R);if(pk&&pk.product&&pk.product.priceString)price=pk.product.priceString}catch(e){}
      const {customerInfo}=await R.getCustomerInfo();
      const own=rcOwns(customerInfo);
      if(own||!P.has())P._set(own);
    }else if(p==='windows'){
      const s=await msService();if(!s)return;
      const d=await s.getDetails([C.PASS_ID]);
      if(d&&d[0]&&d[0].price)price=new Intl.NumberFormat('fr-FR',{style:'currency',currency:d[0].price.currency}).format(+d[0].price.value);
      const l=await s.listPurchases();P._set((l||[]).some(x=>x.itemId===C.PASS_ID));
    }
  }catch(e){}
};
P.buy=async function(){
  const p=platform();
  try{
    if(p==='ios'||p==='android'){
      const R=await rc();if(!R)throw 0;
      const pk=await rcPackage(R);if(!pk)throw 0;
      const {customerInfo}=await R.purchasePackage({aPackage:pk});
      if(rcOwns(customerInfo)){P._set(true);return true}
    }else if(p==='windows'){
      const req=new PaymentRequest([{supportedMethods:MS_BILLING,data:{sku:C.PASS_ID}}],{total:{label:'Pass Playza',amount:{currency:'EUR',value:'0'}}});
      const r=await req.show();await r.complete('success');await P.refresh();return P.has();
    }
  }catch(e){}
  return false;
};
P.restore=async function(){
  const p=platform();
  try{
    if(p==='ios'||p==='android'){
      const R=await rc();
      if(R){const {customerInfo}=await R.restorePurchases();if(rcOwns(customerInfo))P._set(true)}
    }
  }catch(e){}
  await P.refresh();return P.has();
};

/* ---------- Essai du jour : un jeu payant différent chaque jour ---------- */
P.trialId=function(paid,dayIdx){
  if(!paid.length)return null;
  return paid[((dayIdx*7+3)%paid.length+paid.length)%paid.length].id;
};

/* ---------- Publicité entre les parties gratuites ---------- */
let adReady=false,adInit=null;
const A={
  enabled(){const p=platform();return (p==='ios'||p==='android')&&!!C.ADMOB[p]&&!!plugin('AdMob')},
  async init(){
    if(adInit)return adInit;
    adInit=(async()=>{
      const AM=plugin('AdMob');
      await AM.initialize({});
      try{ // fenêtre de consentement européenne (Google UMP), seulement si elle est requise
        const ci=await AM.requestConsentInfo();
        if(ci&&ci.isConsentFormAvailable&&ci.status==='REQUIRED')await AM.showConsentForm();
      }catch(e){}
      return true;
    })().catch(()=>false);
    return adInit;
  },
  async prepare(){
    if(!A.enabled()||adReady)return;
    try{await A.init();await plugin('AdMob').prepareInterstitial({adId:C.ADMOB[platform()],npa:true});adReady=true}catch(e){adReady=false}
  },
  // appelée quand une partie gratuite se termine, avant de rejouer ou de revenir à la place
  async between(g){
    if(P.has()||(PZ.isParty&&PZ.isParty())||!A.enabled())return;
    if(st.get('first_day',null)===new Date().toDateString())return; // jamais le jour du premier lancement
    const n=st.get('ad_count',0)+1;st.set('ad_count',n);
    if(n%C.ADS_EVERY!==0){A.prepare();return}
    if(!adReady)await A.prepare();
    if(adReady){adReady=false;try{await plugin('AdMob').showInterstitial()}catch(e){}A.prepare()}
  }
};

PZ.PASS=P;PZ.ADS=A;
PZ.offreBoot=function(){if(!st.get('first_day',null))st.set('first_day',new Date().toDateString());P.refresh()};
})();
