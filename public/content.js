// Everything on the site lives here. Edit, save, refresh.
// The text on the fog has room for about 170 letters. To link something: to("https://...", "words").
const to = (url, words) => `<a href="${url}"${url.startsWith("#") ? "" : ` target="_blank" rel="noopener"`}>${words}</a>`;

const ABOUT = `Hi, I'm Ruby, a software engineer in San Francisco. I work on identity: how people, apps and AI agents prove who they are. Find me on ${to("https://github.com/rubywerman", "GitHub")} and ${to("https://www.linkedin.com/in/rubywerman/", "LinkedIn")}.`;

const WORK = `I'm a senior software engineer at Tableau, where I lead cross-team identity projects: how AI agents, apps and scripts get secure access to the platform. Lately that's MCP auth, agent identity and governance, and API access. ${to("#before", "Before that")}`;

const BEFORE = `I supported launch control for Artemis I at ${to("https://www.nasa.gov/humans-in-space/nasa-certifies-new-launch-control-system-for-artemis-i/", "NASA")}, used machine learning to classify clouds at ${to("https://datascience.uchicago.edu/people/ruby-werman/", "UChicago")}, and wrote open source as an ${to("https://github.blog/2020-06-24-welcome-to-the-inaugural-class-of-mlh-fellows/", "MLH Fellow")}. ${to("#work", "Back to now")}`;

const MAP_TEXT = "My spots around SF";

const PRIVACY = `I use Google Analytics cookies to count visits. ${to("https://www.google.com/policies/privacy/partners/", "How Google uses this data")}. Videos load from TikTok, which may collect data too.`;

const FILTERS_TEXT = (brands) => `I make ${to("https://www.tiktok.com/@rubywermfilters", "TikTok filters")}, with 3.1 billion views so far. Some were for ${brands}.`;
const FILTERS = [
  { name: "PayPal", link: "https://www.tiktok.com/@paypal/video/7576809033022082317" },
  { name: "Amazon", link: "https://www.tiktok.com/@amazoninfluencers/video/7524763298743454989" },
  { name: "Tinder", link: "https://www.tiktok.com/@giannachristineclips/video/7542168335417478414" },
  { name: "Shake Shack", link: "https://www.tiktok.com/@rubywermfilters/photo/7437169421308792094" },
  { name: "Buffalo Wild Wings", link: "https://www.tiktok.com/@buffalowildwings/video/7486554208074812702" },
];

// The videos on the iPhone, in order. The id is the long number in the TikTok address.
const VIDEOS = [
  { name: "PayPal", id: "7576809033022082317", link: "https://www.tiktok.com/@paypal/video/7576809033022082317" },
  { name: "Amazon", id: "7524763298743454989", link: "https://www.tiktok.com/@amazoninfluencers/video/7524763298743454989" },
  { name: "Shake Shack", id: "7437169421308792094", link: "https://www.tiktok.com/@rubywermfilters/photo/7437169421308792094" },
  { name: "Tinder", id: "7542168335417478414", link: "https://www.tiktok.com/@giannachristineclips/video/7542168335417478414" },
  { name: "Buffalo Wild Wings", id: "7486554208074812702", link: "https://www.tiktok.com/@buffalowildwings/video/7486554208074812702" },
  { name: "Meghan Trainor", id: "7379367110406966571", link: "https://www.tiktok.com/embed/7379367110406966571" },
  { name: "Alex Warren", id: "7378590190643744042", link: "https://www.tiktok.com/embed/7378590190643744042" },
  { name: "Joe Mele", id: "7378607033312054574", link: "https://www.tiktok.com/embed/7378607033312054574" },
  { name: "Brooke Monk", id: "7449878087845596446", link: "https://www.tiktok.com/embed/7449878087845596446" },
  { name: "Olivia Ponton", id: "7409415003893239071", link: "https://www.tiktok.com/@iamoliviaponton/video/7409415003893239071" },
  { name: "Camila Loures", id: "7472478052929342726", link: "https://www.tiktok.com/@camilaloures/video/7472478052929342726" },
  { name: "Alissa Violet", id: "7485422928448720159", link: "https://www.tiktok.com/@alissaviolet/video/7485422928448720159" },
  { name: "Holly Madison", id: "7475188714713386270", link: "https://www.tiktok.com/@hollyjeanmadison/video/7475188714713386270" },
  { name: "@tinx", id: "7409329115037469998", link: "https://www.tiktok.com/@tinx/video/7409329115037469998" },
  { name: "@bethanykajtar", id: "7419009367447555361", link: "https://www.tiktok.com/@bethanykajtar/video/7419009367447555361" },
];

