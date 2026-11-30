/*
 * CodeStoryPages.js - Builds Code Story page list
 * ver 1.0 - 04 May 2026
 * Jim Fawcett
 */

function buildPages() {
  const pgs = document.getElementById('pages');
  if(isDefined(pgs)) {
    pgs.innerHTML =
    "<div class='darkItem listheader' onclick='togglePages()'>Project Story Pages</div>\
    <div class='menuBody'>\
      </div>\
    <div style='height:0.5em;'></div>";
  }
}
