// All words shown to people. IMPORTANT: have a fluent speaker check the Pidgin
// and Hausa before anyone relies on them in a real flood.
export const LANGS = { en: 'English', pcm: 'Pidgin', ha: 'Hausa' };

const en = {
  days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  tabNow: 'Risk', tabMap: 'Map', tabWarn: 'Warn', tabReport: 'Report', tabSafe: 'Safety',
  change: 'Change', pickTitle: 'Choose your community', search: 'Search for a town or village', find: 'Search',
  useGps: 'Use my location', myPlace: 'My location', close: 'Close', starter: 'Riverside communities', noResults: 'No place found in Nigeria with that name. Try the nearest bigger town, or use your location.',
  searching: 'Searching…', gpsFail: 'We could not get your location. Allow location for this app, or search by name.',
  locating: 'Finding where you are…', locatingText: 'Allow location when your phone asks. It is used only to check flood risk for your area.', whereTitle: 'Where are you?', whereText: 'We check flood risk for your own area, anywhere in Nigeria.', outside: 'You seem to be outside Nigeria. Search for a place in Nigeria instead.', near: 'Near', yourPlace: 'Your location', lowRainText: 'No very heavy rain is forecast here in the next 7 days. Blocked drains and small streams can still flood.', biggest: 'Towns to check', typeMore: 'Type at least 2 letters.',
  loading: 'Checking the river…', loadingLong: 'First check for this place. Reading 20 years of river records, which can take a minute.',
  mapTitle: 'Flood map of Nigeria', mapToday: 'Next 7 days', mapPast: 'Worst past flood', goState: 'Go to a state', allNigeria: 'All Nigeria', world: 'Globe', zoomIn: 'Zoom in', zoomOut: 'Zoom out',
  mapHint: 'Tap a marker to see its level. Tap anywhere else in Nigeria to check that spot.', mapLoading: 'Checking rivers…', spotIn: 'Spot in', checkSpot: 'Check this spot', open: 'Open', notChecked: 'Not checked yet', worstYear: 'Highest river flow on record', allPlaces: 'Communities on the map', mapFail: 'The map did not load. Connect to the internet once, then try again.',
  sources: 'Where the data comes from', srcRiver: 'River forecast', srcRain: 'Rain forecast', srcPlace: 'Town and village search', srcMap: 'Map outlines', srcTowns: 'Town names',
  low: 'Low risk', watch: 'Watch', warning: 'Warning', severe: 'Severe', unknown: 'Cannot tell',
  lowText: 'No river flood or very heavy rain is forecast here in the next 7 days.',
  watchText: 'Water may rise. Get ready, and check again tomorrow.',
  warningText: 'High water is forecast. Prepare to move.',
  severeText: 'Very high water is forecast. Move to higher ground early.',
  unknownText: 'Some data is missing, so we cannot say if you are safe. Watch the river and ask local officials.',
  from: 'From', highest: 'highest', byRain: 'Cause: very heavy rain', byRiver: 'Cause: high river',
  updated: 'Updated', justNow: 'just now', minAgo: 'min ago', hAgo: 'h ago', dAgo: 'days ago', refresh: 'Check again',
  offline: 'You are offline. This is the last saved forecast.', next7: 'Next 7 days', rain: 'rain', noData: 'no data',
  gauge: 'River compared with past floods', gaugeNote: 'Shows river flow, not water depth at your house.',
  mark2: '1 in 2 years', mark5: '1 in 5 years', mark10: '1 in 10 years',
  flowNow: 'Highest flow, next 7 days', usual: 'Usual this month', riverPoint: 'River checked', away: 'km from town',
  smallRiver: 'No big river found near this place, so we can only check rain here. Small streams and blocked drains can still flood.',
  riverMissing: 'River data did not load. Only rain is shown.', rainMissing: 'Rain data did not load. Only the river is shown.',
  errNetwork: 'No connection. Check your network and try again.', errBusy: 'The free data service is busy. Wait one minute and try again.',
  errServer: 'The data service is not answering. Try again later.', tryAgain: 'Try again',
  replayStart: 'Replay the worst flood on record', replayText: 'See how this river rose in', replayHint: 'Uses computer-modelled river records from 2002 to 2021.',
  replayOn: 'PRACTICE. This is a past flood, not today.', replayStop: 'Back to today', replayDay: 'Day in the past', play: 'Play', pause: 'Pause',
  warnTitle: 'Warn people without internet', warnText: 'Send this from your own phone. SMS reaches basic phones.',
  msgLang: 'Message language', message: 'Message', sms: 'Send SMS', whatsapp: 'Send on WhatsApp', listen: 'Read aloud', stop: 'Stop', copy: 'Copy', copied: 'Copied',
  noVoice: 'This phone has no voice for this language. Read the message out yourself.', cantSend: 'There is no risk result to send yet.',
  reportTitle: 'How high is the water where you are?',   dry: 'Dry', ankle: 'Ankle', knee: 'Knee', waist: 'Waist', above: 'Above waist',   chooseLevel: 'Choose the water level first.',   repTitle: 'Report a flood', repText: 'Anyone can report from any town or village. Everyone using FloodSabi can see it. Do not add names or phone numbers.', repPlace: 'Town or village', repPlaceHint: 'Not in the list? Type the name anyway.', repState: 'State', repChoose: 'Choose a state', repWhere: 'Street, market or bridge (optional)', repSend: 'Send report', repSending: 'Sending…',
  repSent: 'Report sent. Thank you.', repQueued: 'No network. The report is saved on this phone and will be sent when you are back online with the app open.', repWaiting: 'Waiting to be sent', repNeedPlace: 'Type the town or village.', repNeedState: 'Choose the state.', repBadText: 'Remove links and phone numbers, then send again.', repTooMany: 'Too many reports from this connection. Try again in one hour.', repFailed: 'The report was not sent. Please try again.', repNoStore: 'Shared reports are not set up yet. Send it by SMS instead.', repAlsoSms: 'Also send by SMS',
  recentTitle: 'Recent flood reports', recentNote: 'Sent by residents in the last 48 hours. Not checked by officials.', recentNone: 'No flood reports in the last 48 hours.', recentFail: 'Reports did not load.', seeMap: 'See on map', offMap: 'Not on the map', nearReports: 'Flood reports near you in the last 48 hours', seeReports: 'See reports', resident: 'Resident report', allStates: 'All states',
  safeTitle: 'What to do', callTitle: 'Get help now', call112: 'Call 112', call112b: 'National emergency line', callNema: 'Call NEMA', callNemab: 'Flood and disaster help',
  before: 'Before water comes', during: 'When water is rising', after: 'After the flood',
  beforeList: ['Know the nearest high ground and how to walk there.', 'Keep documents, medicine and phone in a waterproof bag.', 'Store clean water and dry food.', 'Agree who will help children, old people and sick people.'],
  duringList: ['Leave early. Do not wait for water to enter the house.', 'Never walk or drive through moving water.', 'Turn off electricity at the mains if you can do it without touching water.', 'Keep away from fallen power lines.'],
  afterList: ['Go back only when local officials say it is safe.', 'Boil or treat water before drinking.', 'Throw away food that touched flood water.', 'Watch out for snakes and broken wires.'],
  limits: 'FloodSabi is an early guide, not an official warning. Always follow NIHSA, NEMA and your local officials.',
  install: 'Install on this phone', dataBy: 'River and rain data: Open-Meteo, GloFAS (Copernicus).',
  sAlert: 'FLOOD', sLow: 'Flood check', sPractice: 'PRACTICE ONLY, NOT A REAL WARNING.', sCheck: 'Follow your local officials. Emergency: 112', sReport: 'WATER REPORT', sLevel: 'Water level', sAt: 'at',
  heatTitle: 'Heat, next 7 days', heatOk: 'Normal heat', heatCaution: 'Caution', heatDanger: 'Danger', heatExtreme: 'Extreme heat', heatUnknown: 'Cannot tell',
  heatOkText: 'No dangerous heat is forecast. Still drink water during the day.',
  heatCautionText: 'Hot days ahead. Long work in the sun can make people tired and sick.',
  heatDangerText: 'Dangerous heat is forecast. Heat stroke is possible, most of all for babies, old and sick people.',
  heatExtremeText: 'Extreme heat is forecast. Heat stroke is likely without shade and water.',
  heatUnknownText: 'Heat data did not load, so we cannot say how hot it will be.',
  heatPeak: 'Feels like up to', heatAir: 'air', heatOn: 'on', heatTips: 'What to do',
  heatList: ['Drink water often, even before you feel thirsty.', 'Stay in shade from 12 noon to 4 pm. Do hard work early or late.', 'Check on babies, old people, pregnant women and sick people every day.', 'Never leave a child or animal in a closed car.', 'Wear light, loose clothes and cover your head outside.', 'Hot dry skin, confusion or fainting can be heat stroke: move the person to shade, cool them with water and call 112.'],
  heatNote: 'Heat levels use the "feels like" temperature. They are our own starting values, not an official warning.',
  ensoTitle: 'Ocean pattern', ensoIndex: 'NOAA ocean index',
  elnino: 'El Niño', elninoStrong: 'Strong El Niño', lanina: 'La Niña', laninaStrong: 'Strong La Niña', neutral: 'Neutral',
  elninoText: 'El Niño years often bring less rain and hotter weather to parts of Nigeria, most of all in the north.',
  laninaText: 'La Niña years often bring more rain to parts of Nigeria, which can raise flood risk.',
  neutralText: 'Neither El Niño nor La Niña is happening now.',
  ensoNote: 'This is a world-wide pattern, not a forecast for your town.',
  heatSafe: 'In very hot weather', heatData: 'Ocean index: NOAA.',
};

