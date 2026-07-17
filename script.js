
const menuBtn=document.querySelector('.menu-btn');const navLinks=document.querySelector('.nav-links');if(menuBtn){menuBtn.addEventListener('click',()=>navLinks.classList.toggle('open'));}
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('show')}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));btn.classList.add('active');const cat=btn.dataset.filter;document.querySelectorAll('.project-card').forEach(card=>card.classList.toggle('hidden',cat!=='all'&&!card.dataset.category.includes(cat)));}));
document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());

// Cursor-responsive motion for every project card on desktop devices.
const cardMotionQuery=window.matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
if(cardMotionQuery.matches){
  document.querySelectorAll('.project-card').forEach(card=>{
    let frame=0;
    let latestEvent=null;

    const renderMotion=()=>{
      frame=0;
      if(!latestEvent)return;
      const rect=card.getBoundingClientRect();
      const x=Math.min(Math.max((latestEvent.clientX-rect.left)/rect.width,0),1);
      const y=Math.min(Math.max((latestEvent.clientY-rect.top)/rect.height,0),1);
      const centeredX=x-.5;
      const centeredY=y-.5;

      card.style.setProperty('--pointer-x',`${(x*100).toFixed(2)}%`);
      card.style.setProperty('--pointer-y',`${(y*100).toFixed(2)}%`);
      card.style.setProperty('--tilt-y',`${(centeredX*2.8).toFixed(2)}deg`);
      card.style.setProperty('--tilt-x',`${(-centeredY*2.2).toFixed(2)}deg`);
      card.style.setProperty('--image-x',`${(-centeredX*6).toFixed(2)}px`);
      card.style.setProperty('--image-y',`${(-centeredY*4).toFixed(2)}px`);

      // Layered type parallax: the title sits closest to the viewer, while
      // the tag and description move more gently to preserve readability.
      card.style.setProperty('--tag-x',`${(centeredX*2.6).toFixed(2)}px`);
      card.style.setProperty('--tag-y',`${(centeredY*2).toFixed(2)}px`);
      card.style.setProperty('--title-x',`${(centeredX*5).toFixed(2)}px`);
      card.style.setProperty('--title-y',`${(centeredY*3.5).toFixed(2)}px`);
      card.style.setProperty('--copy-x',`${(centeredX*3).toFixed(2)}px`);
      card.style.setProperty('--copy-y',`${(centeredY*2.6).toFixed(2)}px`);
      const arrow=card.querySelector('.arrow');
      if(arrow){
        const arrowRect=arrow.getBoundingClientRect();
        const dx=latestEvent.clientX-(arrowRect.left+arrowRect.width/2);
        const dy=latestEvent.clientY-(arrowRect.top+arrowRect.height/2);
        const distance=Math.hypot(dx,dy);
        const influence=Math.max(0,1-distance/150);
        card.style.setProperty('--arrow-x',`${(dx*.075*influence).toFixed(2)}px`);
        card.style.setProperty('--arrow-y',`${(dy*.075*influence).toFixed(2)}px`);
      }
    };

    card.addEventListener('pointermove',event=>{
      latestEvent=event;
      if(!frame)frame=requestAnimationFrame(renderMotion);
    });

    card.addEventListener('pointerleave',()=>{
      latestEvent=null;
      if(frame){cancelAnimationFrame(frame);frame=0;}
      card.style.setProperty('--pointer-x','50%');
      card.style.setProperty('--pointer-y','50%');
      card.style.setProperty('--tilt-x','0deg');
      card.style.setProperty('--tilt-y','0deg');
      card.style.setProperty('--image-x','0px');
      card.style.setProperty('--image-y','0px');
      card.style.setProperty('--tag-x','0px');
      card.style.setProperty('--tag-y','0px');
      card.style.setProperty('--title-x','0px');
      card.style.setProperty('--title-y','0px');
      card.style.setProperty('--copy-x','0px');
      card.style.setProperty('--copy-y','0px');
      card.style.setProperty('--arrow-x','0px');
      card.style.setProperty('--arrow-y','0px');
    });
  });
}


// Cinematic hover previews: load only after intent is clear, then play a
// short muted highlight clip selected from the most dramatic sequence.
if(cardMotionQuery.matches){
  document.querySelectorAll('.project-card').forEach(card=>{
    const preview=card.querySelector('.project-preview');
    if(!preview)return;
    let enterTimer=0;
    let pauseTimer=0;
    let loaded=false;

    const startPreview=()=>{
      clearTimeout(pauseTimer);
      enterTimer=window.setTimeout(()=>{
        if(!loaded){
          preview.load();
          loaded=true;
        }
        preview.currentTime=0;
        const playPromise=preview.play();
        if(playPromise&&typeof playPromise.then==='function'){
          playPromise.then(()=>card.classList.add('is-previewing')).catch(()=>{});
        }else{
          card.classList.add('is-previewing');
        }
      },320);
    };

    const stopPreview=()=>{
      clearTimeout(enterTimer);
      card.classList.remove('is-previewing');
      pauseTimer=window.setTimeout(()=>{
        preview.pause();
        try{preview.currentTime=0;}catch(error){}
      },260);
    };

    card.addEventListener('pointerenter',startPreview);
    card.addEventListener('pointerleave',stopPreview);
    card.addEventListener('focusin',startPreview);
    card.addEventListener('focusout',stopPreview);
  });
}

