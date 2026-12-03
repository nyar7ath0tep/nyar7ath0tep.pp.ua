(() => {
  function openLinkedIdea() {
    const id = window.location.hash.slice(1);
    if (!/^idea-[0-7]$/.test(id)) return;
    const idea = document.getElementById(id);
    if (idea && idea.tagName === 'DETAILS') idea.open = true;
  }

  openLinkedIdea();
  window.addEventListener('hashchange', openLinkedIdea);
})();