const pcm = {
  ...en,
  tabNow: 'Risk', tabWarn: 'Warn', tabReport: 'Report', tabSafe: 'Safety',
  change: 'Change am', pickTitle: 'Choose your community', search: 'Search town or village', find: 'Search', useGps: 'Use where I dey', myPlace: 'Where I dey', close: 'Close', starter: 'Community wey dey near river',
  noResults: 'We no see that place for Nigeria. Try big town wey near you, or use where you dey.', searching: 'We dey search…', gpsFail: 'We no fit get your location. Allow location for this app, or search the name.',
  locating: 'We dey find where you dey…', locatingText: 'Allow location when your phone ask. Na only to check flood risk for your area we use am.', whereTitle: 'Where you dey?', whereText: 'We dey check flood risk for your own area, anywhere for Nigeria.', outside: 'E be like say you no dey Nigeria. Search any place for Nigeria.', near: 'Near', yourPlace: 'Where you dey', lowRainText: 'Forecast no show very heavy rain here for the next 7 days. Blocked gutter and small stream still fit flood.', biggest: 'Towns to check', typeMore: 'Type at least 2 letters.',
  loading: 'We dey check the river…', loadingLong: 'Na first check for this place. We dey read 20 years river record, e fit take one minute.',
  mapTitle: 'Flood map of Nigeria', mapPast: 'Worst old flood', goState: 'Go to one state', mapHint: 'Tap any marker to see the level. Tap any other place for Nigeria to check am.', mapLoading: 'We dey check rivers…', spotIn: 'Place for', checkSpot: 'Check this place', notChecked: 'We never check am', worstYear: 'Highest river flow for record', allPlaces: 'Communities for the map', mapFail: 'The map no load. Connect to internet once, then try again.', sources: 'Where the data from come',
  low: 'Low risk', watch: 'Shine eye', warning: 'Warning', severe: 'Big danger', unknown: 'We no fit tell',
  lowText: 'Forecast no show river flood or very heavy rain here for the next 7 days.', watchText: 'Water fit rise. Make una ready, and check again tomorrow.', warningText: 'High water dey come. Prepare to move.', severeText: 'Very high water dey come. Move go high ground early.',
  unknownText: 'Some data no dey, so we no fit talk say you dey safe. Watch the river and ask local officials.',
  from: 'From', highest: 'highest', byRain: 'Cause: very heavy rain', byRiver: 'Cause: river high',
  justNow: 'just now', refresh: 'Check again', offline: 'You no get network. Na the last forecast wey we save be this.', next7: 'Next 7 days',
  gauge: 'River now and past floods', gaugeNote: 'E dey show how river dey flow, no be how deep water go reach for your house.', flowNow: 'Highest flow, next 7 days', usual: 'How e dey be this month', riverPoint: 'River wey we check', away: 'km from town',
  smallRiver: 'We no see big river near this place, so na only rain we fit check. Small stream and blocked gutter still fit flood.', riverMissing: 'River data no load. Na only rain dey show.', rainMissing: 'Rain data no load. Na only river dey show.',
  errNetwork: 'No network. Check your data and try again.', errBusy: 'The free data service busy. Wait one minute, try again.', errServer: 'The data service no dey answer. Try again later.', tryAgain: 'Try again',
  replayStart: 'Replay the worst flood for record', replayText: 'See how this river take rise for', replayHint: 'E use computer river record from 2002 to 2021.', replayOn: 'PRACTICE. Na old flood be this, no be today.', replayStop: 'Go back to today', replayDay: 'Day for the past',
  warnTitle: 'Warn people wey no get internet', warnText: 'Send am from your own phone. SMS dey reach small phone.', msgLang: 'Message language', listen: 'Read am out', noVoice: 'This phone no get voice for this language. Read the message out yourself.', cantSend: 'No result dey to send yet.',
  reportTitle: 'How high water reach for where you dey?', above: 'Pass waist', chooseLevel: 'Choose how high the water reach first.',   repTitle: 'Report flood', repText: 'Anybody fit report from any town or village. Everybody wey dey use FloodSabi go see am. No put name or phone number.', repPlaceHint: 'You no see am for the list? Type the name like that.', repChoose: 'Choose state', repWhere: 'Street, market or bridge (if you wan add am)', repSending: 'E dey go…',
  repSent: 'We don get your report. Thank you.', repQueued: 'No network. The report dey this phone, e go send when network come back and the app dey open.', repWaiting: 'Never send yet', repNeedPlace: 'Type the town or village.', repNeedState: 'Choose the state.', repBadText: 'Remove link and phone number, then send again.', repTooMany: 'Reports don too many from this connection. Try again after one hour.', repFailed: 'The report no go. Try again.', repNoStore: 'We never set up shared reports. Send am by SMS.', repAlsoSms: 'Send am by SMS too',
  recentTitle: 'New flood reports', recentNote: 'Na people wey dey there send am for the last 48 hours. Officials never check am.', recentNone: 'No flood report for the last 48 hours.', recentFail: 'Reports no load.', seeMap: 'See am for map', offMap: 'E no dey the map', nearReports: 'Flood reports near you for the last 48 hours', resident: 'Report from person wey dey there',
  safeTitle: 'Wetin to do', callTitle: 'Get help now', call112b: 'National emergency line', callNemab: 'Help for flood and disaster', before: 'Before water come', during: 'When water dey rise', after: 'After the flood',
  beforeList: ['Know the high ground wey near you and how to waka reach there.', 'Put your papers, medicine and phone inside waterproof bag.', 'Keep clean water and dry food.', 'Agree who go help children, old people and sick people.'],
  duringList: ['Leave early. No wait make water enter house.', 'No ever waka or drive pass inside water wey dey move.', 'Off light from the main switch if you fit do am without touching water.', 'No go near light wire wey don fall.'],
  afterList: ['Go back only when local officials say e safe.', 'Boil or treat water before you drink am.', 'Throw away food wey flood water touch.', 'Shine eye for snake and broken wire.'],
  limits: 'FloodSabi na early guide, no be official warning. Always follow NIHSA, NEMA and your local officials.', install: 'Install for this phone', dataBy: 'River and rain data: Open-Meteo, GloFAS (Copernicus).',
  sPractice: 'NA PRACTICE, NO BE REAL WARNING.', sCheck: 'Follow your local officials. Emergency: 112', sLevel: 'Water reach', sAt: 'for',
  heatTitle: 'Heat, next 7 days', heatOk: 'Normal heat', heatCaution: 'Shine eye', heatDanger: 'Danger', heatExtreme: 'Heat too much', heatUnknown: 'We no fit tell',
  heatOkText: 'Forecast no show dangerous heat. Still drink water for daytime.',
  heatCautionText: 'Hot days dey come. Long work for sun fit make person tire and sick.',
  heatDangerText: 'Dangerous heat dey come. Heat stroke fit happen, mostly for pikin, old people and sick people.',
  heatExtremeText: 'Heat go too much. Heat stroke fit catch person wey no get shade and water.',
  heatUnknownText: 'Heat data no load, so we no fit talk how hot e go be.',
  heatPeak: 'E go feel like', heatAir: 'air', heatOn: 'on', heatTips: 'Wetin to do',
  heatList: ['Drink water well well, even before you dey thirsty.', 'Stay for shade from 12 afternoon reach 4. Do hard work for morning or evening.', 'Check pikin, old people, pregnant women and sick people every day.', 'No ever leave pikin or animal inside car wey close.', 'Wear light clothes wey no tight, and cover your head for outside.', 'If body hot and dry, person dey confuse or faint, e fit be heat stroke: carry am go shade, use water cool am and call 112.'],
  heatNote: 'Heat level na from how hot e "feel like". Na our own starting numbers, no be official warning.',
  ensoTitle: 'Ocean pattern', ensoIndex: 'NOAA ocean index',
  elnino: 'El Niño', elninoStrong: 'Strong El Niño', lanina: 'La Niña', laninaStrong: 'Strong La Niña', neutral: 'Normal',
  elninoText: 'El Niño years dey often bring less rain and more heat for some parts of Nigeria, mostly for north.',
  laninaText: 'La Niña years dey often bring more rain for some parts of Nigeria, and flood fit increase.',
  neutralText: 'El Niño or La Niña no dey happen now.',
  ensoNote: 'Na pattern for the whole world, no be forecast for your town.',
  heatSafe: 'When sun hot well well', heatData: 'Ocean index: NOAA.',
};

