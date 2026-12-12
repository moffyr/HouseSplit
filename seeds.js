//loding var from .env file
require('dotenv').config();

//using require function to load mongoose lib
const mongoose =require('mongoose');

//loading models: Housemate & Expense
const Housemate =require('./models/housemate');
const Expense = require('./models/expense');

//connects to MongoDB- using connection string from .env file
mongoose.connect(process.env.MONGO_URI)
//running: async callback function
  .then(async() => {
    console.log('Connected to MongoDB for seeding...');
    
    //await used to wait for the finishing of each operation. only then moving on to next
    //here: we are deleting existing record for inserting sample data
    await Expense.deleteMany({});
    await Housemate.deleteMany({});

    //
    // SOURCE (sample date): gemini AI- declared in AI declaration form
    const members = await Housemate.insertMany([
      { name: 'Cian Byrne', room: 'Room 1 (Upstairs Front)', monthlyBudget: 950 },
      { name: 'Aoife Murphy', room: 'Room 2 (Upstairs Back)', monthlyBudget: 950 },
      { name: "Liam O'Connor", room: 'Room 3 (Downstairs)', monthlyBudget: 900 }
    ]);

    //housemates ids to constants to use in sample expenses
    const cian = members[0]._id;
    const aoife = members[1]._id;
    const liam = members[2]._id;

    //sample expenses data-to seed the database
    // SOURCE (sample date): gemini AI- declared in AI declaration form
    const sampleExpenses = [
      { title: 'September House Rent (Drumcondra)', category: 'Rent', amount: 2100.00, paidBy: cian, splitType: 'equal', paymentMethod: 'Bank Transfer', expenseDate: '2026-09-01', isSettled: true },
      { title: 'Lidl Weekly Grocery Shop', category: 'Groceries', amount: 76.40, paidBy: aoife, splitType: 'equal', paymentMethod: 'Debit Card', expenseDate: '2026-09-11', isSettled: true },
      { title: 'Virgin Media 500Mb Broadband', category: 'Broadband & Bins', amount: 55.00, paidBy: liam, splitType: 'equal', paymentMethod: 'Direct Debit', expenseDate: '2026-09-19', isSettled: true },
      { title: 'October House Rent', category: 'Rent', amount: 2100.00, paidBy: cian, splitType: 'equal', paymentMethod: 'Bank Transfer', expenseDate: '2026-10-01', isSettled: true },
      { title: 'Electric Ireland Bi-Monthly Bill', category: 'Electricity & Gas', amount: 162.30, paidBy: liam, splitType: 'equal', paymentMethod: 'Direct Debit', expenseDate: '2026-10-15', isSettled: true },
      { title: 'Dunnes Stores Kitchen & Food Shop', category: 'Groceries', amount: 88.50, paidBy: aoife, splitType: 'equal', paymentMethod: 'Revolut', expenseDate: '2026-10-24', isSettled: true },
      { title: 'November House Rent', category: 'Rent', amount: 2100.00, paidBy: cian, splitType: 'equal', paymentMethod: 'Bank Transfer', expenseDate: '2026-11-01', isSettled: true },
      { title: 'Panda Waste Bin Collection', category: 'Broadband & Bins', amount: 42.00, paidBy: aoife, splitType: 'equal', paymentMethod: 'Debit Card', expenseDate: '2026-11-12', isSettled: false },
      { title: 'Tesco Bulk Groceries & Cleaning', category: 'Groceries', amount: 84.90, paidBy: liam, splitType: 'equal', paymentMethod: 'Revolut', expenseDate: '2026-11-23', isSettled: false },
      { title: 'December House Rent', category: 'Rent', amount: 2100.00, paidBy: cian, splitType: 'equal', paymentMethod: 'Bank Transfer', expenseDate: '2026-12-01', isSettled: false },
      { title: 'Bord Gais Winter Gas Heating', category: 'Electricity & Gas', amount: 129.00, paidBy: aoife, splitType: 'equal', paymentMethod: 'Debit Card', expenseDate: '2026-12-04', isSettled: false },
      { title: 'Woodies Extension Lead & LED Bulbs', category: 'Household', amount: 27.00, paidBy: liam, splitType: 'equal', paymentMethod: 'Cash', expenseDate: '2026-12-07', isSettled: false }
    ];

    //inserting sample expenses into the database
    await Expense.insertMany(sampleExpenses);

    //logging action completion to console
    console.log('Seeded 3 housemates and 12 expenses.');

    //closing the connection to MongoDB
    mongoose.connection.close();
  })
  //logging any error that may occur to console
  .catch(err => console.log(err));