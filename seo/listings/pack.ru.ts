// Russian wording of the listing pages (15-nov-2026), written in Russian: seo/listings/pack.ts says what each entry
// is for. Sentences are built so that names of towns never need a case ending ("город: Kavarna"), numbers agree with
// their noun (1 квартира, 2 квартиры, 5 квартир) and addresses stay in Latin letters (/ru/homes/bulgaria).
// Families covered: countries, budgets, regions, areas, settings, kind of home, bedrooms (seo/langs/config.ts),
// in every country whose homes have a Russian title and whose buying rules are translated (since 15-nov-2026: all).
import type { Pack, Facts, Form, Named } from "./pack";
import { areaBySlug, cityBySlug, NEAR_KM } from "./places";
import { titleIn, placeIn, grouped, NB, type PlaceWords } from "./packkit";

const num = (n: number) => grouped(n, NB);
const money = (n: number) => `${num(n)}${NB}€`;
const MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const SHORT = ["янв.", "февр.", "мар.", "апр.", "мая", "июн.", "июл.", "авг.", "сент.", "окт.", "нояб.", "дек."];
/** 1 квартира, 2 квартиры, 5 квартир */
const pl = (n: number, one: string, few: string, many: string) => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many; };

// [name, "в ..."]
export const COUNTRY: Record<string, [string, string]> = {
  Bulgaria: ["Болгария", "в Болгарии"], Cyprus: ["Кипр", "на Кипре"], Greece: ["Греция", "в Греции"], Spain: ["Испания", "в Испании"], Italy: ["Италия", "в Италии"], Portugal: ["Португалия", "в Португалии"],
  Thailand: ["Таиланд", "в Таиланде"], Brazil: ["Бразилия", "в Бразилии"], "Costa Rica": ["Коста-Рика", "в Коста-Рике"], "Cape Verde": ["Кабо-Верде", "в Кабо-Верде"], Panama: ["Панама", "в Панаме"], Turkey: ["Турция", "в Турции"], Finland: ["Финляндия", "в Финляндии"], Romania: ["Румыния", "в Румынии"], // 3-dic-2026 (round 43)
  Tunisia: ["Тунис", "в Тунисе"], Guatemala: ["Гватемала", "в Гватемале"], Austria: ["Австрия", "в Австрии"], Montenegro: ["Черногория", "в Черногории"], Belgium: ["Бельгия", "в Бельгии"], Chile: ["Чили", "в Чили"], Serbia: ["Сербия", "в Сербии"], Argentina: ["Аргентина", "в Аргентине"], Ecuador: ["Эквадор", "в Эквадоре"], Croatia: ["Хорватия", "в Хорватии"], "South Africa": ["ЮАР", "в ЮАР"], Morocco: ["Марокко", "в Марокко"], Senegal: ["Сенегал", "в Сенегале"], Mauritius: ["Маврикий", "на Маврикии"], Egypt: ["Египет", "в Египте"], Indonesia: ["Индонезия", "в Индонезии"],
  Estonia: ["Эстония", "в Эстонии"], Latvia: ["Латвия", "в Латвии"], Nicaragua: ["Никарагуа", "в Никарагуа"], Bolivia: ["Боливия", "в Боливии"], Peru: ["Перу", "в Перу"], Paraguay: ["Парагвай", "в Парагвае"], Georgia: ["Грузия", "в Грузии"], // 3-dic-2026 (world batch)
  France: ["Франция", "во Франции"], Germany: ["Германия", "в Германии"], Poland: ["Польша", "в Польше"], Sweden: ["Швеция", "в Швеции"], Denmark: ["Дания", "в Дании"], Netherlands: ["Нидерланды", "в Нидерландах"],
  Switzerland: ["Швейцария", "в Швейцарии"], "United States": ["США", "в США"], Japan: ["Япония", "в Японии"], Mexico: ["Мексика", "в Мексике"], Canada: ["Канада", "в Канаде"],
  "Dominican Republic": ["Доминиканская Республика", "в Доминиканской Республике"], "United Kingdom": ["Великобритания", "в Великобритании"], Norway: ["Норвегия", "в Норвегии"], Ireland: ["Ирландия", "в Ирландии"], Colombia: ["Колумбия", "в Колумбии"], Uruguay: ["Уругвай", "в Уругвае"], Hungary: ["Венгрия", "в Венгрии"], "Czech Republic": ["Чехия", "в Чехии"], Slovenia: ["Словения", "в Словении"], Scandinavia: ["Скандинавия", "в Скандинавии"],
};
const country = (c: string) => COUNTRY[c]?.[0] || c;
const inC = (c: string) => COUNTRY[c]?.[1] || `в стране ${c}`;
const IN_BY_NAME: Record<string, string> = Object.fromEntries(Object.values(COUNTRY));

