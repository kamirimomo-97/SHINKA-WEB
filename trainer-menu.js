const ADMINISTRATOR_URL='https://shinka-administrator.kamirimomo.workers.dev/';
const paths={menu:'M4 6h16M4 12h16M4 18h16',close:'m6 6 12 12M18 6 6 18',person:'M20 21v-2a7 7 0 0 0-14 0v2M13 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',titles:'m12 3 2.6 5.3 5.9.9-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.9Z',rank:'m12 2 8 5v10l-8 5-8-5V7Zm0 5 4 5-4 5-4-5Z',stats:'M4 20h17M7 16v-4m5 4V5m5 11V9',settings:'M4 7h16M4 17h16M9 4v6m6 4v6',home:'m3 11 9-8 9 8M6 10v11h12V10M10 21v-7h4v7',lock:'M6 11h12v10H6ZM8 11V7a4 4 0 0 1 8 0v4',history:'M3 12a9 9 0 1 0 3-6M3 3v5h5m4 0v5l3 2'};
const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
export const menuEntries=[
 ['person','Aspetto','Avatar e sfondo','wardrobe-open'],
 ['titles','Nome e titolo','La tua identità','#identity'],
 ['rank','Rank e PRIME','Gemme e progressione','#rank-constancy'],
 ['titles','Titoli e obiettivi','Traguardi e titoli conquistati','#titles'],
 ['stats','Statistiche','Il tuo percorso','#progress'],
 ['history','Storico allenamenti','Le sessioni salvate','#history'],
 ['settings','Impostazioni','Preferenze e backup','#settings']
];
export function trainerMenuContent(db={},banner='',page='home'){
 const row=(glyph,label,sub,destination)=>{const action=destination.startsWith('#')?'href="'+destination+'"'+(page===destination.slice(1)?' aria-current="page"':''):'type="button" data-act="'+destination+'"';const tag=destination.startsWith('#')?'a':'button';return '<'+tag+' class="trainer-menu-item" '+action+'>'+icon(glyph)+'<span><strong>'+label+'</strong><small>'+sub+'</small></span><span class="trainer-menu-chevron" aria-hidden="true">›</span></'+tag+'>';};
 return '<div class="trainer-menu-heading"><div><p>IL TUO SPAZIO</p><h2 id="trainer-menu-title">Allenatore</h2></div><button type="button" data-menu-close aria-label="Chiudi menu Allenatore">'+icon('close')+'</button></div><div class="trainer-menu-identity">'+banner+'</div><div class="trainer-menu-body"><div class="trainer-menu-overview"><div><strong>'+Number(db.sessions?.length||0)+'</strong><span>ALLENAMENTI</span></div><div><strong>'+Object.keys(db.titles?.unlocked||{}).length+' / 80</strong><span>TITOLI</span></div></div><div class="trainer-menu-list" role="navigation" aria-label="Menu Allenatore">'+menuEntries.map(e=>row(...e)).join('')+'<a class="trainer-menu-item trainer-menu-admin" href="'+ADMINISTRATOR_URL+'" target="_blank" rel="noopener noreferrer">'+icon('lock')+'<span><strong>Administrator ↗</strong><small>Accesso privato · dati di prova separati</small></span></a></div><a class="trainer-menu-home" href="#home">'+icon('home')+'<span>Torna alla Home</span></a></div><p class="trainer-menu-foot">Il tuo percorso. Il tuo stile.</p>';
}
export function setupTrainerMenu({getDb,getBanner,host=globalThis.window,doc=globalThis.document}={}){
 const toggle=doc?.getElementById?.('trainer-menu-toggle');if(!toggle||!doc.createElement||!host)return;
 toggle.innerHTML=icon('menu');
 const drawer=doc.createElement('dialog');drawer.id='trainer-menu-drawer';drawer.setAttribute('aria-labelledby','trainer-menu-title');drawer.className='trainer-menu-drawer';doc.body.append(drawer);
 let opener,previousOverflow='';
 const removeMarker=()=>{const state={...(host.history.state||{})};delete state.shinkaTrainerDrawer;host.history.replaceState(state,'',host.location.href);};
 const close=(back=false)=>{if(!drawer.open)return;drawer.close();if(host.history.state?.shinkaTrainerDrawer){if(back)host.history.back();else removeMarker();}};
 toggle.addEventListener('click',()=>{if(drawer.open)return;opener=doc.activeElement;drawer.innerHTML=trainerMenuContent(getDb(),getBanner(),host.location.hash.slice(1)||'home');previousOverflow=doc.body.style.overflow;doc.body.style.overflow='hidden';drawer.showModal();toggle.setAttribute('aria-expanded','true');host.history.pushState({...host.history.state,shinkaTrainerDrawer:true},'',host.location.href);drawer.querySelector('[data-menu-close]').focus();});
 drawer.addEventListener('close',()=>{doc.body.style.overflow=previousOverflow;toggle.setAttribute('aria-expanded','false');if(opener?.isConnected)opener.focus({preventScroll:true});});
 drawer.addEventListener('cancel',event=>{event.preventDefault();close(true);});
 drawer.addEventListener('click',event=>{if(event.target===drawer){const b=drawer.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)close(true);return;}if(event.target.closest('[data-menu-close]'))close(true);else if(event.target.closest('a[href],[data-act]'))close();});
 host.addEventListener('popstate',()=>{if(drawer.open&&!host.history.state?.shinkaTrainerDrawer)close();});
 host.addEventListener('hashchange',()=>close());
 doc.addEventListener('click',event=>{if(event.target.closest('[data-act="menu-export-backup"]'))doc.getElementById('backup')?.click();});
 return {open:()=>toggle.click(),close:()=>close(true)};
}

