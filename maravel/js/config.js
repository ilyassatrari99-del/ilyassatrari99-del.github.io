/* Edit this file to make the site yours. */
const SITE = {
  name: 'Maravel',
  currency: 'USD',
  whatsapp: '',            // international format without +, e.g. 212600000000. Empty = demo mode.
  night: 1450,             // price of one night
  cleaning: 320,           // paid once per stay
  minNights: 3,
  taken: [[4, 8], [17, 21]], // demo: days of every month that are already booked, first and last night
  hours: {
    morning: { label: '7:30', line: 'Coffee on the deck, still in your robe. The first swim is cold, the second one isn’t.' },
    sunset:  { label: '20:10', line: 'The rock turns pink and the pool turns copper. Somebody lights the grill.' },
    night:   { label: '23:00', line: 'The lamps are on, the glass doors are open and the only traffic is a lighthouse.' }
  },
  rooms: {
    living:  { name: 'Living room', frame: 46, line: 'Five metres of open glass. The sofa seats everyone, the bookshelf was filled by past guests.' },
    pool:    { name: 'Pool', frame: 72, line: 'Seven metres long, heated from April to November, and right on the edge of the terrace.' },
    deck:    { name: 'Sun deck', frame: 32, line: 'Warm cedar under your feet, two sunbeds, one parasol, and no one to say hello to.' },
    bedroom: { name: 'Bedroom', frame: 18, line: 'Upstairs behind the wooden slats. They let in the breeze and keep the morning out.' },
    roof:    { name: 'Roof terrace', frame: 26, line: 'A long table under the pergola. Dinner for six, or breakfast for the first one awake.' }
  }
};
