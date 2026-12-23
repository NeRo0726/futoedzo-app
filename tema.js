/* A villanás elkerülésére a fejlécben fut. A kinézet eszközönként külön beállítás. */
function temaz(t){try{if(t)localStorage.setItem('futoedzo-tema',t);t=localStorage.getItem('futoedzo-tema')}catch(e){}t=t||'auto';const s=t=='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'sotet':'vilagos'):t;document.documentElement.dataset.tema=s;document.querySelector('meta[name=theme-color]').content=s=='sotet'?'#0b111c':'#f4f6f9';return t}
temaz();matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>temaz());
