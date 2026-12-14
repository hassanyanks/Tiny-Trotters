import express from 'express';
import { packages } from '../controllers/servicesControllers.js';
import { cachedCitiesStr } from '../utils/cityService.js';

const router = express.Router();

router.get('/services', packages);

router.post('/events/view', (req, res, next) => {
  try {
    const payload = req.body.payload && typeof req.body.payload === 'string' ? JSON.parse(req.body.payload) : [];
    res.locals.citiesServed = cachedCitiesStr;
    res.render('event_products', { payload });
  } catch (err) {
    next(err);
  }
});

router.post('/event-view', (req, res, next) => {
  try {
    const payload = req.body.payload && typeof req.body.payload === 'string' ? JSON.parse(req.body.payload) : [];
    console.log( `req body payload is ${JSON.stringify(payload.eventsPackage)}`)
    res.locals.citiesServed = cachedCitiesStr;
    res.locals.name = payload.name;
    res.locals.image = payload.image;
    res.locals.freeAccessories = payload.freeAccessories ?? (payload.eventsPackage.freeAccessories ?? payload.freeAccessories)
    res.locals.price = payload.price ?? (payload.eventsPackage.price?.$numberDecimal ?? payload.price)
    res.locals.description = payload.description ? payload.description.content : payload.eventsPackage.description;
    res.locals.duration = payload.duration ?? (payload.eventsPackage.duration?.$numberDecimal ?? payload.duration)
    res.render('event_view');
  } catch (err) {
    next(err);
  }
});

export default router;

