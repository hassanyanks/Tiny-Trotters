#! /usr/bin/env node
import dotenv from 'dotenv';
import path from 'path';
import {MongoClient} from 'mongodb';
//import ScheduledEvent from '../models/scheduled_event.js';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });

var nodeEnv = process.argv[2];

if( !nodeEnv ) {
    console.error("USAGE:  node --env-file=../.env populateDb.mjs dev|prod" );
    process.exit(1);
}
if( nodeEnv !== 'prod' && nodeEnv !== 'dev' ) {
    console.error("USAGE:  environment must be one of these:  dev|prod" );
    process.exit(1);
}
if( nodeEnv === 'prod' ) {
  const rl = readline.createInterface({ input, output });
  // Use await to pause execution for user input
  const answer = await rl.question("Are you sure you want to run this on the prod env? (yes|no)");
  if( answer === 'no') {
    console.log('you have chosen to exit.');
    process.exit(0);
  }
  rl.close(); // Crucial: Closes the stream so the CLI can exit
}

var packages = [];
var eventDescriptions = [];
var ponies = [];
var accessories = [];
var eventTypes = [];
var scheduledEvents = [];
var states = [];
var cities = [];
const nWithTilde = "\u00F1"; // ñ

console.log(`nodeEnv:  ${nodeEnv}, pswd: ${process.env.MONGODB_PASSWORD_DEV}, db str:  ${process.env.MONGODB_DB_STR_DEV}`);
const pswd = nodeEnv === 'dev' ? process.env.MONGODB_PASSWORD_DEV : process.env.MONGODB_PASSWORD;
const dbStr = nodeEnv === 'dev' ? process.env.MONGODB_DB_STR_DEV : process.env.MONGODB_DB_STR;
const mongoDB = `mongodb+srv://${process.env.MONGODB_USERNAME}:${pswd}${dbStr}/${process.env.DB_NAME}`;

console.log(`mongodb url:  ${mongoDB}`)
main().catch((err) => console.log(err));

async function main() {
    const client = new MongoClient(mongoDB);
    await client.connect(mongoDB);
    console.log("Debug: Should be connected?");
    console.log("hydrating DB...");
    const db = client.db(process.env.DB_NAME);

    const packagesCollection = db.collection('eventspackages');
    await createPackages(packagesCollection);
    const eventDescriptionsCollection = db.collection('eventdescriptions');
    await createEventDescriptions(eventDescriptionsCollection);

    for(let i=0; i < eventDescriptions.length; i++) {
      console.log( `Event Description ${i}:  ${eventDescriptions[i].content.toString()}`)
    }
    
    const eventTypesCollection = db.collection('eventtypes');
    await createEventTypes(eventTypesCollection);


/*

    const poniesCollection = db.collection('ponies');
    await createPonies(poniesCollection);
    const accessoriesCollection = db.collection('ponyeventaccessories');
    await createAccessories(accessoriesCollection);
    const statesCollection = db.collection('states');
    await createStates(statesCollection);
    const citiesCollection = db.collection('cities');
    await createCities(citiesCollection);
    const cityAddressesCollection = db.collection('cityaddresses');
    await createCityAddresses(cityAddressesCollection);
    const picturesCollection = db.collection('pictures');
    await createPictures(picturesCollection);
    const usersCollection = db.collection('users');
    await createUsers(usersCollection);
*/

    //const ponyRolesCollection = db.collection('ponyroles');
    //await createPonyRoles(ponyRolesCollection);
    //const scheduledEventsCollection = db.collection('scheduledevents');
    //await insertScheduledEvent(scheduledEventsCollection);
    console.log("Debug: Closing MongoClient");
    client.close();
}

/* 0 - Birthday & Holiday, 1 - Wedding & Quince, 2 - Tiny Trotters Classics, 3 - Tiny Trotters Shorties   */

/* 0 - Princess & Unicorn Dream Party, 1 - Cowboy / Cowgirl Roundup, 2 - Fairy Garden Tea Party, 3 - Barnyard Buddies / Petting Farm Party, 
   4 - Fall Festival, Halloween, Winter Wonderland, 5 - Classic Birthday Party, 6 - Toddler / First Birthday / Petting Party, 7 - Photo Op / Holiday / Festival Party,
   8 - Quince, 9 - Wedding & Engagement,  10 - Anniversaries, Vow Renewals & Milestone Birthdays, 11 - Garden and Derby */

