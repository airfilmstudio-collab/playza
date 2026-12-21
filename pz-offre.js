/* Playza : Pass Playza (achat unique), essai du jour, publicité entre les parties.
   Tout reste inactif tant que la configuration ci-dessous n'est pas remplie :
   - le Pass n'est vendu qu'à partir de SALE_MIN jeux payants publiés ;
   - la pub ne s'affiche que si un identifiant AdMob est renseigné (iPhone, iPad, Android). */
PZ.CFG={
  FREE_COUNT:14,            // les 14 premiers jeux restent gratuits pour toujours
  SALE_MIN:10,              // vente du Pass ouverte à partir de 10 jeux payants
  PASS_ID:'playza_pass',    // même identifiant sur App Store, Google Play et Microsoft Store
  PRICE_FALLBACK:'2,99 €',  // affiché si le store ne répond pas
  ADS_EVERY:3,              // une pub au plus toutes les 3 parties gratuites
  ADMOB:{ios:'',android:''},// identifiants des blocs « interstitiel » (vides = pas de pub)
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
  has:()=>!!st.get('pass',false)||!!st.get('pass_test',false),
  canBuy:()=>platform()!=='web',
  saleOpen:n=>n>=C.SALE_MIN,
  price:()=>price,
  _set(v){st.set('pass',!!v);PZ.onPassChange&&PZ.onPassChange()}
};
async function msService(){try{return await window.getDigitalGoodsService(MS_BILLING)}catch(e){return null}}
P.refresh=async function(){
  try{
    const p=platform();
    if(p==='ios'||p==='android'){
      const NP=plugin('NativePurchases');if(!NP)return;
      const {products}=await NP.getProducts({productIdentifiers:[C.PASS_ID],productType:'inapp'});
      if(products&&products[0]&&products[0].priceString)price=products[0].priceString;
      const {purchases}=await NP.getPurchases({productType:'inapp'});
      const own=(purchases||[]).some(t=>t.productIdentifier===C.PASS_ID&&(p==='ios'||t.purchaseState==='1'||t.purchaseState===undefined));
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
      const NP=plugin('NativePurchases');if(!NP)throw 0;
      const t=await NP.purchaseProduct({productIdentifier:C.PASS_ID,productType:'inapp',quantity:1});
      if(t&&t.productIdentifier===C.PASS_ID){P._set(true);return true}
    }else if(p==='windows'){
      const req=new PaymentRequest([{supportedMethods:MS_BILLING,data:{sku:C.PASS_ID}}],{total:{label:'Pass Playza',amount:{currency:'EUR',value:'0'}}});
      const r=await req.show();await r.complete('success');await P.refresh();return P.has();
    }
  }catch(e){}
  return false;
};
P.restore=async function(){
  const p=platform();
  try{if(p==='ios'||p==='android'){const NP=plugin('NativePurchases');if(NP)await NP.restorePurchases()}}catch(e){}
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