// Pins on the city map, by category. An empty category is dimmed in the menu.
// "at" is latitude, longitude: right-click a place in Google Maps and click the numbers to copy them.
// A walk can have a "path" instead, a list of those points, and it's drawn as a dotted trail.
const SPOTS = {
  restaurants: [
    { name: "Hook Fish", at: [37.7623, -122.5065], note: "Outer Sunset" },
    { name: "Rose Pizzeria", at: [37.7831, -122.4591], note: "Inner Richmond" },
    { name: "The Laundromat", at: [37.7756, -122.4987], note: "Outer Richmond" },
    { name: "Cheese Plus", at: [37.7951, -122.4217], note: "Polk and Pacific" },
    { name: "Mensho", at: [37.7866, -122.4144], note: "Geary Street" },
    { name: "Moku Yakitori-Ya", at: [37.7826, -122.4665], note: "Inner Richmond" },
    { name: "Little Original Joe's", at: [37.7367, -122.4704], note: "West Portal" },
    { name: "Dinosaurs Sandwiches", at: [37.7645, -122.4325], note: "Castro" },
    { name: "Rintaro", at: [37.7686, -122.4149], note: "Mission" },
    { name: "Ly's Vietnamese Cuisine", at: [37.8004, -122.4306], note: "Marina" },
    { name: "Don", at: [37.7888, -122.4341], note: "Pacific Heights" },
  ],
  cafes: [
    { name: "The Coffee Movement", at: [37.7947, -122.4103], note: "Nob Hill" },
    { name: "Cafe Réveille", at: [37.7710, -122.4320], note: "Lower Haight" },
    { name: "Bazaar Cafe", at: [37.7840, -122.4810], note: "Outer Richmond" },
    { name: "Stable Cafe", at: [37.7632, -122.4152], note: "Mission" },
    { name: "Neighbor's Corner", at: [37.7555, -122.4388], note: "Douglass and 21st" },
    { name: "Jane on Fillmore", at: [37.7891, -122.434], note: "Pacific Heights" },
  ],
  sweets: [
    { name: "Arizmendi", at: [37.7634, -122.4663], note: "Inner Sunset" },
    { name: "B. Patisserie", at: [37.788, -122.4408], note: "Lower Pac Heights" },
    { name: "Giddy Candy", at: [37.7641, -122.433], note: "Castro" },
    { name: "Easy Breezy", at: [37.7398, -122.467], note: "West Portal" },
    { name: "Chocolate Covered", at: [37.7513, -122.4334], note: "Noe Valley" },
    { name: "Swensen's", at: [37.7991, -122.4191], note: "Hyde and Union" },
  ],
  shopping: [
    { name: "Earthen", at: [37.7708, -122.4301], note: "Lower Haight" },
    { name: "Park Life", at: [37.7831, -122.4615], note: "Inner Richmond" },
    { name: "Green Apple Books", at: [37.783, -122.4646], note: "Inner Richmond" },
    { name: "Heath Ceramics", at: [37.7618, -122.4112], note: "Mission" },
  ],
  walks: [
    { name: "Alta Plaza", at: [37.7912, -122.4378], note: "The view on this site is from the top of these steps." },
    { name: "Lake Street", path: [[37.7857, -122.4874], [37.7859, -122.4819], [37.7861, -122.4764], [37.7864, -122.4702], [37.7867, -122.4648], [37.7869, -122.4593]], note: "28th Avenue to Arguello" },
    { name: "Mountain Lake", at: [37.7883, -122.4708], note: "Presidio" },
    { name: "Presidio Ecology Trail", path: [[37.7966, -122.458], [37.7955, -122.4593], [37.7943, -122.4607], [37.7931, -122.4593], [37.792, -122.4578], [37.7909, -122.458]], note: "Main Post to Inspiration Point" },
    { name: "Sunset Dunes", path: [[37.7639, -122.5105], [37.7584, -122.5097], [37.7528, -122.509], [37.7454, -122.5079], [37.7417, -122.5075], [37.7356, -122.5067]], note: "Lincoln to Sloat, by the ocean" },
    { name: "Macondray Lane", at: [37.7991, -122.4161], note: "Russian Hill" },
    { name: "St. Francis Wood", at: [37.7347, -122.4683], note: "By West Portal" },
  ],
  "want to go": [
    { name: "La Cigale", at: [37.7344, -122.4334], note: "Glen Park" },
    { name: "Hedge Coffee", at: [37.7615, -122.4161], note: "Mission" },
    { name: "Outerlands", at: [37.7604, -122.5049], note: "Outer Sunset" },
    { name: "Dolores Deluxe", at: [37.7551, -122.4256], note: "Dolores Heights" },
    { name: "St. Francis Fountain", at: [37.7528, -122.4083], note: "Mission" },
    { name: "Julius' Castle", at: [37.804, -122.4051], note: "Telegraph Hill" },
    { name: "Palm City Wines", at: [37.7624, -122.5013], note: "Outer Sunset" },
    { name: "Pasta Supply Co", at: [37.7831, -122.4616], note: "Inner Richmond" },
  ],
};

// The projects page, in order. Each one is a link, with an optional few words after it:
//   { name: "Name", link: "https://...", note: "what it is" },
// Something that lives in this folder can open in a window here instead: give it an id and an app.
// Take the two slashes off a line to show it.
const PROJECTS_OPEN = false;       // true puts the projects button back in the footer
const PROJECTS = [
  { name: "TahoeChains.com", link: "https://tahoechains.com" },
];