const packageDescriptions = [
  ["Great to bring a bit of magic to your backyard", "Photo opportunities & incredible memories"],
  ["For those who want to make a statement with an adorable escort", "Rings delivered by ponies", "Unforgettable photos", "Cocktail or reception greeter",
    "First walk or grand entrance"],
  ["Everyone's favorite fun-filled events for wide variety of themes and every season of the year"],
  ["Our shorter events but still with all the fun!!"]
];

async function createPackages(collection) {
  console.log(`Adding packages`);

  await Promise.all([
    packageCreate(collection, 0, "Birthday and Holiday", packageDescriptions[0], 3, 2, true, 750.00),
    packageCreate(collection, 1, "Special Occasion", packageDescriptions[1], 3, 5, false, 950.00),
    packageCreate(collection, 2, "Tiny Trotters Classics", packageDescriptions[2], 3, 3, false, 850.00),
    packageCreate(collection, 3, "Tiny Trotters Shorties", packageDescriptions[3], 1, 3, false, 250.00),
  ]);

}

async function packageCreate( collection, id, name, description, duration, freeAccessories, costumeIncluded, price ) {
  const updatedPackage = await collection.findOneAndUpdate(
      {id},
      { $set: 
          {
              id,
              name,
              description,
              duration,
              freeAccessories,
              costumeIncluded, 
              price,
          }
        },
      { upsert: true, returnDocument: 'after' }
  );
  packages[id] = updatedPackage;
}

