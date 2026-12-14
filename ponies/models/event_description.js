import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const EventDescriptionSchema = new Schema({
  content: { type: Array, required: true },
}, {
  // Ensure virtuals are included when converting documents to JSON or Objects
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

EventDescriptionSchema.virtual("url").get(function () {
  // We don't use an arrow function as we'll need the this object
  return `/event-description/${this._id}`;
});

// Export model
const EventDescription = mongoose.model("EventDescription", EventDescriptionSchema, 'eventdescriptions');
export default EventDescription;