// Image lightbox for case-study assets and storyboard frames.
const lightbox=document.querySelector('.lightbox');
if(lightbox){
  const lightboxImage=lightbox.querySelector('img');
  const lightboxCaption=lightbox.querySelector('.lightbox-caption');
  const closeButton=lightbox.querySelector('.lightbox-close');
  const closeLightbox=()=>{
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden','true');
    document.body.classList.remove('lightbox-open');
    setTimeout(()=>{lightboxImage.src='';},220);
  };
  document.querySelectorAll('[data-lightbox]').forEach(item=>{
    item.setAttribute('tabindex','0');
    const openLightbox=()=>{
      const image=item.querySelector('img');
      const caption=item.querySelector('figcaption');
      if(!image)return;
      lightboxImage.src=image.currentSrc||image.src;
      lightboxImage.alt=image.alt||'';
      lightboxCaption.textContent=caption?caption.innerText.replace(/\s+/g,' ').trim():image.alt;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden','false');
      document.body.classList.add('lightbox-open');
      closeButton.focus();
    };
    item.addEventListener('click',openLightbox);
    item.addEventListener('keydown',event=>{
      if(event.key==='Enter'||event.key===' '){event.preventDefault();openLightbox();}
    });
  });
  closeButton.addEventListener('click',closeLightbox);
  lightbox.addEventListener('click',event=>{if(event.target===lightbox)closeLightbox();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&lightbox.classList.contains('open'))closeLightbox();});
}

// Homepage drawer-stack scrolling. Project panels pin beneath the navigation
// and the next panel rises over the current one like a closing drawer.
(()=>{
  const home=document.body.classList.contains('home-page');
  const grid=document.querySelector('.home-page .work-grid');
  if(!home||!grid)return;

  const cards=[...grid.querySelectorAll('.project-card')];
  if(cards.length<2)return;

  const drawerQuery=window.matchMedia('(min-width:981px) and (prefers-reduced-motion:no-preference)');
  let ticking=false;
  let enabled=false;

  cards.forEach((card,index)=>{
    card.style.setProperty('--drawer-index',String(index));
    card.style.setProperty('--drawer-top',`${104+(index*9)}px`);
    card.style.setProperty('--drawer-z',String(12+index));
    if(!card.querySelector('.drawer-counter')){
      const counter=document.createElement('span');
      counter.className='drawer-counter';
      counter.setAttribute('aria-hidden','true');
      counter.innerHTML=`<b>${String(index+1).padStart(2,'0')}</b><i>/${String(cards.length).padStart(2,'0')}</i>`;
      card.appendChild(counter);
    }
  });

  const resetCard=card=>{
    card.style.setProperty('--drawer-scale','1');
    card.style.setProperty('--drawer-shift','0px');
    card.style.setProperty('--drawer-brightness','1');
    card.style.setProperty('--drawer-saturation','1');
    card.style.setProperty('--drawer-opacity','1');
    card.style.setProperty('--drawer-shadow','0');
  };

  const updateDrawerStack=()=>{
    ticking=false;
    if(!enabled)return;

    const viewportLead=Math.min(window.innerHeight*.34,310);
    cards.forEach((card,index)=>{
      const next=cards[index+1];
      if(!next){resetCard(card);return;}

      const cardTop=104+(index*9);
      const nextTop=next.getBoundingClientRect().top;
      const progress=Math.min(Math.max((cardTop+viewportLead-nextTop)/viewportLead,0),1);
      const eased=1-Math.pow(1-progress,3);

      card.style.setProperty('--drawer-scale',(1-eased*.034).toFixed(4));
      card.style.setProperty('--drawer-shift',`${(-eased*18).toFixed(2)}px`);
      card.style.setProperty('--drawer-brightness',(1-eased*.16).toFixed(3));
      card.style.setProperty('--drawer-saturation',(1-eased*.11).toFixed(3));
      card.style.setProperty('--drawer-opacity',(1-eased*.055).toFixed(3));
      card.style.setProperty('--drawer-shadow',eased.toFixed(3));
    });
  };

  const requestUpdate=()=>{
    if(!ticking){ticking=true;requestAnimationFrame(updateDrawerStack);}
  };

  const enable=()=>{
    if(enabled)return;
    enabled=true;
    document.body.classList.add('drawer-stack-ready');
    window.addEventListener('scroll',requestUpdate,{passive:true});
    window.addEventListener('resize',requestUpdate,{passive:true});
    requestUpdate();
  };

  const disable=()=>{
    if(!enabled)return;
    enabled=false;
    document.body.classList.remove('drawer-stack-ready');
    window.removeEventListener('scroll',requestUpdate);
    window.removeEventListener('resize',requestUpdate);
    cards.forEach(resetCard);
  };

  const sync=()=>drawerQuery.matches?enable():disable();
  sync();
  if(typeof drawerQuery.addEventListener==='function')drawerQuery.addEventListener('change',sync);
  else if(typeof drawerQuery.addListener==='function')drawerQuery.addListener(sync);
})();