const ha = {
  ...en,
  days: ['Lah', 'Lit', 'Tal', 'Lar', 'Alh', 'Jum', 'Asa'], months: ['Jan', 'Fab', 'Mar', 'Afi', 'May', 'Yun', 'Yul', 'Agu', 'Sat', 'Okt', 'Nuw', 'Dis'],
  tabNow: 'Haɗari', tabMap: 'Taswira', tabWarn: 'Faɗakar', tabReport: 'Rahoto', tabSafe: 'Kariya',
  change: 'Canza', pickTitle: 'Zaɓi garinku', search: 'Nemi gari ko ƙauye', find: 'Nema', useGps: 'Yi amfani da inda nake', myPlace: 'Inda nake', close: 'Rufe', starter: 'Garuruwan bakin kogi',
  noResults: 'Ba a sami wurin a Najeriya ba. Gwada babban gari na kusa, ko yi amfani da inda kake.', searching: 'Ana nema…', gpsFail: 'Ba mu sami wurin da kake ba. Ba da izini, ko ka nemi sunan gari.',
  locating: 'Ana neman inda kake…', locatingText: 'Ba da izinin wuri idan wayarka ta tambaya. Ana amfani da shi ne kawai don duba haɗarin ambaliya a yankinka.', whereTitle: 'Ina kake?', whereText: 'Muna duba haɗarin ambaliya a yankinka, ko\'ina a Najeriya.', outside: 'Da alama ba ka cikin Najeriya. Nemi wani wuri a Najeriya.', near: 'Kusa da', yourPlace: 'Inda kake', lowRainText: 'Hasashe bai nuna ruwan sama mai yawa ba a kwanaki 7 masu zuwa. Magudanan ruwa da ƙananan rafuka na iya ambaliya.', biggest: 'Garuruwan da za a duba', typeMore: 'Rubuta aƙalla haruffa 2.',
  loading: 'Ana duba kogin…', loadingLong: 'Wannan ne dubawar farko. Ana karanta bayanan kogi na shekaru 20, zai iya ɗaukar minti ɗaya.',
  mapTitle: 'Taswirar ambaliya ta Najeriya', mapToday: 'Kwanaki 7 masu zuwa', mapPast: 'Ambaliya mafi muni', goState: 'Je zuwa jiha', allNigeria: 'Duk Najeriya', world: 'Duniya', zoomIn: 'Ƙara girma', zoomOut: 'Rage girma', mapHint: 'Taɓa alama don ganin haɗari. Taɓa ko\'ina a Najeriya don duba wurin.', mapLoading: 'Ana duba koguna…', spotIn: 'Wuri a', checkSpot: 'Duba wannan wuri', open: 'Buɗe', notChecked: 'Ba a duba ba tukuna', worstYear: 'Mafi yawan ruwan kogi a tarihi', allPlaces: 'Garuruwan da ke taswira', mapFail: 'Taswira ba ta buɗe ba. Haɗa intanet sau ɗaya, ka sake gwadawa.', sources: 'Inda bayanai suka fito', srcRiver: 'Hasashen kogi', srcRain: 'Hasashen ruwan sama', srcPlace: 'Neman gari da ƙauye', srcMap: 'Zanen taswira', srcTowns: 'Sunayen garuruwa',
  low: 'Ƙaramin haɗari', watch: 'A kula', warning: 'Gargaɗi', severe: 'Babban haɗari', unknown: 'Ba mu sani ba',
  lowText: 'Hasashe bai nuna ambaliyar kogi ko ruwan sama mai yawa ba a kwanaki 7 masu zuwa.', watchText: 'Ruwa na iya ƙaruwa. Ku shirya, ku sake dubawa gobe.', warningText: 'Ana hasashen ruwa mai yawa. Ku shirya ƙaura.', severeText: 'Ana hasashen ruwa mai yawa ƙwarai. Ku koma tudu da wuri.', unknownText: 'Wasu bayanai sun ɓace, don haka ba za mu iya cewa kuna lafiya ba. Ku lura da kogin, ku tambayi hukuma.',
  from: 'Daga', highest: 'mafi yawa', byRain: 'Dalili: ruwan sama mai yawa', byRiver: 'Dalili: kogi ya cika', updated: 'An sabunta', justNow: 'yanzu', minAgo: 'min da suka wuce', hAgo: 'awa da suka wuce', dAgo: 'kwanaki da suka wuce', refresh: 'Sake dubawa',
  offline: 'Babu intanet. Wannan hasashe ne da aka ajiye.', next7: 'Kwanaki 7 masu zuwa', rain: 'ruwa', noData: 'babu bayani', gauge: 'Kogin idan aka kwatanta da ambaliyar baya', gaugeNote: 'Yana nuna gudun ruwan kogi, ba zurfin ruwa a gidanka ba.', mark2: 'Shekaru 2', mark5: 'Shekaru 5', mark10: 'Shekaru 10', flowNow: 'Mafi yawan ruwa, kwana 7', usual: 'Yadda yake a watan nan', riverPoint: 'Kogin da aka duba', away: 'km daga gari',
  smallRiver: 'Ba a sami babban kogi kusa ba, don haka ruwan sama kawai muke dubawa. Ƙananan rafuka da magudanan ruwa na iya ambaliya.', riverMissing: 'Bayanan kogi ba su zo ba. Ruwan sama kawai ake nunawa.', rainMissing: 'Bayanan ruwan sama ba su zo ba. Kogi kawai ake nunawa.',
  errNetwork: 'Babu intanet. Duba hanyar sadarwa, ka sake gwadawa.', errBusy: 'Ana yawan amfani da sabis ɗin. Jira minti ɗaya, ka sake gwadawa.', errServer: 'Sabis ɗin bayanai ba ya amsawa. Sake gwadawa daga baya.', tryAgain: 'Sake gwadawa',
  replayStart: 'Sake kallon ambaliya mafi muni', replayText: 'Duba yadda kogin ya cika a', replayHint: 'An yi amfani da bayanan kogi na kwamfuta daga 2002 zuwa 2021.', replayOn: 'GWAJI. Wannan tsohuwar ambaliya ce, ba ta yau ba.', replayStop: 'Koma yau', replayDay: 'Ranar da ta wuce', play: 'Kunna', pause: 'Dakata',
  warnTitle: 'Faɗakar da marasa intanet', warnText: 'Aika daga wayarka. SMS na isa ƙananan wayoyi.', msgLang: 'Harshen saƙo', message: 'Saƙo', sms: 'Aika SMS', whatsapp: 'Aika ta WhatsApp', listen: 'Karanta da murya', stop: 'Tsaya', copy: 'Kwafi', copied: 'An kwafa', noVoice: 'Wannan waya ba ta da muryar wannan harshe. Karanta saƙon da kanka.', cantSend: 'Babu sakamakon da za a aika tukuna.',
  reportTitle: 'Ina ruwa ya kai a wurinka?', dry: 'Babu ruwa', ankle: 'Idon sawu', knee: 'Gwiwa', waist: 'Kugu', above: 'Sama da kugu', chooseLevel: 'Fara zaɓar inda ruwa ya kai.',   repTitle: 'Ba da rahoton ambaliya', repText: 'Kowa na iya ba da rahoto daga kowane gari ko ƙauye. Duk masu amfani da FloodSabi za su gani. Kada ku sa suna ko lambar waya.', repPlace: 'Gari ko ƙauye', repPlaceHint: 'Ba ya cikin jerin? Rubuta sunan duk da haka.', repState: 'Jiha', repChoose: 'Zaɓi jiha', repWhere: 'Titi, kasuwa ko gada (idan ana so)', repSend: 'Aika rahoto', repSending: 'Ana aikawa…',
  repSent: 'An aika rahoto. Mun gode.', repQueued: 'Babu intanet. An ajiye rahoton a wayar nan, za a aika idan intanet ta dawo kuma manhajar na buɗe.', repWaiting: 'Yana jiran aikawa', repNeedPlace: 'Rubuta sunan gari ko ƙauye.', repNeedState: 'Zaɓi jiha.', repBadText: 'Cire adireshin yanar gizo da lambobin waya, ka sake aikawa.', repTooMany: 'Rahotanni sun yi yawa daga nan. Sake gwadawa bayan awa ɗaya.', repFailed: 'Ba a aika rahoton ba. Sake gwadawa.', repNoStore: 'Ba a shirya rahotannin kowa ba tukuna. Aika ta SMS.', repAlsoSms: 'Aika ta SMS kuma',
  recentTitle: 'Sabbin rahotannin ambaliya', recentNote: 'Mazauna wurin ne suka aika a awa 48 da suka wuce. Hukuma ba ta tabbatar ba.', recentNone: 'Babu rahoton ambaliya a awa 48 da suka wuce.', recentFail: 'Rahotanni ba su zo ba.', seeMap: 'Duba a taswira', offMap: 'Ba ya kan taswira', nearReports: 'Rahotannin ambaliya kusa da kai a awa 48 da suka wuce', seeReports: 'Duba rahotanni', resident: 'Rahoton mazaunin wurin', allStates: 'Duk jihohi',
  safeTitle: 'Abin da za a yi', callTitle: 'Nemi taimako yanzu', call112: 'Kira 112', call112b: 'Layin gaggawa na ƙasa', callNema: 'Kira NEMA', callNemab: 'Taimakon ambaliya da bala\'i', before: 'Kafin ruwa ya zo', during: 'Lokacin da ruwa ke ƙaruwa', after: 'Bayan ambaliya',
  beforeList: ['Ku san tudu mafi kusa da hanyar zuwa can.', 'Ku sa takardu, magani da waya a jaka da ruwa ba ya shiga.', 'Ku ajiye ruwa mai tsafta da busasshen abinci.', 'Ku yarda wa zai taimaki yara, tsofaffi da marasa lafiya.'],
  duringList: ['Ku fita da wuri. Kada ku jira ruwa ya shiga gida.', 'Kada ku taɓa tafiya ko tuƙi cikin ruwa mai gudu.', 'Ku kashe wutar lantarki idan za ku iya ba tare da taɓa ruwa ba.', 'Ku nisanci wayoyin lantarki da suka faɗi.'],
  afterList: ['Ku koma sai hukuma ta ce babu haɗari.', 'Ku tafasa ruwa kafin sha.', 'Ku zubar da abincin da ruwan ambaliya ya taɓa.', 'Ku kula da macizai da yankakkun wayoyi.'],
  limits: 'FloodSabi jagora ne na farko, ba gargaɗin hukuma ba ne. Ku bi umarnin NIHSA, NEMA da hukumomin yankinku.', install: 'Saka a wayar nan', dataBy: 'Bayanan kogi da ruwan sama: Open-Meteo, GloFAS (Copernicus).',
  sAlert: 'AMBALIYA', sLow: 'Binciken ambaliya', sPractice: 'GWAJI NE KAWAI, BA GARGAƊIN GASKIYA BA.', sCheck: 'Ku bi umarnin hukuma. Gaggawa: 112', sReport: 'RAHOTON RUWA', sLevel: 'Inda ruwa ya kai', sAt: 'a',
  heatTitle: 'Zafi, kwanaki 7 masu zuwa', heatOk: 'Zafi na yau da kullum', heatCaution: 'A kula', heatDanger: 'Haɗari', heatExtreme: 'Zafi mai tsanani', heatUnknown: 'Ba mu sani ba',
  heatOkText: 'Ba a hasashen zafi mai haɗari ba. Duk da haka ku sha ruwa da rana.',
  heatCautionText: 'Kwanaki masu zafi na zuwa. Aiki mai tsawo a rana na iya gajiyar da mutane da sa su rashin lafiya.',
  heatDangerText: 'Ana hasashen zafi mai haɗari. Bugun zafi na iya faruwa, musamman ga jarirai, tsofaffi da marasa lafiya.',
  heatExtremeText: 'Ana hasashen zafi mai tsanani. Bugun zafi na iya faruwa idan babu inuwa da ruwa.',
  heatUnknownText: 'Bayanan zafi ba su zo ba, don haka ba za mu iya faɗin yadda zafin zai kasance ba.',
  heatPeak: 'Zai ji kamar har', heatAir: 'iska', heatOn: 'ranar', heatTips: 'Abin da za a yi',
  heatList: ['Ku riƙa shan ruwa, ko kafin ku ji ƙishirwa.', 'Ku zauna a inuwa daga ƙarfe 12 zuwa 4 na rana. Ku yi aiki mai wuya da safe ko da yamma.', 'Ku duba jarirai, tsofaffi, mata masu ciki da marasa lafiya kowace rana.', 'Kada ku bar yaro ko dabba a cikin mota a rufe.', 'Ku sa tufafi masu sauƙi da faɗi, ku rufe kanku a waje.', 'Fata mai zafi da bushewa, ruɗewa ko suma na iya zama bugun zafi: ku kai mutumin inuwa, ku sanyaya shi da ruwa, ku kira 112.'],
  heatNote: 'Matakan zafi sun dogara ne kan yadda zafin yake ji. Ƙimominmu ne na farko, ba gargaɗin hukuma ba.',
  ensoTitle: 'Yanayin teku', ensoIndex: 'Ma\'aunin teku na NOAA',
  elnino: 'El Niño', elninoStrong: 'El Niño mai ƙarfi', lanina: 'La Niña', laninaStrong: 'La Niña mai ƙarfi', neutral: 'Daidai',
  elninoText: 'Shekarun El Niño sukan kawo ƙarancin ruwan sama da ƙarin zafi a wasu sassan Najeriya, musamman a arewa.',
  laninaText: 'Shekarun La Niña sukan kawo ƙarin ruwan sama a wasu sassan Najeriya, wanda zai iya ƙara haɗarin ambaliya.',
  neutralText: 'Babu El Niño ko La Niña a yanzu.',
  ensoNote: 'Wannan yanayi ne na duniya baki ɗaya, ba hasashe ne na garinku ba.',
  heatSafe: 'Lokacin zafi mai tsanani', heatData: 'Ma\'aunin teku: NOAA.',
};