export const PLACES: PlaceWords = {
  map: {
    "East London": "Ист-Лондон", "North Port": "Норт-Порт", "Palm Coast": "Палм-Кост", "Lake Placid": "Лейк-Плэсид", "South Dakota": "Южная Дакота",
    Varna: "Варна", Kavarna: "Каварна", Pomorie: "Поморие", Byala: "Бяла", Burgas: "Бургас", "Black Sea": "Чёрное море", "Sunny Beach": "Солнечный берег", Nessebar: "Несебр", "Sveti Vlas": "Святой Влас",
    Crete: "Крит", Halkidiki: "Халкидики", Lesbos: "Лесбос", Messinia: "Мессения", "North Evia": "Северная Эвбея", Evia: "Эвбея", Pelion: "Пелион", Rhodes: "Родос", Samos: "Самос", Skopelos: "Скопелос", Sporades: "Спорады", Corfu: "Корфу", Peloponnese: "Пелопоннес",
    Famagusta: "Фамагуста", Paphos: "Пафос", Protaras: "Протарас", "Coral Bay": "Корал-Бэй",
    // Regions of the other countries (15-nov-2026). Small towns keep the spelling of their country.
    Abruzzo: "Абруццо", Apulia: "Апулия", Calabria: "Калабрия", "Lake Como": "озеро Комо", Como: "Комо", Lazio: "Лацио", Lombardy: "Ломбардия", Marche: "Марке", Piedmont: "Пьемонт", Sardinia: "Сардиния", Sicily: "Сицилия", Liguria: "Лигурия", Tuscany: "Тоскана", Umbria: "Умбрия",
    "Northern Ireland": "Северная Ирландия", "County Down": "графство Даун", "County Fermanagh": "графство Фермана", "County Mayo": "графство Мейо", "County Galway": "графство Голуэй", "County Waterford": "графство Уотерфорд", "West Mani": "Западная Мани", "Lake Balaton": "озеро Балатон", "Karlovy Vary region": "Карловарский край", "Vysočina region": "край Высочина", "Ústí nad Labem region": "Устецкий край", "Lower Austria": "Нижняя Австрия", "County Leitrim": "графство Литрим", "County Durham": "графство Дарем", Northumberland: "Нортумберленд",
    Aude: "Од", Aveyron: "Аверон", Charente: "Шаранта", "Corrèze": "Коррез", Creuse: "Крёз", Dijon: "Дижон", Dordogne: "Дордонь", Grenoble: "Гренобль", "Haute-Garonne": "Верхняя Гаронна", "Haute-Marne": "Верхняя Марна", "Haute-Vienne": "Верхняя Вьенна",
    "Le Havre": "Гавр", "Le Mans": "Ле-Ман", "Loir-et-Cher": "Луар и Шер", Marseille: "Марсель", Mulhouse: "Мюлуз", Nord: "Нор", "Nouvelle-Aquitaine": "Новая Аквитания", Occitanie: "Окситания", Orne: "Орн", Perpignan: "Перпиньян",
    "Puy-de-Dôme": "Пюи-де-Дом", Roubaix: "Рубе", "Saint-Étienne": "Сент-Этьен", Toulouse: "Тулуза", Vienne: "Вьенна", Yonne: "Йонна",
    "A Coruña": "Ла-Корунья", Albacete: "Альбасете", Alicante: "Аликанте", "Almería": "Альмерия", Asturias: "Астурия", Barcelona: "Барселона", Cantabria: "Кантабрия", "Castellón": "Кастельон", "Cádiz": "Кадис", Fuerteventura: "Фуэртевентура",
    Gipuzkoa: "Гипускоа", Girona: "Жирона", "Gran Canaria": "Гран-Канария", Granada: "Гранада", Huelva: "Уэльва", "La Palma": "Ла-Пальма", "Las Palmas": "Лас-Пальмас", Lugo: "Луго", Madrid: "Мадрид", Murcia: "Мурсия", "Málaga": "Малага",
    Salamanca: "Саламанка", Sevilla: "Севилья", Tarragona: "Таррагона", Tenerife: "Тенерифе", Teruel: "Теруэль", Valencia: "Валенсия", Valladolid: "Вальядолид", Cartagena: "Картахена", Torrevieja: "Торревьеха",
    "Central Jutland": "Центральная Ютландия", "East Jutland": "Восточная Ютландия", "North Jutland": "Северная Ютландия", "West Jutland": "Западная Ютландия", "South Jutland": "Южная Ютландия", "Sønderjylland": "Южная Ютландия (Sønderjylland)",
    Falster: "Фальстер", Funen: "Фюн", Lolland: "Лолланн", Mors: "Морс", Thy: "Тю", "West Zealand": "Западная Зеландия",
    Hokkaido: "Хоккайдо", Fukui: "Фукуи", Gifu: "Гифу", Gunma: "Гумма", Hyogo: "Хёго", Kagawa: "Кагава", Kanagawa: "Канагава", Kyoto: "Киото", Nagano: "Нагано", Niigata: "Ниигата", Oita: "Оита", Okayama: "Окаяма", Shiga: "Сига", Shizuoka: "Сидзуока", Tochigi: "Тотиги",
    Wakayama: "Вакаяма", Yamanashi: "Яманаси",
    Beja: "Бежа", "Bragança": "Браганса", "Castelo Branco": "Каштелу-Бранку", Portalegre: "Порталегри", "Santarém": "Сантарен", Tavira: "Тавира", Algarve: "Алгарве", Viseu: "Визеу", "Évora": "Эвора",
    Arkansas: "Арканзас", Florida: "Флорида", Illinois: "Иллинойс", Indiana: "Индиана", Kentucky: "Кентукки", Maine: "Мэн", Maryland: "Мэриленд", "Allegheny Mountains": "Аллеганские горы", Michigan: "Мичиган", Missouri: "Миссури",
    "New York": "штат Нью-Йорк", "North Carolina": "Северная Каролина", Ohio: "Огайо", Oklahoma: "Оклахома", Pennsylvania: "Пенсильвания", "South Carolina": "Южная Каролина", Texas: "Техас", "West Virginia": "Западная Виргиния", "North Dakota": "Северная Дакота",
    Wisconsin: "Висконсин", "Lake Superior region": "район озера Верхнее", Aventura: "Авентура", "French Island": "French Island", "Canadohta Lake": "Canadohta Lake", "Northern Cape": "Северо-Капская провинция", "Central": "департамент Сентраль", "Kalmar County": "лен Кальмар", "Jönköping County": "лен Йёнчёпинг", "Örebro County": "лен Эребру", "Uppsala County": "лен Уппсала", "Lake Hołny": "озеро Холны", "Upper Palatinate": "Верхний Пфальц", "Tlhabane West": "Западный Тлхабане", "Yarmouth County": "графство Ярмут", "Queens County": "графство Куинс", "South Savo": "Южное Саво", "North Savo": "Северное Саво", "West Memphis": "Уэст-Мемфис", "North End": "Норт-Энд", "North Platte": "Норт-Платт", "Johannesburg South": "Южный Йоханнесбург", "Eastern Cape": "Восточно-Капская провинция", "North West": "Северо-Западная провинция", "Jõgeva County": "уезд Йыгевамаа", "Lääne-Viru County": "уезд Ляэне-Вирумаа", "Pärnu County": "уезд Пярнумаа", "Masurian region": "Мазуры", "Sejny County": "Сейненский повят", "North Fort Myers": "Норт-Форт-Майерс", "Departamento Central": "департамент Сентраль", "Lake Charles": "Лейк-Чарльз", "West End": "Вест-Энд", "Penn North": "Пенн-Норт", "West and South Zealand": "Западная и Южная Зеландия", "West Ridge": "West Ridge", "River North": "River North", "West Town": "West Town", "South Loop": "South Loop", "South Edgebrook": "South Edgebrook", "West Loop": "West Loop", "North Park": "North Park", "Opole Lubelskie County": "повят Ополе-Любельске", "Mureș County": "жудец Муреш", "Nowy Sącz County": "Новосончский повят", "Satu Mare County": "жудец Сату-Маре", "South Banat": "Южный Банат", "North East England": "Северо-Восточная Англия", "Western Cape": "Западно-Капская провинция", "Bihor County": "жудец Бихор", "Red Sea": "Красное море", "Western Greece": "Западная Греция", "East Attica": "Восточная Аттика", "Big Wolf Lake": "Big Wolf Lake", "East Palestine": "East Palestine",
    "New Brunswick": "Нью-Брансуик", Newfoundland: "Ньюфаундленд", "Nova Scotia": "Новая Шотландия", Saskatchewan: "Саскачеван", "Prince Edward Island": "Остров Принца Эдуарда",
    Bern: "Берн", "Neuchâtel": "Невшатель", "St. Gallen": "Санкт-Галлен", Valais: "Вале", "Samaná": "Самана", "San Pedro de Macorís": "Сан-Педро-де-Макорис", Jalisco: "Халиско", Puebla: "Пуэбла", Sinaloa: "Синалоа",
    Blekinge: "Блекинге", "Central Sweden": "Центральная Швеция", "Northern Sweden": "Северная Швеция", Dalsland: "Дальсланд", "Gävleborg": "Евлеборг", "Jämtland": "Емтланд", "Jönköping": "Йёнчёпинг", Kronoberg: "Крунуберг", "Malmö": "Мальмё",
    Medelpad: "Медельпад", Norrbotten: "Норрботтен", "Skåne": "Сконе", "Småland": "Смоланд", "Värmland": "Вермланд", "Västerbotten": "Вестерботтен", "Västernorrland": "Вестерноррланд", "Västra Götaland": "Вестра-Гёталанд", Telemark: "Телемарк",
    Amsterdam: "Амстердам", Bremen: "Бремен", Chemnitz: "Хемниц", Gelsenkirchen: "Гельзенкирхен", Krefeld: "Крефельд", Magdeburg: "Магдебург", Wuppertal: "Вупперталь",
    Bytom: "Бытом", Gniezno: "Гнезно", "Greater Poland": "Великопольское воеводство", "Kuyavia-Pomerania": "Куявско-Поморское воеводство", "Lower Silesia": "Нижнесилезское воеводство", Lubusz: "Любушское воеводство",
    Masovia: "Мазовецкое воеводство", Opole: "Опольское воеводство", Podlaskie: "Подляское воеводство", Pomerania: "Поморское воеводство", Silesia: "Силезское воеводство", Subcarpathia: "Подкарпатское воеводство",
    "Warmia-Masuria": "Варминьско-Мазурское воеводство", "Wałbrzych": "Валбжих", "West Pomerania": "Западно-Поморское воеводство", Zabrze: "Забже", "Łódź": "Лодзь", "Świętokrzyskie": "Свентокшиское воеводство",
  },
  near: (n, card) => (card ? `рядом: ${n}` : `окрестности: ${n}`),
  central: (n) => `${n}, центр`,
  area: (n) => `${n} и окрестности`,
};
const place = (n: string, _cc?: string, where?: "card") => placeIn(PLACES, n, where);
// idea 84 of the second list (21 Nov 2026): the description names where the cheapest home is, as the English and Spanish ones do
const cheapIn = (F: { cheapest: { town: string } }) => { const t = F.cheapest?.town ? place(F.cheapest.town, undefined, "card") : ""; return t ? ` (${t})` : ""; };
const AREA: Record<string, [string, string]> = { "black-sea-coast": ["Черноморское побережье", "на черноморском побережье"], peloponnese: ["Пелопоннес", "на Пелопоннесе"],
  "costa-del-sol": ["Коста-дель-Соль", "на побережье Коста-дель-Соль"], "costa-blanca": ["Коста-Бланка", "на побережье Коста-Бланка"], "costa-calida": ["Коста-Калида", "на побережье Коста-Калида"], "costa-de-almeria": ["Коста-де-Альмерия", "на побережье Коста-де-Альмерия"],
  "canary-islands": ["Канарские острова", "на Канарских островах"], "balearic-islands": ["Балеарские острова", "на Балеарских островах"], "green-spain": ["Зелёная Испания", "на севере Испании («Зелёная Испания»)"], algarve: ["Алгарве", "в Алгарве"],
  "southern-italy": ["Южная Италия", "на юге Италии"], "abruzzo-and-marche": ["Абруццо и Марке", "в Абруццо и Марке"], lunigiana: ["Луниджана", "в Луниджане"], "lake-maggiore": ["Лаго-Маджоре", "у озера Лаго-Маджоре"], "lake-garda": ["Озеро Гарда", "у озера Гарда"],
  limousin: ["Лимузен", "в Лимузене"], hokkaido: ["Хоккайдо", "на Хоккайдо"], tohoku: ["Тохоку", "в регионе Тохоку"], kanto: ["Канто", "в регионе Канто"], chubu: ["Тюбу", "в регионе Тюбу"], kansai: ["Кансай", "в регионе Кансай"], chugoku: ["Тюгоку", "в регионе Тюгоку"],
  shikoku: ["Сикоку", "на Сикоку"], kyushu: ["Кюсю", "на Кюсю"], norrland: ["Норрланд", "в Норрланде"], jutland: ["Ютландия", "в Ютландии"], "lolland-falster": ["Лолланн и Фальстер", "на островах Лолланн и Фальстер"],
  "andalusia": ["Андалусия", "в Андалусии"],
  "valencian-community": ["Валенсийское сообщество", "в Валенсийском сообществе"],
  "catalonia": ["Каталония", "в Каталонии"],
  "galicia": ["Галисия", "в Галисии"],
  "castile-and-leon": ["Кастилия и Леон", "в Кастилии и Леоне"],
  "aragon": ["Арагон", "в Арагоне"],
  "castilla-la-mancha": ["Кастилия-Ла-Манча", "в Кастилии-Ла-Манче"],
  "basque-country": ["Страна Басков", "в Стране Басков"],
  "boca-raton": ["Бока-Ратон", "в Бока-Ратоне"],
  "hollywood": ["Голливуд (Флорида)", "в Голливуде (Флорида)"],
  "doral": ["Дорал", "в Дорале"],
  "amsterdam-zuidoost": ["Амстердам-Зёйдост", "в районе Амстердам-Зёйдост"], "eastern-germany": ["Саксония, Саксония-Анхальт и Тюрингия", "в Саксонии, Саксонии-Анхальт и Тюрингии"], masuria: ["Мазурия", "в Мазурии"],
  "atlantic-canada": ["Атлантическая Канада", "в атлантических провинциях Канады"] };
