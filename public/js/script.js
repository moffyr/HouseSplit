/* CSS JS files for decicated sections: importing */
import './sections/navbar.js';
import './sections/expenses.js';
import './sections/charts.js';

//common helper functions
// SOURCE: from my previous assignment for this module
export function displayMsg(msg,output,isError) {
  const msgDisplay = document.createElement('p');
  msgDisplay.textContent = msg;
  if (isError) {
    msgDisplay.classList.add('error-message');
  }
  output.textContent = '';
  output.appendChild(msgDisplay);
  output.style.display = 'block';
}