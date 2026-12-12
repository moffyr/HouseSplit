// importing required modules
// setting up the server
// seeting up mongodb connection

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const _ = require('lodash');
const Housemate = require('./models/housemate');
const Expense = require('./models/expense');

//creating express instance
const app = express();
//uses env port or 3000 as default
const PORT = process.env.PORT || 3000;


//rendering ejs templates
app.set('view engine', 'ejs');
//serving files in public to brower
app.use(express.static('public'));
// parsing data from form submission
app.use(express.urlencoded({ extended: true }));
//for parsing JSON data
app.use(express.json());


// connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => console.log(err));



// helper function:to calculate split totals+ balances of each housemate
function calculateSplitSummary(housemates,allExpenses) {
  //here 1 is used to avoding division by 0
  const count = housemates.length || 1;
  // filtering unsettled shared expenses
  const unsettledShared = allExpenses.filter(exp => !exp.isSettled && exp.splitType === 'equal');

  //calulating total unsetteled fair shared expenses for each housemate
  let unsettledTotal = 0;
  unsettledShared.forEach(exp => {
    unsettledTotal += exp.amount;
  });
  const fairShare = unsettledTotal/ count;

  // calculating balances for each housemate
  const balances = housemates.map(member => {
    let paid = 0;
    unsettledShared.forEach(exp =>{
      if (exp.paidBy && exp.paidBy._id.toString() === member._id.toString()) {
        paid += exp.amount;
      }
    });
    const net = Number((paid -fairShare).toFixed(2));

    //returing each housemates infor and calculated balances
    return {
      name: member.name,
      room: member.room,
      paidUnsettled: paid.toFixed(2),
      net
    };
  });

  // filtring debtors and creditors
  const debtors = balances.filter(b => b.net < -0.01).map(b => ({ name: b.name, owe: Math.abs(b.net) }));
  const creditors = balances.filter(b => b.net > 0.01).map(b => ({ name: b.name, owed: b.net }));
  
  // calculating transfers to settle debts
  const transfers = [];
  let i = 0;
  let j = 0;
  // while there are debtors/creditors yet to process
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].owe, creditors[j].owed);
    if (amount > 0.01){
      transfers.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: amount.toFixed(2)
      });
    }
    debtors[i].owe -= amount;
    creditors[j].owed -= amount;
    if (debtors[i].owe < 0.01) i++;
    if (creditors[j].owed < 0.01) j++;
  }

  // calculating:total money spent by all housemates
  let totalSpent = 0;
  allExpenses.forEach(exp => {
    totalSpent +=exp.amount;
  });
  
  // returning: calculated summary data
  return {
    totalSpent: totalSpent.toFixed(2),
    unsettledTotal: unsettledTotal.toFixed(2),
    fairShare: fairShare.toFixed(2),
    balances,
    transfers
  };
}



// here: / gets all housemates+ expenses. renders index.ejs + the summary data (by calling function calculateSplitSummary)
app.get('/', async (req, res) => {
  try {
    const housemates = await Housemate.find({}).sort({ name: 1 });
    const allExpenses = await Expense.find({}).populate('paidBy');
    const summary = calculateSplitSummary(housemates, allExpenses);

    res.render('index', {
      title: 'Home',
      bodyClass: 'home-page',
      summary,
      totalCount: allExpenses.length
    });
  } catch (err) {
    console.log(err);
    res.status(500).send('Server error loading teh home page.');
  }
});

//here: /expenses reads query strings (optional) --> builds query obj (MongoDB) --. filters by the category
app.get('/expenses', async (req, res) => {
  try {
    const category = req.query.category || 'All';
    const status = req.query.status ||'All';
    const search = (req.query.search || '').trim();

    const query = {};
    if (category !== 'All') query.category = category;
    if (status === 'Settled') query.isSettled = true;
    if (status === 'Unsettled')query.isSettled = false;
    // to avoid regex errors:
    if (search) query.title = { $regex: _.escapeRegExp(search), $options: 'i' };

    const housemates = await Housemate.find({}).sort({ name: 1 });
    //sorts newest date first
    const expenses = await Expense.find(query).populate('paidBy').sort({ expenseDate: -1 });
    const allExpenses = await Expense.find({}).populate('paidBy');
    const summary = calculateSplitSummary(housemates, allExpenses);

    res.render('expenses', {
      title: 'Expenses & Splits',
      bodyClass: 'expenses-page',
      expenses,
      housemates,
      housemateCount: housemates.length ||3,
      summary,
      filters: { category, status,search },
      errors: [],
      formData: {}
    });
  } catch (err) {
    console.log(err);
    res.status(500).send('Error retrieving expenses.');
  }
});

//Validate + save new expense
// here boolean is used to check if checkbox is checked or not: as if not checked, no value is received 
app.post('/expenses', async (req,res) => {
  const { title, category, amount, paidBy, splitType, paymentMethod, expenseDate, isSettled } = req.body;
  const errors = [];

  if (!title || title.trim().length < 3) {
    errors.push('Please enter a description (at least 3 characters).');
  }
  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0 || parsedAmount > 15000) {
    errors.push('Please enter a valid amount greater than €0.00.');
  }
  if (!mongoose.Types.ObjectId.isValid(paidBy)) {
    errors.push('Please select a valid housemate.');
  }
  if (!expenseDate || !/^\d{4}-\d{2}-\d{2}$/.test(expenseDate)) {
    errors.push('Please select a valid date.');
  }

  if (errors.length > 0) {
    const housemates = await Housemate.find({}).sort({ name: 1 });
    const expenses = await Expense.find({}).populate('paidBy').sort({ expenseDate: -1 });
    const summary = calculateSplitSummary(housemates, expenses);

    return res.status(400).render('expenses', {
      title: 'Expenses & Splits',
      bodyClass: 'expenses-page',
      expenses,
      housemates,
      housemateCount: housemates.length || 3,
      summary,
      filters: { category:'All', status: 'All', search: '' },
      errors,
      formData: req.body
    });
  }

  try {
    const newExpense = new Expense({
      title: title.trim(),
      category,
      amount: Math.round(parsedAmount * 100) / 100,
      paidBy,
      splitType: splitType || 'equal',
      paymentMethod,
      expenseDate,
      isSettled:isSettled === 'on'
    });

    await newExpense.save();
    res.redirect('/expenses');
  } catch (err) {
    console.log(err);
    res.status(400).redirect('/expenses');
  }
});