async function createEventDescriptions(collection) {
  console.log(`Adding event descriptions`);
  await Promise.all([
    eventDescriptionCreate(collection, 0, ["Two princesses are better than one--double your fun!", "Best for 3-7 year olds", "With slow sparkle walks & head-bows for photos, the Unicorn Pony makes every little guest feel like royalty", "Matching pastel Royal Escort Pony in flower garland accompanies the Unicorn on walks", "Very photo heavy"]),
    eventDescriptionCreate(collection, 1, ["For kids who want to GO--less sparkle, more adventure:  kids can be real cowpokes for the day", "Best for 4-10 year olds", "Trail Boss Pony with Western tack and bandana leads everyone on the trail--all the vibes", "Ranch Hand Pony works the corral for petting and grooming at the cowboy-hat photo station"],),
    eventDescriptionCreate(collection, 2, ["Best for toddlers, small backyards, low-key parties", "Calm, tiny, touchable Tea Party Host Pony in a flower crown & light tutu stands for brushing, flower-picking, & photos--magic without the chaos"],),
    eventDescriptionCreate(collection, 3, ["Best for 1-4 year olds, first birthdays, mixed ages", "Ambassador Pony--anchor of the petting zone--stands for brushing while toddlers feed him hay", "Second pony is for petting & cuddling--great for parents who want zero pressures"],),
    eventDescriptionCreate(collection, 4, ["Best for community events, HOAs, photo ops", "Photo Op Pony's job is to look cute in pumpkin pony, reindeer pony, spooky unicorn costume--we style, you shoot", "Pony takes breaks on a hay bale between sets"],),
    eventDescriptionCreate(collection, 5, ["Leader Pony takes you 'round the yard the entire party", "While awaiting a walk with the Leader Pony, kids can brush, pet, feed, and take photos with the Wingman Pony holding down the cuddle station"],),
    eventDescriptionCreate(collection, 6, ["This is where the two pony system shines", "Super low-key Wingman Pony is the star here--stands & soaks up toddler attention, loves brushing, petting, and gentle feeding", "Leader Pony is for lots of cuddles but also does very short, slow walks--always zero pressure on little ones"],),
    eventDescriptionCreate(collection, 7, ["Wingman Pony is the Model wearing costume (pumpkin, reindeer, bunny, etc.) and posing for photos", "Leader Pony backs up Wingman for quick 1-minute or so walks or changes into the costume to give Leader a short break"],),
    eventDescriptionCreate(collection, 8, ["Two gentlemen for your " + `Quincea${nWithTilde}era` + ": our pony Rooster for your magical moment, our pony Prince for your guests", "Rooster is El Charro de Honor for your " + `Quincea${nWithTilde}era's` + " grand entrance and photoshoot partner", 
      "Rooster is fully styled--with flower crown, pastel tack, or charro-inspired--for the grand entrance, photos, waltz-area walk, dreamy barn/garden portraits, and special " + `Quincea${nWithTilde}era` + "-only walk",
      "Prince is El Principe del Pueblo and holds down the party should Rooster need a rest", 
      "Prince is also your 1) kids & tias interactive guest experience pony 2) 'Feliz 15' sign photo prop 3) brushing station 4) calming presence keeping little guests entertained"],),
  
    eventDescriptionCreate(collection, 9,   ["For lover stories that started with a pony phase", "Our ponies Prince and Rooster add a soft, editorial, unforgettable touch--pure romance and perfectly posed photos",
      "White ponies, soft florals, editorial photos", "This is the time to shine for our pony (Photo Op) Prince as your wedding/engagement pony--bathed, braided, flower crown, draped veil or bow tie",
      "Prince's only job is to stand beautifully for portraits, first look photos, flower girl/ring bearer photos, guest cocktail hour selfies, etc.",
      "Our pony Rooster--the Gentlemen's Escort pony here--comes as pony Prince's companion and support", "If you want a little movement, Rooster is available for a styled, led walk with the bride, groom, or flower girl for photos",
      "Most weddings, he's the second photo pony--individuals with the bride, then groom, or both together for that perfect fairytale backdrop"],),
    eventDescriptionCreate(collection, 10,   ["Celebrate 10, 25, 50 years with the two boys who started it all for Tiny Trotters Pony Parties:  Prince for memories, Rooster for the little ones who are making new ones", "This event produces pure nostalgia, sweet and great for all ages", 
      "Our pony Prince is the main attraction as the Anniversary Ambassador", 
      "Greeting guests and posing for cross-generation family photos to bring you that 'remember when' sweetness, Prince is styled to match your colors/theme (gold for 50th, florals for vow renewal)",
      "Guests can brush Prince, feed him, and take photos with him:  he's calm enough for grandparents and tiny enough for grandkids",
      "Being Prince's partner who provides magical moments for the kids and grandkids to occupy them while the adults enjoy the party themselves, our pony Rooster is the event Storyteller leading them around and posing for photos"],),
    eventDescriptionCreate(collection, 11,   ["Ideal when you want a little extra", "Play while you pay on race day", "Enjoy tea and treats", "Capture those big wins with tiny horses"],),
  ]);
}


async function eventDescriptionCreate( collection, id, content ) {
  const updatedEventDescription = await collection.findOneAndUpdate(
      {id},
      { $set: 
          {
              id,
              content,
          }
        },
      { upsert: true, returnDocument: 'after' }
  );
  eventDescriptions[id] = updatedEventDescription;
}


