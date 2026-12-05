/* Accessible in-page confirmations also work in embedded browsers. */
(()=>{'use strict';let active=false;
 window.PortfolioConfirm=message=>new Promise(resolve=>{
  if(active){resolve(false);return;}active=true;const previous=document.activeElement;
  const dialog=document.createElement('dialog');dialog.className='admin-confirm';dialog.setAttribute('aria-label','Confirm Studio action');
  const text=document.createElement('p');text.textContent=message;const actions=document.createElement('div');actions.className='form-actions';
  const cancel=document.createElement('button'),accept=document.createElement('button');cancel.type=accept.type='button';cancel.className='btn btn-secondary';accept.className='btn btn-primary';cancel.textContent='Keep current data';accept.textContent='Confirm action';
  let settled=false;function finish(value){if(settled)return;settled=true;dialog.remove();active=false;if(previous?.isConnected)previous.focus();resolve(value);}
  cancel.addEventListener('click',()=>finish(false));accept.addEventListener('click',()=>finish(true));dialog.addEventListener('cancel',event=>{event.preventDefault();finish(false);});dialog.addEventListener('close',()=>finish(false));
  actions.append(cancel,accept);dialog.append(text,actions);document.body.append(dialog);dialog.showModal();cancel.focus();
 });
})();
