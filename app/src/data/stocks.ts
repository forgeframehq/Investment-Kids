// The stocks players choose from: Indian companies they are likely to know from home, the shops and the road,
// plus three funds. Symbols are the NSE ones. Descriptions are written for this app.
// A real season needs price history for every stock here, so a company that listed recently can only appear in
// seasons that replay a period after it listed (see docs/data.md).
import type { Sector, Stock } from '@/lib/types';

export const SECTORS: Sector[] = ['Tech', 'Food & Home', 'Shops & Style', 'Cars & Travel', 'Money', 'Health', 'Energy & Building', 'Funds'];

const s = (symbol: string, name: string, sector: Sector, about: string): Stock => ({ symbol, name, sector, about });

export const STOCKS: Stock[] = [
  s('TCS', 'TCS', 'Tech', 'Tata Consultancy Services. Builds and runs software for banks, airlines and shops around the world.'),
  s('INFY', 'Infosys', 'Tech', 'Writes software and runs computer systems for big companies in many countries.'),
  s('WIPRO', 'Wipro', 'Tech', 'An IT services company from Bengaluru that builds software for businesses worldwide.'),
  s('HCLTECH', 'HCLTech', 'Tech', 'Builds software and looks after computer networks for large companies.'),
  s('BHARTIARTL', 'Airtel', 'Tech', 'Bharti Airtel. Sells mobile plans, home broadband and DTH television.'),
  s('ETERNAL', 'Zomato (Eternal)', 'Tech', 'Runs the Zomato food delivery app and Blinkit, which delivers groceries in minutes.'),
  s('SWIGGY', 'Swiggy', 'Tech', 'Delivers restaurant food, and groceries through Instamart.'),
  s('NAUKRI', 'Naukri (Info Edge)', 'Tech', 'Runs the job site Naukri.com and the property site 99acres.'),

  s('NESTLEIND', 'Nestlé India', 'Food & Home', 'Makes Maggi noodles, KitKat, Munch and Nescafé.'),
  s('BRITANNIA', 'Britannia', 'Food & Home', 'Makes biscuits such as Good Day, Marie Gold and Bourbon, plus bread and cakes.'),
  s('TATACONSUM', 'Tata Consumer', 'Food & Home', 'Sells Tata Tea and Tata Salt, and runs Starbucks cafés in India with Starbucks.'),
  s('JUBLFOOD', "Domino's India (Jubilant)", 'Food & Home', "Jubilant FoodWorks runs Domino's Pizza restaurants across India."),
  s('DEVYANI', 'KFC India (Devyani)', 'Food & Home', 'Devyani International runs many of the KFC and Pizza Hut restaurants in India.'),
  s('VBL', 'Varun Beverages', 'Food & Home', 'Bottles and sells Pepsi, Mountain Dew, 7UP and Tropicana for PepsiCo in India.'),
  s('HINDUNILVR', 'Hindustan Unilever', 'Food & Home', 'Makes everyday products such as Surf Excel, Dove, Lifebuoy and Horlicks.'),
  s('DABUR', 'Dabur', 'Food & Home', 'Makes Dabur Honey, Real fruit juice, Chyawanprash and Dabur Red toothpaste.'),

  s('TITAN', 'Titan', 'Shops & Style', 'Makes Titan and Fastrack watches and runs Tanishq jewellery shops.'),
  s('DMART', 'DMart', 'Shops & Style', 'Avenue Supermarts runs DMart supermarkets, known for low prices.'),
  s('TRENT', 'Zudio & Westside (Trent)', 'Shops & Style', 'A Tata company that runs the Zudio and Westside clothing shops.'),
  s('NYKAA', 'Nykaa', 'Shops & Style', 'Sells make-up, skincare and fashion online and in its own shops.'),
  s('ASIANPAINT', 'Asian Paints', 'Shops & Style', "India's biggest maker of paint for homes and buildings."),
  s('BATAINDIA', 'Bata India', 'Shops & Style', 'Makes and sells shoes, including school shoes, in shops across India.'),
  s('PAGEIND', 'Jockey India (Page)', 'Shops & Style', 'Page Industries makes and sells Jockey clothing in India.'),
  s('PIDILITIND', 'Fevicol (Pidilite)', 'Shops & Style', 'Pidilite makes Fevicol, Fevikwik and M-Seal.'),

  s('MARUTI', 'Maruti Suzuki', 'Cars & Travel', "India's biggest car maker. Makes the Swift, Baleno and WagonR."),
  s('HEROMOTOCO', 'Hero MotoCorp', 'Cars & Travel', 'Makes motorcycles and scooters such as the Splendor.'),
  s('BAJAJ-AUTO', 'Bajaj Auto', 'Cars & Travel', 'Makes Pulsar motorcycles, Chetak electric scooters and auto-rickshaws.'),
  s('EICHERMOT', 'Royal Enfield (Eicher)', 'Cars & Travel', 'Eicher Motors makes Royal Enfield motorcycles such as the Bullet and Classic.'),
  s('TVSMOTOR', 'TVS Motor', 'Cars & Travel', 'Makes scooters and motorcycles such as the Jupiter and Apache.'),
  s('MRF', 'MRF', 'Cars & Travel', 'Makes tyres for cars, bikes and trucks, and cricket bats. Known for a very high share price.'),
  s('INDIGO', 'IndiGo', 'Cars & Travel', "InterGlobe Aviation runs IndiGo, India's biggest airline."),
  s('IRCTC', 'IRCTC', 'Cars & Travel', 'Sells train tickets online for Indian Railways and runs catering on trains.'),

  s('HDFCBANK', 'HDFC Bank', 'Money', "India's biggest private bank. Holds savings and gives loans."),
  s('ICICIBANK', 'ICICI Bank', 'Money', 'A large private bank with branches across India.'),
  s('SBIN', 'State Bank of India', 'Money', "India's biggest bank, mostly owned by the government."),
  s('KOTAKBANK', 'Kotak Mahindra Bank', 'Money', 'A private bank that also runs investment services.'),
  s('BAJFINANCE', 'Bajaj Finance', 'Money', 'Lends money for phones, bikes, appliances and homes, repaid in monthly instalments (EMIs).'),
  s('PAYTM', 'Paytm', 'Money', 'One97 Communications runs the Paytm app for paying by phone.'),
  s('LICI', 'LIC', 'Money', "Life Insurance Corporation of India, the country's biggest life insurer."),

  s('SUNPHARMA', 'Sun Pharma', 'Health', "India's biggest medicine maker. Sells medicines in many countries."),
  s('DRREDDY', "Dr. Reddy's", 'Health', 'Makes low-cost medicines sold in India and abroad.'),
  s('CIPLA', 'Cipla', 'Health', 'Makes medicines, and is well known for inhalers for asthma.'),
  s('APOLLOHOSP', 'Apollo Hospitals', 'Health', 'Runs hospitals, clinics and Apollo Pharmacy shops.'),

  s('RELIANCE', 'Reliance', 'Energy & Building', 'Reliance Industries refines oil, and owns Jio and the Reliance Retail shops.'),
  s('TATAPOWER', 'Tata Power', 'Energy & Building', 'Makes and supplies electricity, including from solar farms.'),
  s('NTPC', 'NTPC', 'Energy & Building', "India's biggest maker of electricity, mostly owned by the government."),
  s('LT', 'Larsen & Toubro', 'Energy & Building', 'Builds metros, bridges, airports and factories.'),
  s('ULTRACEMCO', 'UltraTech Cement', 'Energy & Building', "India's biggest maker of cement."),
  s('TATASTEEL', 'Tata Steel', 'Energy & Building', 'Makes steel for cars, buildings and railways.'),
  s('ONGC', 'ONGC', 'Energy & Building', 'Finds and pumps oil and gas. Mostly owned by the government.'),

  s('NIFTYBEES', 'Nifty 50 fund', 'Funds', 'One unit owns a tiny piece of the 50 biggest companies on the NSE at once.'),
  s('JUNIORBEES', 'Nifty Next 50 fund', 'Funds', 'One unit owns a tiny piece of the 50 companies ranked just below the Nifty 50.'),
  s('GOLDBEES', 'Gold fund', 'Funds', 'A fund whose price follows the price of gold.'),
];