async function createEventTypes(collection) {
  console.log(`Adding event types`);
  await Promise.all([
    eventTypeCreate(collection, 0, "Wedding", eventDescriptions[9], packages[1]._id, null, 'wedding.png'),
    eventTypeCreate(collection, 1, "Anniversary", eventDescriptions[10], packages[1]._id, null, 'anniversary.jpg'),
    eventTypeCreate(collection, 2, "Birthday", false, packages[0]._id, null, 'birthday.jpg'),
    eventTypeCreate(collection, 3, `Quincea${nWithTilde}era`, eventDescriptions[8], packages[1]._id, null, 'quince.jpg'),
    eventTypeCreate(collection, 4, "Garden Party", false, packages[2]._id, null, 'garden_party.jpg'),
    eventTypeCreate(collection, 5, "Christmas", eventDescriptions[7], packages[0]._id, null, 'xmas.jpg'),
    eventTypeCreate(collection, 6, "Easter", eventDescriptions[7], packages[0]._id, null, 'easter.jpg'),
    eventTypeCreate(collection, 7, "July 4th", eventDescriptions[7], packages[0]._id, null, 'july_4th.jpg'),
    eventTypeCreate(collection, 8, "St. Patricks", eventDescriptions[7], packages[0]._id, null, 'st_pats.jpg'),
    eventTypeCreate(collection, 9, "Halloween", eventDescriptions[4], packages[0]._id, null, 'halloween.jpg'),
    eventTypeCreate(collection, 10, "Graduation", false, packages[1]._id, null, 'graduation.png'),
    eventTypeCreate(collection, 11, "Other", false, null, null, 'other_event.png'),
    eventTypeCreate(collection, 12, "Photo Shoot", false, packages[3]._id, null, 'photo_shoot.jpg'),
    eventTypeCreate(collection, 13, "Engagement", eventDescriptions[9], packages[1]._id, null, 'engagement.png'),
    eventTypeCreate(collection, 14, "Vow Renewal", eventDescriptions[10], packages[1]._id, null, 'vow_renewal.jpg'),
    eventTypeCreate(collection, 15, "Princess & Unicorn Dream Party", eventDescriptions[0], packages[2]._id, null, 'princess_unicorn.jpg'),
    eventTypeCreate(collection, 16, "Cowboy/Cowgirl Roundup", eventDescriptions[1], packages[2]._id, null, 'roundup.jpg'),
    eventTypeCreate(collection, 17, "Fairy Garden Tea Party", eventDescriptions[2], packages[2]._id, null, 'fairy_garden_tea_party.png'),
    eventTypeCreate(collection, 18, "Barnyard Buddies/Petting Farm Party", eventDescriptions[3], packages[2]._id, null, 'barnyard_buddies.jpg'),
    eventTypeCreate(collection, 19, "Fall Festival", eventDescriptions[4], packages[2]._id, null, 'fall_festival.png'),
    eventTypeCreate(collection, 20, "Toddler/First Birthday/Petting Party", eventDescriptions[6], packages[2]._id, null, 'petting_party.jpg'),
    eventTypeCreate(collection, 21, "Classic Birthday Party", eventDescriptions[5], packages[2]._id, null, 'classic_birthday.png'),
    eventTypeCreate(collection, 22, "Garden and Derby", eventDescriptions[11], packages[2]._id, null, 'garden_and_derby.png'),
  ]);
}

async function eventTypeCreate( collection, id, name, description, eventsPackage, price, image ) {
    const updatedEventType = await collection.findOneAndUpdate(
        {id},
        { $set: 
            {
                id,
                name,
                description,
                eventsPackage,
                price,
                image,
            }
         },
        { upsert: true, returnDocument: 'after' }
    );
}




/*
async function createPonyRoles(collection) {
  console.log(`Adding pony roles`);
  await Promise.all([
    ponyRoleCreate(collection, 0, "Birthday Star", "Our most confident lead pony who carries the birthday kid for their big moment. Slow, steady, and totally unfazed by singing and cameras."),
    ponyRoleCreate(collection, , ,);
    ponyRoleCreate(collection, , ,);
    ponyRoleCreate(collection, , ,);
    ponyRoleCreate(collection, , ,);
    ponyRoleCreate(collection, , ,);
    ponyRoleCreate(collection, , ,);
    ponyRoleCreate(collection, , ,);
    ponyRoleCreate(collection, , ,);
    ponyRoleCreate(collection, , ,);
  ]);
}
*/
async function ponyRoleCreate( collection, id, name, description) {
    const ponyRoleRecord = await collection.findOneAndUpdate(
        { id: id},
        { $set: 
            {
                name,
                description
            }
         },
        { upsert: true, returnDocument: 'after' }
    );
}

async function insertScheduledEvent(collection) {
  try {
    // Construct data respecting the nested structures and hyphenated keys
    const eventData = {
      eventDetails: { 'Event-Type': 'Wedding' },
      ponies: [
        {
          name: "Rooster",
          role: "Grand Marshal",
          accessories: ["Golden Tiara", "Silk Cape"]
        },
        {
          name: "Buttercup",
          role: "Banner Bearer",
          accessories: ["Golden Tiara", "Silk Cape"]
        }
      ]
      // Optional: Replace with a real user ID string if available
      //customer: new mongoose.Types.ObjectId(), 
      // Optional: Store binary data like a PDF or text signature
      //waiverForm: Buffer.from("Sample waiver signature confirmation") 
    };

    // Insert into database
    const savedEvent = await collection.insertOne(eventData);
    
    console.log("Successfully inserted document:");
    console.log(JSON.stringify(savedEvent, null, 2));
    return savedEvent;
  } catch (error) {
    console.error("Insertion failed:", error.message);
  }
}

