(() => {
  'use strict';
  const root=document.documentElement;
  function preferred() {
    try {const saved=localStorage.getItem('idowu-portfolio-theme');if(saved==='light'||saved==='dark') return saved;}catch(_){/* storage disabled */}
    return matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';
  }
  function setTheme(theme) {
    root.dataset.theme=theme;
    root.style.colorScheme=theme;
    const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=theme==='light'?'#fbf7f7':'#160f16';
    document.querySelectorAll('[data-theme-switch]').forEach(button=>{
      button.setAttribute('aria-label',theme==='dark'?'Switch to light mode':'Switch to dark mode');
      button.setAttribute('title',theme==='dark'?'Switch to light mode':'Switch to dark mode');
      button.setAttribute('aria-pressed',String(theme==='light'));
      const icon=button.querySelector('[data-theme-icon]');if(icon)icon.textContent=theme==='dark'?'☀':'☾';
      const text=button.querySelector('[data-theme-label]');if(text)text.textContent=theme==='dark'?'Light mode':'Dark mode';
    });
    window.dispatchEvent(new CustomEvent('owner-theme-updated'));
  }
  setTheme(root.dataset.theme||preferred());
  document.querySelectorAll('[data-theme-switch]').forEach(button=>button.addEventListener('click',()=>{
    const next=root.dataset.theme==='dark'?'light':'dark';setTheme(next);
    try{localStorage.setItem('idowu-portfolio-theme',next);}catch(_){/* storage disabled */}
  }));
  const system=matchMedia('(prefers-color-scheme: light)');
  if(system.addEventListener)system.addEventListener('change',()=>{
    try {if(localStorage.getItem('idowu-portfolio-theme'))return;}catch(_){/* use system */}
    setTheme(system.matches?'light':'dark');
  });
})();
