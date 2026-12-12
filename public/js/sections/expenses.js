// importing function from script.js
import { displayMsg } from '../script.js';

//EXPENSES SECTION
const expenseForm = document.querySelector('.expense-form');
const clientFeedback = document.querySelector('.client-feedback');
const statusButtons = document.querySelectorAll('.status-pill');
const deleteButtons = document.querySelectorAll('.btn-delete');

//core logic
if (expenseForm) {
  expenseForm.addEventListener('submit', e => {
    const titleVal = document.getElementById('title').value.trim();
    const amountVal = parseFloat(document.getElementById('amount').value);

    // form validation check: title is too small
    if(titleVal.length < 3) {
      e.preventDefault();
      displayMsg('Please enter a description for the expense longer than 2 characters.', clientFeedback, true);
      return;
    }

    // form validation check: amount must be a number > 0
    if (isNaN(amountVal) ||amountVal <= 0) {
      e.preventDefault();
      displayMsg('Please enter an amount more than 0. ', clientFeedback, true);
    }
  });
}

//iterating over each status button
statusButtons.forEach(btn => {
  //event listener
  btn.addEventListener('click',() => {
    const id = btn.dataset.id;
    //calling helper function: to change expence status
    toggleExpenseStatus(id);
  });
});

//iterating over each delete button
deleteButtons.forEach(btn=> {
  //event listener
  btn.addEventListener('click',() => {
    //if btn is not armed
    if (btn.dataset.armed !== 'true') {
      //arm it: chenge text to confirm
      btn.dataset.armed = 'true';
      btn.textContent = 'Confirm?';
      //for 3seconds: it is armed
      setTimeout(() => {
        btn.dataset.armed = 'false';
        btn.textContent = 'Delete';
      }, 3000);
      return;
    }
    //if user clicks within 3 seconds while it is armed
    const id =btn.dataset.doc;
    deleteExpenseRecord(id);
  });
});

//helper functions
//to switch status of expense: setteled or unsettled
function toggleExpenseStatus(id) {
  //sends a background htpp request to modify part of the expense record
  fetch(`/expenses/${id}/toggle`,{ method: 'PATCH' })
    .then(response => {
       // checking if the response is not okay
      if (!response.ok) {
        //throws an error + jumps to that .catch() code block
        throw new Error('Could not update settled status. Please try again.');
      }
      //returning the converted json reply to js obj
      return response.json();
    })
    .then(data => {
      //if response(data) id successful
      if (data.success) {
        //replod page: with changes
        window.location.reload();
      }
    })
    //if response is error: fisplay it to user
    .catch(error => {
      if (clientFeedback) {
        displayMsg(error.message, clientFeedback, true);
      }
    });
}

// helper function to delete an expense record
//coded similarly to toggleExpenseStatus() function: refer to comments there
function deleteExpenseRecord(id) {
  //sends a background htpp patch request
  fetch(`/expenses/${id}`, { method: 'DELETE' })
    .then(response =>{
      if (!response.ok) {
        throw new Error('Could not delete expense. Please try again.');
      }
      return response.json();
    })
    .then(data => {
      if (data.redirect) {
        window.location.href = data.redirect;
      }
    })
    .catch(error => {
      if (clientFeedback) {
        displayMsg(error.message, clientFeedback, true);
      }
    });
}