export const STRINGS = { en, pcm, ha };

export function formatDay(date, lang, withYear = false) {
  const s = STRINGS[lang];
  const d = new Date(`${date}T12:00:00Z`);
  const out = `${s.days[d.getUTCDay()]} ${d.getUTCDate()} ${s.months[d.getUTCMonth()]}`;
  return withYear ? `${out} ${d.getUTCFullYear()}` : out;
}

export const textFor = (result, s) => (result.level === 'low' && result.rainOnly ? s.lowRainText : s[`${result.level}Text`]);

// One short message for SMS, WhatsApp, reading aloud and the daily alert script.
export function alertMessage({ place, result, lang, practice = false }) {
  const s = STRINGS[lang];
  const parts = [];
  if (practice) parts.push(s.sPractice);
  parts.push(`${result.level === 'low' ? s.sLow : s.sAlert} - ${place.name}: ${s[result.level]}.`);
  if (result.startDay) {
    let when = `${s.from} ${formatDay(result.startDay.date, lang, practice)}`;
    if (result.peakDay && result.peakDay.date !== result.startDay.date) {
      when += `, ${s.highest} ${formatDay(result.peakDay.date, lang)}`;
    }
    parts.push(`${when}.`);
  }
  parts.push(textFor(result, s), s.sCheck);
  return parts.join(' ');
}