const areaL = (f: { area?: string }) => AREA[f.area || ""]?.[0] || "";
const areaIn = (f: { area?: string }) => AREA[f.area || ""]?.[1] || "";
const city = (slug: string) => cityBySlug(slug)?.[1] || slug;

const list = (l: Named[]) => l.map((x) => `${x.name} (${x.n})`).join(", ");
const upper = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const pc = (x: string) => x.replace(/(\d)\.(\d)/g, "$1,$2").replace(/\s*[-–]\s*/g, "–");
const dot = (x: string) => (x ? (/[.!?]$/.test(x.trim()) ? `: ${x.trim()}` : `: ${x.trim()}.`) : ".");
const range = (lo: string, hi: string) => (lo === hi ? `около ${lo}` : `от ${lo} до ${hi}`);
const bedsIn = (n: number) => (n === 4 ? "с 4 и более спальнями" : n === 1 ? "с 1 спальней" : `с ${n} спальнями`);
const bedsN = (n: number) => `${n} ${pl(n, "спальня", "спальни", "спален")}`;
const objects = (n: number) => `${n} ${pl(n, "объект", "объекта", "объектов")}`;

// [genitive plural, nominative singular, nominative plural, "cheap" nominative plural, "cheapest" nominative singular]
const NOUN = {
  house: ["домов", "дом", "дома", "недорогие дома", "самый дешёвый дом"],
  apartment: ["квартир", "квартира", "квартиры", "недорогие квартиры", "самая дешёвая квартира"],
  mixed: ["объектов недвижимости", "объект недвижимости", "объекты недвижимости", "недорогая недвижимость", "самый дешёвый объект"],
} as const;
type Case = 0 | 1 | 2 | 3 | 4;
const CASE: Record<Form, Case> = { many: 0, one: 1, cheap: 3, cheapest: 4 };
const TAIL: Record<string, string> = { "by-the-sea": " у моря", "in-town": " в городе", "village-houses": " в деревнях и посёлках" };

