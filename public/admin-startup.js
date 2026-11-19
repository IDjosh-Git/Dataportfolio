/* Reveal Studio once the layout, session, and saved appearance are ready. */
(()=>{'use strict';
 const html=document.documentElement;
 const appearance=window.PortfolioSitePalette?.ready;
 let appearanceReady=!appearance;
 let sessionReady=false,designReady=false;
 const finish=()=>{if(sessionReady&&designReady&&appearanceReady&&html.dataset.studioStartup!=='ready'){clearTimeout(timeout);html.dataset.studioStartup='ready';const indicator=document.querySelector('.site-load-indicator');if(indicator){indicator.classList.add('is-complete');const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;window.setTimeout(()=>indicator.remove(),reduced?0:280);}}};
 const fail=()=>{clearTimeout(timeout);html.dataset.studioStartup='failed';const message=document.getElementById('studioStartupMessage');if(message)message.textContent='Studio could not finish loading. Check your connection and reload.';};
 const timeout=setTimeout(fail,15000);
 window.PortfolioStudioStartup=Object.freeze({sessionReady(){sessionReady=true;finish();},designReady(){designReady=true;finish();},fail});
 const settleAppearance=()=>{appearanceReady=true;finish();};
 appearance?.then(settleAppearance,settleAppearance);
})();