/*
async function createScheduledEvents(collection) {
  console.log(`Adding scheduled events`);
  const today11am = new Date();
  today11am.setHours(11,0,0,0)
  const today12am = new Date();
  today12am.setHours(12,0,0,0)
  const today1pm = new Date();
  today1pm.setHours(13,0,0,0)
  const today3pm = new Date();
  today3pm.setHours(15,0,0,0)
  const today4pm = new Date();
  today4pm.setHours(16,0,0,0)
  const today5pm = new Date();
  today5pm.setHours(17,0,0,0)
  await Promise.all([
    scheduledEventCreate(collection, 1, {}),
    //scheduledEventCreate(collection, 1, today1pm, today3pm, 'America/Chicago', 'Birthday', 'my street address', 'my zip'),
    //scheduledEventCreate(collection, 2, today4pm, today5pm, 'America/Chicago', 'Baby Shower', 'my street address', 'my zip'),
  ]);
}

async function scheduledEventCreate( collection, _id, details) {
    const updatedScheduledEvent = await collection.findOneAndUpdate(
        { _id: _id},
        { $set: 
            {
                details,
            }
         },
        { upsert: true, returnDocument: 'after' }
    );
}
*/
/*
async function createUsers(collection) {
  console.log(`Adding users`);
 await Promise.all([
    userCreate(collection, 0, ),
  ]);
}

async function userCreate( collection, _id, start, end, timeZone, type, streetAddress, city, state, zipcode ) {
    const updatedUser = await collection.findOneAndUpdate(
        {_id: _id},
        { $set: 
            {
                start, end, timeZone, type, streetAddress, city, state, zipcode,
            }
         },
        { upsert: true, returnDocument: 'after' }
    );
}



async function createPonies(collection) {
  console.log(`Adding ponies`);
  await Promise.all([
    ponyCreate(collection, 0, "Rooster", ['Rooster.png','rooster_in_stable.jpg']),
    ponyCreate(collection, 1, "Prince", ['Prince.png','prince_in_stable.jpg']),
  ]);
}

async function ponyCreate( collection, id, name, image ) {
    const updatedPony = await collection.findOneAndUpdate(
        {id},
        { $set: 
            {
                id,
                name,
                image,
            }
         },
        { upsert: true, returnDocument: 'after' }
    );
}

async function createAccessories(collection) {
  console.log(`Adding accessories`);
  await Promise.all([
    accessoryCreate(collection, 0, "Sparkles", null),
    accessoryCreate(collection, 1, "Unicorn Horn", null),
    accessoryCreate(collection, 2, "Garland", null),
    accessoryCreate(collection, 3, "Flower Crown", null),
    accessoryCreate(collection, 4, "Flower Clips", null),
    accessoryCreate(collection, 5, "Hair Tinsel", null),
    accessoryCreate(collection, 6, "Butterfly Clips", null),
    accessoryCreate(collection, 7, "Pearls", null),
    accessoryCreate(collection, 8, "Gems/Crystals & Color", null),
    accessoryCreate(collection, 9, "Other", null),
  ]);
}

async function accessoryCreate( collection, id, name, image ) {
    const updatedAccessory = await collection.findOneAndUpdate(
        {id},
        { $set: 
            {
                id,
                name,
                image,
            }
         },
        { upsert: true, returnDocument: 'after' }
    );
}

async function createStates(collection) {
  console.log(`Adding states`);
  await Promise.all([
    stateCreate(collection, 0, "CA", null),
  ]);
}

async function stateCreate( collection, id, name, image ) {

    const updatedState = await collection.findOneAndUpdate(
        {id},
        { $set: 
            {
                id,
                name,
                image,
            }
         },
        { upsert: true, returnDocument: 'after' }
    );
    states[id] = updatedState; //producing duplicates because on CA is in db at this writing
} 

async function createCities(collection) {
  console.log(`Adding cities`);
  await Promise.all([
    cityCreate(collection, 0, "Hanford", states[0]), //states[0] only used here because only CA is in db at this writing
    cityCreate(collection, 1, "Woodlake", states[0]),
    cityCreate(collection, 2, "Selma", states[0]),
    cityCreate(collection, 3, "Lindsay", states[0]),
    cityCreate(collection, 4, "Tulare", states[0]),
    cityCreate(collection, 5, "Visalia", states[0]),
    cityCreate(collection, 6, "Fresno", states[0]),
    cityCreate(collection, 7, "Clovis", states[0]),
    cityCreate(collection, 8, "Lemoore", states[0]),
  ]);
}

async function cityCreate( collection, id, name, stateId ) {
    const updatedCity = await collection.findOneAndUpdate(
        {id},
        { $set: 
            {
                id,
                name,
                stateId,
            }
         },
        { upsert: true, returnDocument: 'after' }
    );
    cities[id] = updatedCity;
}

async function createCityAddresses(collection) {
  console.log(`Adding city addresses`);
  await Promise.all([
    cityAddressCreate(collection, 0, "93230", cities[0], states[0]), //only state is CA at this writing
    cityAddressCreate(collection, 1, "93232", cities[0], states[0]),
    cityAddressCreate(collection, 2, "93286", cities[1], states[0]),
    cityAddressCreate(collection, 3, "93662", cities[2], states[0]),
    cityAddressCreate(collection, 4, "93247", cities[3], states[0]),
    cityAddressCreate(collection, 5, "93274", cities[4], states[0]),
    cityAddressCreate(collection, 6, "93275", cities[4], states[0]),
    cityAddressCreate(collection, 7, "93277", cities[5], states[0]),
    cityAddressCreate(collection, 8, "93278", cities[5], states[0]),
    cityAddressCreate(collection, 9, "93279", cities[5], states[0]),
    cityAddressCreate(collection, 10, "93290", cities[5], states[0]),
    cityAddressCreate(collection, 11, "93291", cities[5], states[0]),
    cityAddressCreate(collection, 12, "93292", cities[5], states[0]),
    cityAddressCreate(collection, 13, "93611", cities[7], states[0]),
    cityAddressCreate(collection, 14, "93612", cities[7], states[0]),
    cityAddressCreate(collection, 15, "93613", cities[7], states[0]),
    cityAddressCreate(collection, 16, "93619", cities[7], states[0]),
    cityAddressCreate(collection, 17, "93245", cities[8], states[0]),
    cityAddressCreate(collection, 18, "93246", cities[8], states[0]),
    cityAddressCreate(collection, 19, "93701", cities[6], states[0]),
    cityAddressCreate(collection, 20, "93702", cities[6], states[0]),
    cityAddressCreate(collection, 21, "93703", cities[6], states[0]),
    cityAddressCreate(collection, 22, "93704", cities[6], states[0]),
    cityAddressCreate(collection, 23, "93705", cities[6], states[0]),
    cityAddressCreate(collection, 24, "93706", cities[6], states[0]),
    cityAddressCreate(collection, 25, "93707", cities[6], states[0]),
    cityAddressCreate(collection, 26, "93708", cities[6], states[0]),
    cityAddressCreate(collection, 27, "93709", cities[6], states[0]),
    cityAddressCreate(collection, 28, "93710", cities[6], states[0]),
    cityAddressCreate(collection, 29, "93711", cities[6], states[0]),
    cityAddressCreate(collection, 30, "93712", cities[6], states[0]),
    cityAddressCreate(collection, 31, "93720", cities[6], states[0]),
    cityAddressCreate(collection, 32, "93721", cities[6], states[0]),
    cityAddressCreate(collection, 33, "93722", cities[6], states[0]),
    cityAddressCreate(collection, 34, "93723", cities[6], states[0]),
    cityAddressCreate(collection, 35, "93724", cities[6], states[0]),
    cityAddressCreate(collection, 36, "93725", cities[6], states[0]),
    cityAddressCreate(collection, 37, "93726", cities[6], states[0]),
    cityAddressCreate(collection, 38, "93727", cities[6], states[0]),
    cityAddressCreate(collection, 39, "93728", cities[6], states[0]),
    cityAddressCreate(collection, 40, "93730", cities[6], states[0]),
    cityAddressCreate(collection, 41, "93737", cities[6], states[0])
  ]);
}

async function cityAddressCreate( collection, id, zipcode, cityId, stateId ) {
    const updatedCityAddress = await collection.findOneAndUpdate(
        {id},
        { $set: 
            {
                id,
                zipcode,
                cityId,
                stateId
            }
         },
        { upsert: true, returnDocument: 'after' }
    );
}

async function createPictures(collection) {
  console.log(`Adding pictures`);
  await Promise.all([
    pictureCreate(collection, 0,  "439407925_448573734204982_3115424238644106809_n.jpg"),
    pictureCreate(collection, 1,  "479985470_640282978367389_339806539255933511_n.jpg"),
    pictureCreate(collection, 2,  "480096960_640282935034060_8712245199628960267_n.jpg"),
    pictureCreate(collection, 3,  "480143225_640282991700721_5457467526343740744_n.jpg"),
    pictureCreate(collection, 4,  "480176804_640283221700698_4075559026557796023_n.jpg"),
    pictureCreate(collection, 5,  "480186333_640282838367403_8338674347385113768_n.jpg"),
    pictureCreate(collection, 6,  "480203321_640282881700732_7359795667768359503_n.jpg"),
    pictureCreate(collection, 7,  "480216794_640283195034034_1670901924572802952_n.jpg"),
    pictureCreate(collection, 8,  "480224268_640282845034069_8296545968636651848_n.jpg"),
    pictureCreate(collection, 9,  "480227897_640283211700699_1688479097845466772_n.jpg"),
    pictureCreate(collection, 10, "480235645_640283275034026_5842160482480638635_n.jpg"),
    pictureCreate(collection, 11, "480245082_640283228367364_5807529775488344017_n.jpg"),
    pictureCreate(collection, 12, "480246450_640282998367387_1339037549850701847_n.jpg"),
    pictureCreate(collection, 13, "480257481_640283201700700_9222061096293718710_n.jpg"),
    pictureCreate(collection, 14, "480265003_640282961700724_7763331580501445692_n.jpg"),
    pictureCreate(collection, 15, "480267307_640282965034057_1192654947709564250_n.jpg"),
    pictureCreate(collection, 16, "480268149_640282908367396_1377743264312676737_n.jpg"),
    pictureCreate(collection, 17, "480294136_640282958367391_450127297654827567_n.jpg"),
    pictureCreate(collection, 18, "480300621_640283245034029_3446962416516117818_n.jpg"),
    pictureCreate(collection, 19, "480303808_640282925034061_7261607365390556251_n.jpg"),
    pictureCreate(collection, 20, "480308395_640283198367367_732948350489255281_n.jpg"),
    pictureCreate(collection, 21, "480332245_640282911700729_6273435432003905124_n.jpg"),
    pictureCreate(collection, 22, "480436370_640282948367392_983983383008453716_n.jpg"),
    pictureCreate(collection, 23, "480551934_640282895034064_4961069943548715204_n.jpg"),
    pictureCreate(collection, 24, "480558030_640283268367360_395762167447618808_n.jpg"),
    pictureCreate(collection, 25, "prince_in_stable.jpg"),
    pictureCreate(collection, 26, "rooster_in_stable.jpg"),
    pictureCreate(collection, 27, "742020374_1031753579220325_3780952901091891710_n.jpg"),
    pictureCreate(collection, 28, "746909373_1037222842006732_4355158734739058564_n.jpg"),
    pictureCreate(collection, 29, "747653178_1034136365648713_7598095087113839530_n.jpg"),
    pictureCreate(collection, 30, "753241677_1044110914651258_2223625895112956405_n.jpg"),
    pictureCreate(collection, 31, "754462910_1044110881317928_7751548235702211092_n.jpg"),
    pictureCreate(collection, 32, "756525525_1044110937984589_2952812491079601121_n.jpg")
  ]);
}

async function pictureCreate( collection, id, image ) {
    const updatedPicture = await collection.findOneAndUpdate(
        {id},
        { $set: 
            {
                id,
                image,
            }
         },
        { upsert: true, returnDocument: 'after' }
    );
}
*/