// Business details used everywhere on the site. Edit here, not in the pages.
export const site = {
  name: 'E-Ride Lab',
  legalName: 'E-RideLab TN',
  whatsapp: '21648135722', // international format, no + or spaces (for wa.me links)
  phoneDisplay: '+216 48 135 722',
  email: 'eridelab0@gmail.com',
  city: 'Tunis',
  address: null as string | null, // to be confirmed
  hours: null as string | null, // to be confirmed
  instagram: 'https://www.instagram.com/e2ridelab/',
  // Basket delivery price in TND, and the order amount from which delivery is free.
  deliveryFee: 5,
  freeDeliveryFrom: 100,
  // Google Sheet published as CSV (File > Share > Publish to web > CSV). Empty = use src/data/products.csv.
  productsCsvUrl:
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vSxSxPD2SSoqcxuTY-q1p3gPSZ1NjZeNTsR3Rg4glfYT4yWo9ov6ejjItX_uiwwW45hUsWUdemX7zHN/pub?gid=0&single=true&output=csv' as string,
  // Google Apps Script web app that receives the quote forms (see google-apps-script/README.md).
  // Empty = forms open WhatsApp with the filled-in summary instead.
  formsUrl: 'https://script.google.com/macros/s/AKfycbyyFwoWSLpr5-3ZWhl7QZn8jyRVlsLr0-TwW2Lknv6ADweZUngt3yNdupxOrRR5TN4/exec' as string,
  facebook: 'https://www.facebook.com/profile.php?id=61597855550905',
};
