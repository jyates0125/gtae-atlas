/* The full artwork is shown only after successful loading. Archive stays after season. */
(()=>{'use strict';
 const seasons={thanksgiving:{starts:Date.parse('2026-11-26T06:00:00Z'),expires:Date.parse('2026-12-01T06:00:00Z')},december:{starts:Date.parse('2026-12-01T06:00:00Z'),expires:Date.parse('2027-01-03T06:00:00Z')},'christmas-art':{starts:Date.parse('2026-12-01T06:00:00Z'),expires:Infinity}};
 const now=Date.now();
 const editions=[
 {id:'winter',start:'2026-12-01T06:00:00Z',end:'2026-12-12T06:00:00Z',greeting:'Happy Holidays',sub:'From our crew to yours.',message:'May this season bring new adventures, time with the people you love, and inspiration for the worlds we build together.',date:'DECEMBER · 2026'},
 {id:'festive',start:'2026-12-12T06:00:00Z',end:'2026-12-24T06:00:00Z',greeting:'Season of Wonder',sub:'The magic is in what we build together.',message:'Celebrate the little moments, the friendships and the adventures that make every world worth exploring.',date:'THE FESTIVE SEASON · 2026'},
 {id:'christmas',start:'2026-12-24T06:00:00Z',end:'2026-12-27T06:00:00Z',greeting:'Merry Christmas',sub:'From the Elario family to yours.',message:'Wishing you peace, joy and treasured moments with your crew, wherever your adventures take you.',date:'CHRISTMAS · 2026'},
 {id:'newyear',start:'2026-12-27T06:00:00Z',end:'2027-01-03T06:00:00Z',greeting:'Happy New Year',sub:'A new chapter. Infinite possibilities.',message:'Here is to the adventures ahead, the worlds yet to discover, and everything we can create together.',date:'WELCOME · 2027'}
 ];
 function editionCard(figure,edition){
   figure.dataset.elarioEdition=edition.id;
   for(const [key,field] of [['greeting','greeting'],['sub','sub'],['message','message'],['date','date']])figure.querySelector('.elario-winter-'+key).textContent=edition[field];
   const caption=figure.querySelector('figcaption strong');if(caption)caption.textContent='Elario Builds · Seasonal Original 0002 · '+edition.greeting;
 }
 // Archive each edition after its first day; the guest welcome uses one current edition only.
 const archive=document.querySelector('[data-elario-seasonal-card="archive"][data-elario-season="december"]');
 if(archive){const parent=archive.parentElement;for(const edition of editions.filter(x=>now>=Date.parse(x.start))){const copy=archive.cloneNode(true);editionCard(copy,edition);parent.append(copy)}archive.remove()}
 const current=editions.find(x=>now>=Date.parse(x.start)&&now<Date.parse(x.end));
 const welcomeWinter=document.querySelector('[data-elario-seasonal-card="welcome"][data-elario-season="december"]');
 if(welcomeWinter&&current)editionCard(welcomeWinter,current);
 for(const figure of document.querySelectorAll('[data-elario-seasonal-card]')){
   const welcome=figure.dataset.elarioSeasonalCard==='welcome';
   const season=seasons[figure.dataset.elarioSeason];if(!season)continue;
   if(welcome&&(now<season.starts||now>=season.expires))continue;
   if(!welcome&&figure.dataset.elarioSeason!=='thanksgiving'&&now<season.starts)continue;
   const img=figure.querySelector('img');
   if(!img||!img.dataset.src)continue;
   const reveal=(loaded=img)=>{if(!loaded.naturalWidth)return;figure.hidden=false;
     if(welcome){const hero=figure.closest('.j130-public-hero');if(hero){hero.dataset.elarioSeasonal='active';hero.dataset.elarioSeason=figure.dataset.elarioSeason;}}
     else{const archive=figure.closest('.elario-creative-archive');if(archive)archive.hidden=false;}
   };
   const loadOrdinary=()=>{
     img.addEventListener('load',()=>reveal(),{once:true});
     img.addEventListener('error',()=>{figure.hidden=true;},{once:true});
     img.src=img.dataset.src;
     if(img.complete&&img.naturalWidth)reveal();
   };
   if(figure.dataset.elarioSeason==='december'&&figure.dataset.elarioEdition==='newyear'){
     const poster=new Image(1448,1086);
     poster.alt="Happy New Year 2027 from Elario Studios and GTAE Explorer. Crystal ice lettering, violet winter coast and golden fireworks. Many Crews. One Vision.";
     poster.addEventListener('load',()=>{
       if(poster.naturalWidth!==1448||poster.naturalHeight!==1086){loadOrdinary();return;}
       figure.querySelector('.elario-winter-scene').replaceWith(poster);
       reveal(poster);
     },{once:true});
     poster.addEventListener('error',loadOrdinary,{once:true});
     poster.src="./art/elario-newyear-2027.webp";
   }else if(welcome&&figure.dataset.elarioSeason==='december'&&current&&current.id!=='newyear'){
     // The approved illustration takes precedence during December 1–26.
     // Missing or unexpected image dimensions retain the tested winter scene.
     const poster=new Image(1672,941);
     poster.alt="Merry Christmas from Elario Studios. An original illuminated winter valley and festive village under a violet night sky. Many Crews. One Vision.";
     poster.addEventListener('load',()=>{
       if(poster.naturalWidth!==1672||poster.naturalHeight!==941){loadOrdinary();return;}
       figure.querySelector('.elario-winter-scene').replaceWith(poster);
       const hero=figure.closest('.j130-public-hero');if(hero)hero.dataset.elarioPoster='true';
       reveal(poster);
     },{once:true});
     poster.addEventListener('error',loadOrdinary,{once:true});
     poster.src="./art/elario-christmas-2026.webp";
   }else loadOrdinary();
 }
})();