//Render edit page
app.get('/expenses/:id/edit', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).render('404', { title: 'Not Found', bodyClass: 'home-page' });
    }
    const expense = await Expense.findById(req.params.id);
    const housemates= await Housemate.find({}).sort({ name: 1 });

    if (!expense) {
      return res.status(404).render('404', { title:'Not Found', bodyClass: 'home-page' });
    }

    res.render('edit', {
      title: 'Edit Expense',
      bodyClass: 'expenses-page',
      expense,
      housemates,
      errors: []
    });
  } catch (err) {
    console.log(err);
    res.status(404).render('404', { title: 'Not Found', bodyClass: 'home-page' });
  }
});

//Save updated expense
app.post('/expenses/:id/update', async (req, res) => {
  const { title, category, amount, paidBy, splitType, paymentMethod, expenseDate, isSettled } = req.body;
  const parsedAmount = parseFloat(amount);

  if (!title || title.trim().length < 3 || isNaN(parsedAmount) || parsedAmount <= 0) {
    const expense = await Expense.findById(req.params.id);
    const housemates = await Housemate.find({}).sort({ name:1});
    return res.status(400).render('edit', {
      title: 'Edit Expense',
      bodyClass: 'expenses-page',
      expense,
      housemates,
      errors: ['Please enter a valid description and positive amount.']
    });
  }

  try {
    await Expense.findByIdAndUpdate(
      req.params.id,
      {
        title: title.trim(),
        category,
        amount: Math.round(parsedAmount * 100) / 100,
        paidBy,
        splitType,
        paymentMethod,
        expenseDate,
        isSettled: isSettled === 'on'
      },
      { runValidators: true }
    );
    res.redirect('/expenses');
  } catch (err) {
    console.log(err);
    res.status(500).send('Error updating expense.');
  }
});

//Toggle settled status making use of fetch Fetch
app.patch('/expenses/:id/toggle',async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ error: 'Not found' });

    expense.isSettled =!expense.isSettled;
    await expense.save();
    res.json({ success: true,isSettled: expense.isSettled });
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle status' });
  }
});

//Delete expense by Fetch
app.delete('/expenses/:id',async(req, res) => {
  try {
    await Expense.findByIdAndDelete(req.params.id);
    res.json({ redirect: '/expenses' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete expense' });
  }
});



// Charts page
// expenses fetched sorted by date (olderst to newsest)
app.get('/charts', async (req,res) => {
  try {
    const expenses = await Expense.find({}).populate('paidBy').sort({ expenseDate: 1 });
    const housemates = await Housemate.find({}).sort({ name: 1 });

    //initialized to group expenses
    const categoryTotals ={};
    const unsettledTotals ={};
    const monthTotals ={};
    const monthBillsOnly = {};
    const memberTotals = {};

    housemates.forEach(h => {
      memberTotals[h.name] = 0;
    });

    expenses.forEach(exp => {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
      if (!exp.isSettled) {
        unsettledTotals[exp.category] = (unsettledTotals[exp.category] || 0) + exp.amount;
      }

      // to group expenses by month and seperate non rent bills
      const month = exp.expenseDate.slice(0, 7);
      monthTotals[month] =(monthTotals[month] || 0) + exp.amount;
      if (exp.category !=='Rent') {
        monthBillsOnly[month] = (monthBillsOnly[month] || 0) + exp.amount;
      }

      if (exp.paidBy &&memberTotals[exp.paidBy.name] !== undefined) {
        memberTotals[exp.paidBy.name] += exp.amount;
      }
    });

    const categories = Object.keys(categoryTotals);
    const months = Object.keys(monthTotals);

    //building chart data 
    const chartData = {
      categories,
      allCategoryValues: categories.map(c => Number(categoryTotals[c].toFixed(2))),
      unsettledCategoryValues: categories.map(c => Number((unsettledTotals[c] || 0).toFixed(2))),
      months,
      monthTotals: months.map(m => Number(monthTotals[m].toFixed(2))),
      monthBillsOnly: months.map(m => Number((monthBillsOnly[m] || 0).toFixed(2))),
      memberNames: Object.keys(memberTotals),
      memberValues: Object.values(memberTotals).map(v => Number(v.toFixed(2)))
    };

    // converting it and then sending it to chart.ejs to render the charts
    res.render('charts', {
      title: 'Spending Charts',
      bodyClass: 'charts-page',
      chartDataJSON: JSON.stringify(chartData)
    });
  } catch (err) {
    console.log(err);
    res.status(500).send('Error generating charts.');
  }
});

// 404 Page: for any unmached URL (therefore placed abt bottom)
app.use((req, res) => {
  res.status(404).render('404', { title: '404 - Not Found', bodyClass: 'home-page' });
});