import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const EventsPackageSchema = new Schema({
  name: { type: String, required: true, unique: true },
  description: { type: Array, required: false },
  duration: { type: mongoose.Schema.Types.Decimal128, required: true },
  freeAccessories: { type: mongoose.Schema.Types.Number, required: true },
  costumeIncluded: { type: mongoose.Schema.Types.Boolean, required: true },
  price: { type: mongoose.Schema.Types.Decimal128, required: true },
});

EventsPackageSchema.virtual("url").get(function () {
  // We don't use an arrow function as we'll need the this object
  return `/events-package/${this._id}`;
});

// Export model
const EventsPackage = mongoose.model("EventsPackage", EventsPackageSchema);
export default EventsPackage;