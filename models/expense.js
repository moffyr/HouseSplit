//using require function to load mongoose lib
//constant pointing to mongoose: schema constructor
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// stores each rent, utility, or grocery bill linked to a housemate
const expenseSchema = new Schema({
  //expense description after whitespace trimming > 2 & < 80 chars
  title: {
    type: String,
    required: [true, 'Expense description is required'],
    minlength: [3, 'Description must be at least 3 characters'],
    maxlength: [80, 'Description must be under 80 characters'],
    trim: true
  },
  //predefined expense categories
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Rent', 'Electricity & Gas', 'Broadband & Bins', 'Groceries', 'Household']
  },
  //expense amount > 0.00 & < 15,000
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than €0.00'],
    max: [15000, 'Amount cannot exceed €15,000']
  },
  //links every expense- to housemate(who paid)
  paidBy: {
    //foreign key to housemate model: housemate id
    type: Schema.Types.ObjectId,
    ref: 'Housemate',
    required: [true, 'Please select who paid']
  },
  //type of expense split
  splitType: {
    type: String,
    //categories: equal among housemates or personal
    enum: ['equal', 'personal'],
    //default: equal spliting among housemates
    default: 'equal',
    required: true
  },
  //playment method
  paymentMethod: {
    type: String,
    //categories:
    enum: ['Revolut', 'Bank Transfer', 'Debit Card', 'Direct Debit', 'Cash'],
    required: [true, 'Payment method is required']
  },
  //date of expense
  expenseDate: {
    type: String,
    required: [true, 'Date is required'],
    //dat format: YYYY-MM-DD
    match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format']
  },
  //status: settled or unsettled
  isSettled: {
    type: Boolean,
    //deaulting: unsettled
    default: false
  }
  //to create/update record automatically: createdAt & updatedAt feids
}, { timestamps: true });

//model creation(Expense): using expenseSchema
//moongoose creates Expenses(plural) in MongoDB
const Expense = mongoose.model('Expense', expenseSchema);
//allowing: other files- to use this Expense model
module.exports = Expense;