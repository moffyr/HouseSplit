//NAVIGATION
// SOURCE: from my previous assignment for this module

const mobileNav = document.querySelector('.mobile-nav');
const menuBtn = document.querySelector('.menu-btn');
const closeBtn = document.querySelector('.close-btn');

//core logic: event listeners-only if all 2 specidied elemenst exist
if (menuBtn && closeBtn && mobileNav) {
  menuBtn.addEventListener('click', displayMobileNav);
  closeBtn.addEventListener('click', closeMobileNav);
}

//helper functions
//displaying 
function displayMobileNav() {
  mobileNav.style.display = 'flex';
}
//hiding
function closeMobileNav() {
  mobileNav.style.display = 'none';
}