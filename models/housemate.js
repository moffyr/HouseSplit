//using require function to load mongoose lib
const mongoose = require('mongoose');
//constant pointing to mongoose: schema constructor
const Schema = mongoose.Schema;

// stor the housemates
const housemateSchema = new Schema({
  //unique name after whitespace trimming
  name: {
    type: String,
    required: [true, 'Housemate name is required'],
    unique: true,
    trim: true
  },
  //room label after whitespace trimming
  room: {
    type: String,
    required: [true, 'Room label is required'],
    trim: true
  },
  //monthy budjet > 50 & default: 950
  monthlyBudget: {
    type: Number,
    required: true,
    min: [50, 'Monthly budget must be at least €50'],
    default: 950
  }
  //to create/update each housemate record automatically: createdAt & updatedAt feids
}, { timestamps: true });

//model creation(Housemate): using housemateSchema
//moongoose creates Housemates(plural) in MongoDB
const Housemate = mongoose.model('Housemate', housemateSchema);
//allowing: other files- to use this Housemate model
module.exports = Housemate;