/** The page's search as a phrase, in the grammatical form the sentence needs. */
function phrase(F: Facts, c: Case): string {
  const f = F.f;
  const noun = f.kind === "ptype" ? (f.key === "apartments" ? "apartment" : "house") : F.noun;
  const b = NOUN[noun][c];
  const where = f.country ? ` ${inC(f.country)}` : "";
  const under = f.cap ? ` до ${f.kind === "ccyBand" ? ccy(f.cap, f.ccy!) : money(f.cap)}` : "";
  const sale = " на продажу";
  switch (f.kind) {
    case "area": return `${b}${sale} ${areaIn(f)}`;
    case "near": return `${b}${sale} в радиусе ${NEAR_KM} км: ${city(f.city || "")}`;
    case "region": return `${b}${sale} (${place(f.region!) || f.region}, ${country(f.country!)})`;
    case "town": return `${b}${sale} (${f.town}, ${place(f.region!) || f.region})`;
    case "regionBand": return f.area ? `${b}${sale} ${areaIn(f)}${under}` : `${b}${sale} (${place(f.region!) || f.region}, ${country(f.country!)})${under}`;
    case "setting": return `${b}${TAIL[f.key!] || ""}${sale}${where}`;
    case "beds": return `${b} ${bedsIn(f.beds!)}${sale}${where}`;
    default: return `${b}${sale}${where}${under}`;
  }
}
const what = (F: Facts, form: Form = "many") => phrase(F, CASE[form]);
const ccy = (n: number, c: string) => `${num(n)} ${c === "GBP" ? "фунтов стерлингов" : c === "USD" ? "долларов США" : "евро"}`;
const AMEN: Record<string, string> = { garden: "с садом", terrace: "с террасой", garage: "с гаражом", pool: "с бассейном", fireplace: "с камином", sauna: "с сауной" };
const LABEL: Record<string, string> = { "by-the-sea": "У моря", "village-houses": "В деревнях", "in-town": "В городе", apartments: "Квартиры", houses: "Дома" };

