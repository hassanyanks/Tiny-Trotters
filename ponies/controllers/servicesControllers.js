import EventType from "../models/event_type.js";
import EventsPackage from "../models/event_package.js";
import Accessory from "../models/accessory.js";
import { cachedCitiesStr } from '../utils/cityService.js';
import { asyncHandler } from "../utils/asyncHandler.js";

export const packages = asyncHandler(async(req, res, next) => {
  try {    
    const [eventTypes, eventsPackages, accessories] = await Promise.all([
      EventType.find().sort({name: 1}).populate('eventsPackage').populate('description'),
      EventsPackage.find().sort({name: 1}),
      Accessory.find().sort({name: 1})
    ]);
    console.log(`event types:  ${JSON.stringify(eventTypes.filter(event => event.name.includes('Quince') ))}`)
    res.locals.citiesServed = cachedCitiesStr;
    res.locals.eventTypes = eventTypes;
    res.locals.eventsPackages = eventsPackages;
    res.locals.accessories = accessories;
    res.render("services");
  } catch (error) {
    next(error);
  }
});
