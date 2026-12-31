/**
 * Runs before first paint. A saved light theme never flashes dark, and the
 * loading screen shows once per visit. It is skipped for reduced motion and for
 * links straight to a section, and clears itself if the page's code never loads.
 */
export const bootScript = `(function(){var d=document.documentElement;
try{if(localStorage.getItem("theme")==="light")d.dataset.theme="light"}catch(e){}
try{if(sessionStorage.getItem("intro")||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
sessionStorage.setItem("intro","1")}catch(e){return}
d.dataset.intro="build";setTimeout(function(){delete d.dataset.intro},7000)})()`;
