import mongoose from 'mongoose';
import './event_description.js';

const Schema = mongoose.Schema;

const EventTypeSchema = new Schema({
  name: { type: String, required: true, unique: true },
  description: { type: Schema.Types.ObjectId, ref: "EventDescription", required: false }, //if not populated, comes from eventsPackage
  eventsPackage: { type: Schema.Types.ObjectId, ref: "EventsPackage", required: false },
  price: { type: mongoose.Schema.Types.Decimal128, required: false },
  image: { type: String, required: false },
}, {
  // Ensure virtuals are included when converting documents to JSON or Objects
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

EventTypeSchema.virtual("url").get(function () {
  // We don't use an arrow function as we'll need the this object
  return `/event-type/${this._id}`;
});

// Export model
const EventType = mongoose.model("EventType", EventTypeSchema);
export default EventType;