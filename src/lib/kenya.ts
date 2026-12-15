// Kenya's 47 counties with sub-counties and approximate county-centre coordinates.
// Coordinates are county reference points used for map display and "near me"
// distance sorting only; they are not precise boundaries.

export type County = {
  code: number;
  name: string;
  lat: number;
  lng: number;
  subCounties: string[];
};

export const COUNTIES: County[] = [
  { code: 1, name: "Mombasa", lat: -4.04, lng: 39.67, subCounties: ["Changamwe", "Jomvu", "Kisauni", "Likoni", "Mvita", "Nyali"] },
  { code: 2, name: "Kwale", lat: -4.18, lng: 39.45, subCounties: ["Kinango", "Lungalunga", "Matuga", "Msambweni"] },
  { code: 3, name: "Kilifi", lat: -3.63, lng: 39.85, subCounties: ["Ganze", "Kaloleni", "Kilifi North", "Kilifi South", "Magarini", "Malindi", "Rabai"] },
  { code: 4, name: "Tana River", lat: -1.5, lng: 40.03, subCounties: ["Bura", "Galole", "Garsen"] },
  { code: 5, name: "Lamu", lat: -2.27, lng: 40.9, subCounties: ["Lamu East", "Lamu West"] },
  { code: 6, name: "Taita Taveta", lat: -3.4, lng: 38.36, subCounties: ["Mwatate", "Taveta", "Voi", "Wundanyi"] },
  { code: 7, name: "Garissa", lat: -0.45, lng: 39.65, subCounties: ["Balambala", "Dadaab", "Fafi", "Garissa Township", "Hulugho", "Ijara", "Lagdera"] },
  { code: 8, name: "Wajir", lat: 1.75, lng: 40.06, subCounties: ["Eldas", "Tarbaj", "Wajir East", "Wajir North", "Wajir South", "Wajir West"] },
  { code: 9, name: "Mandera", lat: 3.94, lng: 41.86, subCounties: ["Banissa", "Lafey", "Mandera East", "Mandera North", "Mandera South", "Mandera West"] },
  { code: 10, name: "Marsabit", lat: 2.33, lng: 37.99, subCounties: ["Laisamis", "Moyale", "North Horr", "Saku"] },
  { code: 11, name: "Isiolo", lat: 0.35, lng: 37.58, subCounties: ["Isiolo North", "Isiolo South"] },
  { code: 12, name: "Meru", lat: 0.05, lng: 37.65, subCounties: ["Buuri", "Igembe Central", "Igembe North", "Igembe South", "Imenti Central", "Imenti North", "Imenti South", "Tigania East", "Tigania West"] },
  { code: 13, name: "Tharaka Nithi", lat: -0.3, lng: 37.88, subCounties: ["Chuka/Igambang'ombe", "Maara", "Tharaka"] },
  { code: 14, name: "Embu", lat: -0.53, lng: 37.45, subCounties: ["Manyatta", "Mbeere North", "Mbeere South", "Runyenjes"] },
  { code: 15, name: "Kitui", lat: -1.37, lng: 38.01, subCounties: ["Kitui Central", "Kitui East", "Kitui Rural", "Kitui South", "Kitui West", "Mwingi Central", "Mwingi North", "Mwingi West"] },
  { code: 16, name: "Machakos", lat: -1.52, lng: 37.26, subCounties: ["Kathiani", "Machakos Town", "Masinga", "Matungulu", "Mavoko", "Mwala", "Kangundo", "Yatta"] },
  { code: 17, name: "Makueni", lat: -1.8, lng: 37.62, subCounties: ["Kaiti", "Kibwezi East", "Kibwezi West", "Kilome", "Makueni", "Mbooni"] },
  { code: 18, name: "Nyandarua", lat: -0.18, lng: 36.52, subCounties: ["Kinangop", "Kipipiri", "Ndaragwa", "Ol Jorok", "Ol Kalou"] },
  { code: 19, name: "Nyeri", lat: -0.42, lng: 36.95, subCounties: ["Kieni East", "Kieni West", "Mathira East", "Mathira West", "Mukurweini", "Nyeri Town", "Othaya", "Tetu"] },
  { code: 20, name: "Kirinyaga", lat: -0.5, lng: 37.28, subCounties: ["Gichugu", "Kirinyaga Central", "Mwea East", "Mwea West", "Ndia"] },
  { code: 21, name: "Murang'a", lat: -0.72, lng: 37.15, subCounties: ["Gatanga", "Kahuro", "Kandara", "Kangema", "Kigumo", "Kiharu", "Mathioya", "Maragua"] },
  { code: 22, name: "Kiambu", lat: -1.17, lng: 36.83, subCounties: ["Gatundu North", "Gatundu South", "Githunguri", "Juja", "Kabete", "Kiambaa", "Kiambu Town", "Kikuyu", "Lari", "Limuru", "Ruiru", "Thika Town"] },
  { code: 23, name: "Turkana", lat: 3.12, lng: 35.6, subCounties: ["Loima", "Turkana Central", "Turkana East", "Turkana North", "Turkana South", "Turkana West"] },
  { code: 24, name: "West Pokot", lat: 1.24, lng: 35.12, subCounties: ["Kacheliba", "Kapenguria", "Pokot South", "Sigor"] },
  { code: 25, name: "Samburu", lat: 1.1, lng: 36.7, subCounties: ["Samburu East", "Samburu North", "Samburu West"] },
  { code: 26, name: "Trans Nzoia", lat: 1.02, lng: 35.0, subCounties: ["Cherangany", "Endebess", "Kiminini", "Kwanza", "Saboti"] },
  { code: 27, name: "Uasin Gishu", lat: 0.52, lng: 35.27, subCounties: ["Ainabkoi", "Kapseret", "Kesses", "Moiben", "Soy", "Turbo"] },
  { code: 28, name: "Elgeyo Marakwet", lat: 0.8, lng: 35.5, subCounties: ["Keiyo North", "Keiyo South", "Marakwet East", "Marakwet West"] },
  { code: 29, name: "Nandi", lat: 0.2, lng: 35.12, subCounties: ["Aldai", "Chesumei", "Emgwen", "Mosop", "Nandi Hills", "Tinderet"] },
  { code: 30, name: "Baringo", lat: 0.47, lng: 35.97, subCounties: ["Baringo Central", "Baringo North", "Baringo South", "Eldama Ravine", "Mogotio", "Tiaty"] },
  { code: 31, name: "Laikipia", lat: 0.36, lng: 36.78, subCounties: ["Laikipia Central", "Laikipia East", "Laikipia North", "Laikipia West", "Nyahururu"] },
  { code: 32, name: "Nakuru", lat: -0.3, lng: 36.07, subCounties: ["Bahati", "Gilgil", "Kuresoi North", "Kuresoi South", "Molo", "Naivasha", "Nakuru Town East", "Nakuru Town West", "Njoro", "Rongai", "Subukia"] },
  { code: 33, name: "Narok", lat: -1.08, lng: 35.87, subCounties: ["Narok East", "Narok North", "Narok South", "Narok West", "Emurua Dikirr", "Kilgoris"] },
  { code: 34, name: "Kajiado", lat: -1.85, lng: 36.78, subCounties: ["Isinya", "Kajiado Central", "Kajiado North", "Kajiado West", "Loitokitok", "Mashuuru"] },
  { code: 35, name: "Kericho", lat: -0.37, lng: 35.28, subCounties: ["Ainamoi", "Belgut", "Bureti", "Kipkelion East", "Kipkelion West", "Soin/Sigowet"] },
  { code: 36, name: "Bomet", lat: -0.78, lng: 35.34, subCounties: ["Bomet Central", "Bomet East", "Chepalungu", "Konoin", "Sotik"] },
  { code: 37, name: "Kakamega", lat: 0.28, lng: 34.75, subCounties: ["Butere", "Ikolomani", "Khwisero", "Likuyani", "Lugari", "Lurambi", "Malava", "Matungu", "Mumias East", "Mumias West", "Navakholo", "Shinyalu"] },
  { code: 38, name: "Vihiga", lat: 0.07, lng: 34.72, subCounties: ["Emuhaya", "Hamisi", "Luanda", "Sabatia", "Vihiga"] },
  { code: 39, name: "Bungoma", lat: 0.57, lng: 34.56, subCounties: ["Bumula", "Kabuchai", "Kanduyi", "Kimilili", "Mt. Elgon", "Sirisia", "Tongaren", "Webuye East", "Webuye West"] },
  { code: 40, name: "Busia", lat: 0.46, lng: 34.11, subCounties: ["Budalangi", "Butula", "Funyula", "Matayos", "Nambale", "Teso North", "Teso South"] },
  { code: 41, name: "Siaya", lat: 0.06, lng: 34.29, subCounties: ["Alego Usonga", "Bondo", "Gem", "Rarieda", "Ugenya", "Ugunja"] },
  { code: 42, name: "Kisumu", lat: -0.09, lng: 34.77, subCounties: ["Kisumu Central", "Kisumu East", "Kisumu West", "Muhoroni", "Nyakach", "Nyando", "Seme"] },
  { code: 43, name: "Homa Bay", lat: -0.53, lng: 34.46, subCounties: ["Homa Bay Town", "Kabondo Kasipul", "Karachuonyo", "Kasipul", "Mbita", "Ndhiwa", "Rangwe", "Suba"] },
  { code: 44, name: "Migori", lat: -1.06, lng: 34.47, subCounties: ["Awendo", "Kuria East", "Kuria West", "Nyatike", "Rongo", "Suna East", "Suna West", "Uriri"] },
  { code: 45, name: "Kisii", lat: -0.68, lng: 34.77, subCounties: ["Bobasi", "Bomachoge Borabu", "Bomachoge Chache", "Bonchari", "Kitutu Chache North", "Kitutu Chache South", "Nyaribari Chache", "Nyaribari Masaba", "South Mugirango"] },
  { code: 46, name: "Nyamira", lat: -0.57, lng: 34.94, subCounties: ["Borabu", "Manga", "Masaba North", "Nyamira North", "Nyamira South"] },
  { code: 47, name: "Nairobi", lat: -1.29, lng: 36.82, subCounties: ["Dagoretti North", "Dagoretti South", "Embakasi Central", "Embakasi East", "Embakasi North", "Embakasi South", "Embakasi West", "Kamukunji", "Kasarani", "Kibra", "Lang'ata", "Makadara", "Mathare", "Roysambu", "Ruaraka", "Starehe", "Westlands"] },
];

export const COUNTY_NAMES = COUNTIES.map((c) => c.name).sort((a, b) => a.localeCompare(b));

export function findCounty(name?: string | null): County | undefined {
  if (!name) return undefined;
  const n = name.trim().toLowerCase();
  return COUNTIES.find((c) => c.name.toLowerCase() === n);
}

/** Great-circle distance in km. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** Nearest county to a coordinate (used when a buyer shares their location). */
export function nearestCounty(p: { lat: number; lng: number }): County {
  return COUNTIES.reduce((best, c) => (distanceKm(p, c) < distanceKm(p, best) ? c : best), COUNTIES[0]);
}

/**
 * Public coordinates are rounded to ~1 km so an exact homestead is never
 * exposed, even if a seller drops a precise pin.
 */
export function approximate(n: number) {
  return Math.round(n * 100) / 100;
}