export const ru: Pack = {
  lang: "ru",
  money,
  perSqm: (n) => `${num(n)}${NB}€/м²`,
  date: (d) => `${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}${NB}г.`,
  dateShort: (d) => `${Number(d.slice(8, 10))} ${SHORT[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`,
  country,
  inC,
  place,
  homeTitle: (h) => titleIn("ru", h),
  homeWhy: () => "",
  what,
  h1: (F) => upper(phrase(F, (F.f.cap && F.f.cap <= 100000) || F.median <= 100000 ? 3 : 2)),
  title: (h1, n, min) => `${h1}: ${n} ${pl(n, "предложение", "предложения", "предложений")} от ${min}`,
  desc: (F, w) => `Число ${w}: ${F.n}, цены от ${money(F.min)}${cheapIn(F)} до ${money(F.max)}. Медианная цена: ${money(F.median)}${F.scoreAvg ? `, средняя оценка ${F.scoreAvg} из 98` : ""}. Фото, площадь, оценки, расходы на покупку и на что обратить внимание.`,
  crumbRoot: "RealHunt", crumbCheap: "Недорогие дома",
  crumbCountry: (c) => `Недвижимость ${IN_BY_NAME[c] || c}`,
  label: (f) => (f.kind === "area" ? areaL(f) : f.kind === "near" ? `Рядом: ${city(f.city || "")}` : f.kind === "ccyBand" ? `До ${ccy(f.cap!, f.ccy!)}`
    : f.cap ? `До ${money(f.cap)}` : f.kind === "region" ? upper(place(String(f.region)) || String(f.region)) : f.kind === "town" ? String(f.town) : f.kind === "beds" ? (f.beds === 4 ? "4 и более спален" : bedsN(f.beds!)) : f.kind === "country" ? country(String(f.country)) : LABEL[f.key!] || String(f.key)),
  updated: (d, newest) => `Обновлено ${d}${newest ? ` Последний объект добавлен ${newest}` : ""}`,
  l1: (n, w, min, max) => (min === max ? `Число ${w} на RealHunt сегодня: ${n}, цена у всех одна: ${min}.` : `Число ${w} на RealHunt сегодня: ${n}, цены от ${min} до ${max}.`),
  l2: (title, town, price, sqm, beds) => `Самый дешёвый вариант стоит ${price}: ${title}, ${town}${sqm || beds ? ` (${[sqm ? `${sqm} м²` : "", beds ? bedsN(beds) : ""].filter(Boolean).join(", ")})` : ""}.`,
  l3: (med, pp, pMed, pPp, parent) => `Медианная цена: ${med}${pp ? ` (${pp})` : ""}. Для сравнения, ${parent}: ${pMed}${pPp ? ` (${pPp})` : ""}.`,
  l3all: (med, pp, max, parent) => `Медианная цена: ${med}${pp ? ` (${pp})` : ""}. На этой странице ${parent}: дороже ${max} нет ни одного.`,
  parent: (kind, n, name, countries) => (kind === "site" ? `все объекты RealHunt, ${countries} ${pl(countries, "страна", "страны", "стран")} (${n})` : kind === "country" ? `все объекты RealHunt ${name} (${n})` : `все объекты RealHunt, ${name} (${n})`),
  kpi: { homes: "Объектов", from: "От", median: "Медианная цена", ppsqm: "Медиана за м²", size: "Медианная площадь", score: "Лучшая оценка" },
  n20: { costs: "Расходы на покупку", foreign: "Иностранные покупатели", free: "Покупка без ограничений", limits: "С ограничениями", asOf: "Данные на", regionsTitle: (inC) => `Медианная цена по регионам ${inC}`, region: "Регион", neighbours: "Соседние страны", siteMap: () => "" },
  gridTitle: (n, shown) => (n === shown ? `Все объекты (${n}), сначала с лучшей оценкой` : `Лучшие ${shown} из ${n}, по оценке`),
  gridMore: (shown, n) => `Показаны ${shown} с лучшей оценкой из ${n}. Остальные есть в таблице и в более узких подборках ниже.`,
  card: { isNew: "Новый", drop: (p) => `Цена снижена на ${p}${NB}%`, score: "Оценка", beds: (n) => `${n} спал.`, noPhoto: "Фото в объявлении", days: (n) => (n === 0 ? "Добавлено сегодня" : `${n} ${n % 10 === 1 && n % 100 !== 11 ? "день" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "дня" : "дней"} на RealHunt`) },
  tableTitle: (n, shown) => (n === shown ? `Сравнение всех объектов (${n}), от дешёвых к дорогим` : `Сравнение: ${shown} самых дешёвых из ${n}`),
  th: { home: "Объект", place: "Место", price: "Цена", size: "Площадь", ppsqm: "За м²", beds: "Спален", score: "Оценка", added: "Добавлен" },
  factsTitle: (F) => (F.f.kind === "ccyBand" ? `Что можно купить за ${ccy(F.f.cap!, F.f.ccy!)}${F.f.country ? ` ${inC(F.f.country)}` : ""}` : F.f.cap ? `Что можно купить за ${money(F.f.cap)}${F.f.area ? ` ${areaIn(F.f)}` : F.f.region ? "" : F.f.country ? ` ${inC(F.f.country)}` : ""}` : `Объекты в цифрах (${F.n})`),
  fSize: (med, max, title) => `Площадь: у половины ${med} м² и больше. Самый большой объект, ${max} м²: ${title}.`,
  fBeds: (b, unknown) => `Спальни: ${b.map(([k, n]) => `${k === 4 ? "4 и более" : k}: ${objects(n)}`).join("; ")}${unknown ? `; не указано в объявлении: ${unknown}` : ""}.`,
  fType: (a, h) => `Тип: ${[a ? `${a} ${pl(a, "квартира", "квартиры", "квартир")}` : "", h ? `${h} ${pl(h, "дом", "дома", "домов")}` : ""].filter(Boolean).join(" и ")}.`,
  fSetting: (sea, v, t) => `Расположение: ${[sea ? `у моря: ${sea}` : "", v ? `в деревнях и посёлках: ${v}` : "", t ? `в городе: ${t}` : ""].filter(Boolean).join("; ")}.`,
  fWhere: (l) => `Где: ${list(l)}.`,
  fTowns: (l) => `Населённые пункты: ${list(l)}.`,
  fCountries: (l, more) => `Страны: ${list(l)}${more ? ` и ещё ${more}` : ""}.`,
  fStep: (from, to, n, title, nota, price) => `От ${from} до ${to}: ${objects(n)}. Лучшая оценка среди них (${nota}, цена ${price}): ${title}.`,
  fNext: (next, add) => `При бюджете ${next} добавится ещё ${objects(add)}.`,
  fRegions: (low, high) => `Самая низкая медианная цена: ${low.name}, ${low.median} (объектов: ${low.n}). Самая высокая: ${high.name}, ${high.median} (объектов: ${high.n}).`,
  fScore: (min, max, title) => (min === max ? `Оценки: у всех ${max} из 98. Первый в списке: ${title}.` : `Оценки: от ${min} до ${max} из 98. Лучшая оценка: ${title}.`),
  fNew: (n30, title, date) => `Последний добавленный объект, ${date}: ${title}.${n30 ? ` За последние 30 дней добавлено: ${n30}.` : ""}`,
  costsTitle: (c) => `Расходы на покупку и правила для иностранцев ${c}`,
  cForeign: (t) => `Могут ли покупать иностранцы? ${t}`,
  cCosts: (pct, br, med, lo, hi, tLo, tHi) => `Налоги и сборы добавляют к цене примерно ${pc(pct)}${NB}%${dot(br)} Для объекта с медианной ценой этой страницы (${med}) это ${range(lo, hi)}, то есть всего ${range(tLo, tHi)}.`,
  cAllIn: (cap, maxAsk, fit, n) => `Чтобы вся покупка уложилась в ${cap}, цена в объявлении должна быть не выше примерно ${maxAsk}. На этой странице таких объектов: ${fit} из ${n}.`,
  cTax: (t) => `Ежегодный налог на недвижимость: ${t}`,
  cExamples: (rows) => `С теми же процентами: ${rows.map(([p, lo, hi]) => `при цене ${p} это ${range(lo, hi)}`).join("; ")}.`,
  firstTitle: "Можно ли вам здесь покупать? Сначала прочитайте это",
  cNote: (asOf) => `Общая информация, не налоговая и не юридическая консультация.${asOf ? ` Данные проверены в ${asOf} году.` : ""}`,
  cLinks: { calc: (c) => `Калькулятор расходов на покупку ${c}`, detail: "Все расходы и налоги", guide: "Как проходит покупка, шаг за шагом", nat: "Правила для вашего гражданства" },
  costTableTitle: "Расходы на покупку в странах этой страницы", costTh: { country: "Страна", homes: "Объектов здесь", from: "От", costs: "Налоги и сборы" },
  watchTitle: "На что обратить внимание перед покупкой",
  wNoSqm: (k, n) => `Площадь не указана в объявлениях: ${k} из ${n}. Цену за м² у них сравнить нельзя.`,
  wHoa: (k, min, max) => `Ежемесячная плата за обслуживание указана в объявлениях (${k}): ${min === max ? min : `от ${min} до ${max}`}. Прибавьте её к ежегодным расходам.`,
  wHoaUnknown: (k) => `Объектов в доме или комплексе с общими расходами, где объявление не называет сумму: ${k}. Попросите указать её письменно.`,
  wWhyCheap: (title, t) => (t ? `У низкой цены есть причина. ${title}: ${t}` : `У низкой цены всегда есть причина. Для объекта «${title}» она указана на его странице.`),
  wFlood: (k, n) => `Наша ориентировочная проверка показывает средний или высокий риск затопления: ${k} из ${n}. На странице каждого объекта есть ссылка на официальную карту.`,
  wNoise: (k, n) => `Рядом автомагистраль, железная дорога или аэропорт (высокий уровень шума по нашей проверке): ${k} из ${n}.`,
  wOld: (k, n) => `Добавлены более 60 дней назад: ${k} из ${n}. Прежде чем планировать поездку, уточните в агентстве, что объект ещё продаётся.`,
  wSold: (k) => `Посетители сообщили, что объект, возможно, продан; идёт проверка: ${k}.`,
  wApprox: (k, n) => `Место на карте приблизительное (в объявлении указан населённый пункт, а не улица): ${k} из ${n}.`,
  wDims: (weak, wa, strong, sa) => `Самая слабая составляющая оценки в среднем: ${weak} (${wa}/100). Самая сильная: ${strong} (${sa}/100).`,
  wRental: (t) => `Планируете сдавать? ${t}`,
  dim: (k) => ({ price: "цена", value: "цена за м²", space: "площадь", condition: "готовность к заселению", extras: "удобства", water: "близость к морю или озеру", weather: "дни с хорошей погодой", access: "близость к аэропорту", costs: "расходы на покупку" } as Record<string, string>)[k] || k,
  faqTitle: "Вопросы покупателей",
  qCheapest: (x) => `${/^самая/.test(x) ? "Какая" : "Какой"} ${x}?`,
  aCheapest: (title, town, price, sqm, beds, nota) => `${title} (${town}), цена в объявлении ${price}${sqm ? `, ${sqm} м²` : ""}${beds ? `, ${bedsN(beds)}` : ""}.${nota ? ` Оценка RealHunt: ${nota}.` : ""}`,
  qCount: (w) => `Сколько сейчас ${w}?`,
  aCount: (n, date, _parent, n30) => `${n}, по состоянию на ${date}${n30 ? ` За последние 30 дней добавлено: ${n30}.` : ""}`,
  qSize: (w) => `Какая площадь у ${w}?`,
  aSize: (med, beds, max, town) => `Медианная площадь: ${med} м²${beds ? `, чаще всего ${beds === 4 ? "4 и более спален" : bedsN(beds)}` : ""}. Самый большой объект, ${max} м²: ${town}.`,
  qAllIn: (cap, c) => `Хватит ли ${cap}, чтобы купить жильё ${c} вместе с налогами и сборами?`,
  aAllIn: (cap, pct, lo, hi, maxAsk, fit) => `Нет, если цена в объявлении равна ${cap}: с налогами и сборами (примерно ${pc(pct)}${NB}%) покупка обойдётся в сумму ${range(lo, hi)}. Чтобы уложиться в ${cap}, ищите цену не выше примерно ${maxAsk}. Таких объектов на этой странице: ${fit}.`,
  qWhere: (w) => `Где находится большинство ${w}?`,
  aWhere: (l) => `В основном здесь: ${list(l)}.`,
  qPrice: (one) => `Сколько стоит ${one}?`,
  aPrice: (min, med, pp, max, n) => `Цены в объявлениях: от ${min} до ${max} (объектов: ${n}). Медианная цена: ${med}${pp ? ` (${pp})` : ""}.`,
  qForeign: (c) => `Могут ли иностранцы купить дом ${c}?`,
  qCosts: (c) => `Какие расходы на покупку ${c}?`,
  aCosts: (pct, br, med, lo, hi) => `Примерно ${pc(pct)}${NB}% сверх цены${dot(br)} Для объекта с медианной ценой этой страницы (${med}) это ${range(lo, hi)}. Общая информация, не налоговая консультация.`,
  qRegion: (c) => `Какой регион самый дешёвый ${c}?`,
  aRegion: (low, high) => `Среди регионов, где на RealHunt есть хотя бы 3 объекта, самая низкая медианная цена: ${low.name}, ${low.median} (объектов: ${low.n}). Самая высокая: ${high.name}, ${high.median}.`,
  qVs: (p, wider) => `Дешевле ли жильё здесь (${p}), чем в среднем по стране или региону (${wider})?`,
  aVs: (p, wider, med, pMed, pct, n, pn) => `Медианная цена (${p}): ${med}, объектов: ${n}. Это ${pct < 0 ? `на ${-pct}${NB}% ниже` : pct > 0 ? `на ${pct}${NB}% выше` : "столько же"}, чем медиана ${pMed} по всем объектам (${wider}, ${pn}).`,
  qCountries: (w) => `В каких странах есть предложения: ${w}?`,
  aCountries: (l) => `Сегодня на RealHunt: ${list(l)}.`,
  moreTitle: (F) => (F.f.country ? `Другие подборки ${inC(F.f.country)}` : "Другие подборки"),
  more: { budget: "По бюджету", region: "По региону", setting: "По расположению", type: "По типу", beds: "По числу спален", feature: "По особенностям", town: "По населённому пункту", elsewhere: (l) => `${l}: другие страны`, countries: "По стране", all: "Все подборки недорогих домов",
    area: "По зоне", combo: "По особенностям и бюджету", ccy: "В фунтах и долларах", near: "Рядом с городом", ranked: "Рейтинги" },
  ccy,
  city,
  how: (F, v) => {
    const f = F.f;
    if (f.kind === "ccyBand") return `По справочному курсу Европейского центрального банка на ${v.date} ${v.cap} равны ${v.eur} (1${NB}€ = ${v.rate.replace(".", ",")} ${f.ccy === "GBP" ? "фунта стерлингов" : "доллара США"}). Продажа идёт в евро или в валюте страны: суммы в ${f.ccy === "GBP" ? "фунтах" : "долларах"} на этой странице приблизительные и меняются вместе с курсом.`;
    if (f.kind !== "area") return "";
    if (f.area === "black-sea-coast") return "В эту подборку входят объекты в Варненской, Бургасской и Добричской областях, расположенные у моря: не дальше 5 км от берега или с пометкой в объявлении, что это жильё у пляжа.";
    const a = areaBySlug(f.cc || "", f.area || "");
    return a && v.regions ? `В подборку «${areaL(f)}» входят объекты из ${a.hoods ? "этих районов" : "этих регионов"}: ${v.regions}.${a.sea ? " Учитываются только объекты у моря: не дальше 5 км от берега или с пометкой в объявлении, что это жильё у пляжа." : ""}` : "";
  },
  l1rank: (w, min, max) => `Цены (${w}): от ${min} до ${max}.`,
  gridTitleRank: (_key, n) => `Объекты (${n}) по порядку`,
  x: {
    amen: (l) => `Удобства, названные в объявлениях: ${l.map(([k, n]) => `${AMEN[k] || k}: ${n}`).join("; ")}.`,
    airport: (med, title, km, _name, _l, code) => `Аэропорты: медианное расстояние ${med} км. Ближе всего к аэропорту${code ? ` ${code}` : ""}: ${title}, ${km < 1 ? "меньше 1" : km} км.`,
    sea: (n, med, title, m) => `Расстояние до моря (измерено для ${n}): ближайший объект в ${num(m)} м (${title}), медиана ${num(med)} м.`,
    plot: (med, title, m2) => `Участок: медиана ${num(med)} м². Самый большой, ${num(m2)} м²: ${title}.`,
    ppsqm: (title, low, high) => `Цена за м²: от ${low} (${title}) до ${high}.`,
    score: (n, pct, _parent, n95) => `Оценка 90 и выше: ${n} (${pct}${NB}%).${n95 ? ` Оценка 95 и выше: ${n95}.` : ""}`,
    fee: (n, min, max, yMin, yMax) => `Плата за обслуживание, указанная в объявлениях (${n}): ${min === max ? min : `от ${min} до ${max}`} в месяц, то есть ${yMin === yMax ? yMin : `от ${yMin} до ${yMax}`} в год.`,
    drop: (title, pct, amount, med) => `Самое большое снижение цены: ${pct}${NB}% (${amount}), ${title}. Медианное снижение на этой странице: ${med}${NB}%.`,
    days: (med, title, v) => `Дни с хорошей погодой: медиана ${med} в год. Больше всего, ${v}: ${title}.`,
    elev: (n, med, title, v) => `Высота над уровнем моря (известна для ${n}): медиана ${num(med)} м. Выше всех, ${num(v)} м: ${title}.`,
    islands: (l) => `Острова: ${list(l)}.`,
    dist: (c, med, title, km, far) => `Расстояние по прямой (${c}): от ${km < 1 ? "меньше 1" : km} км (${title}) до ${far} км, медиана ${med} км.`,
    rank: (_key, n, title, v, of) => `Граница сегодня: ${v}. ${title}: номер ${n} из ${of}.`,
    vs: (other, med, n, oMed, on, pct) => `Для сравнения, ${other}: здесь медиана ${med} (объектов: ${n}), это на ${pct}${NB}% ниже, чем там: ${oMed} (объектов: ${on}).`,
  },
  noteSource: "Источник", noteAsOf: (asOf) => `Проверено: ${asOf}. Общая информация, не юридическая и не налоговая консультация.`,
  season: { title: "По сезону", winter: "На зиму", summer: "На лето" },
  allIn: (c, n) => `Все объекты ${c} (${n})`,
  sources: (l) => `Источники объявлений: ${l.map(([d, n]) => `${d} (${n})`).join(", ")}.`,
  notAgent: "RealHunt не агентство недвижимости и не продаёт эти объекты: каждый ведёт на исходное объявление, и каждый перед публикацией проверил человек.",
  alert: (c) => `Сообщать по почте о новых объектах ${c}`,
  filter: "Фильтр и сортировка этих объектов",
  method: "Как считается оценка",
  moved: "Эта страница перемещена.",
};
