(() => {
  const index=document.querySelector('.idea-index');
  const valid=id=>/^idea-[0-7]$/.test(id);
  function openLinkedIdea(id=window.location.hash.slice(1)){
    if(valid(id)){
      const idea=document.getElementById(id);
      if(idea?.tagName==='DETAILS')idea.open=true;
    }
    if(index)for(const a of index.querySelectorAll('a[href^="#idea-"]')){
      if(a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  openLinkedIdea();
  window.addEventListener('hashchange',()=>openLinkedIdea());
  index?.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const id=event.target.closest('a[href^="#idea-"]')?.getAttribute('href').slice(1);
    if(id)openLinkedIdea(id);
  });
})();
