import { cityPlaces } from './gotham-sites.ts'
import { threeIslandsLayout as layout, island, walkDistance } from './three-islands-layout.ts'
import { type Id, wild, old, isolated, rail, type Point, view } from './data.ts'
import { sculpt, onCampus, parkRow } from './scale.ts'
export type Place = {
  id: string
  name: string
  x: number
  y: number
  h: number
  area: string
  note: string
  source: string
  sources: Origin[]
  eraStyle: string
  modelNote: string
  lore: string
  aliases: string
  model: string
  kind: 'site' | 'district' | 'water' | 'route'
  accuracy: 'invented' | 'approximate'
}
// Silhouette heights for the screen-specific meshes, including roof ornaments.
const heights: Partial<Record<Id, Record<string, number>>> = {
  modern: { arkham: 72, manor: 58, blackgate: 67, airport: 20, church: 55, clock: 48 },
  asylum: { arkham: 84, intensive: 65, prison: 45, medical: 45, gate: 36 },
  city: { wonder: 173, museum: 46, court: 49, mill: 66 },
  knight: { wayne: 171, clock: 92, ace: 66, panessa: 45 },
  begins: { wayne: 149, arkham: 46 },
  'dark-knight': { wayne: 140 },
  rises: { wayne: 131, manor: 43 },
}
function islandPlaces(): Place[] {
  const catalogue = places('modern')
  const result: Place[] = []
  function add(
    id: string,
    name: string,
    [x, y]: Point,
    h: number,
    area: string,
    note: string,
    kind: Place['kind'] = 'site',
  ) {
    const original = catalogue.find((p) => p.id === id)
    result.push({
      sources: [],
      eraStyle: '',
      lore: '',
      aliases: '',
      source: 'Atlas invention',
      accuracy: 'invented',
      model: id,
      ...original,
      id,
      name,
      x,
      y,
      h,
      area,
      note,
      kind,
      modelNote: note,
    })
  }
  for (const b of layout.buildings) {
    const region = island(b.island)
    const original = catalogue.find((p) => p.id === b.id)
    add(
      b.id,
      b.name,
      b.center,
      b.height + (b.island === 'arkham' ? layout.bluff.ground : region.elevation),
      region.name,
      b.id === 'arkham'
        ? 'The mansion overlooks the glasshouse, cemetery and ferry stair.'
        : (original?.note ?? b.name + ' faces the pedestrian paths of ' + region.name + '.'),
    )
    if (original && original.name !== b.name) result.at(-1)!.aliases += ' ' + original.name
  }
  for (const s of layout.waterfront) add(s.id, s.name, s.center, s.floor + s.height, 'Gotham Harbor', s.note)
  add(
    'alley',
    'Crime Alley',
    layout.anchors.alley,
    0.5,
    'Park Row',
    'A narrow passage runs between the Monarch and Leslie’s clinic.',
  )
  add(
    'park',
    'Robinson Park',
    layout.anchors.park,
    0.5,
    'Park Row',
    'A footbridge crosses the pond on the way to Gotham Central.',
    'district',
  )
  add(
    'cemetery',
    'Arkham Cemetery',
    layout.anchors.cemetery,
    2.6,
    'Arkham Bluffs',
    'Rows of headstones overlook the ferry landing.',
  )
  add(
    'arkham-landing',
    'Arkham Landing',
    layout.ferry.landings[1],
    0.5,
    'Arkham Bluffs',
    'The cliff stair climbs from the ferry to the gatehouse.',
  )
  add(
    'copper',
    'Copper Line',
    layout.rail.stop,
    1.6,
    'Midtown',
    'Four cars circle Midtown through Gotham Central.',
    'route',
  )
  add(
    'ferry',
    'Arkham Ferry',
    layout.ferry.points[1],
    0.3,
    'Gotham Harbor',
    'Follow the boat between Old Gotham and Arkham Bluffs.',
    'route',
  )
  for (const boat of layout.boats) {
    add(boat.id, boat.name, boat.points[0], .7, 'Gotham Harbor', 'Follow ' + boat.name + ' on its harbor circuit.', 'route')
    result.at(-1)!.aliases = 'boat ship water traffic'
  }
  const [nearQuay, farQuay] = layout.crossings[0].points
  add(
    layout.walk.id,
    layout.walk.name,
    [(nearQuay[0] + farQuay[0]) / 2, (nearQuay[1] + farQuay[1]) / 2],
    0.55,
    'Park Row',
    Math.round(walkDistance()) + ' m from the Monarch through Robinson Park to Gotham Central.',
    'route',
  )
  return result
}
export function places(v: Id): Place[] {
  if (v === 'greater-gotham') return cityPlaces(islandPlaces())
  if(v==='three-islands')return islandPlaces()
  const list: Place[] = [],
    title = view(v)[1]
  function add(
    id: string,
    name: string,
    x: number,
    y: number,
    h: number,
    area: string,
    note: string,
    source: string = title,
    aliases = '',
    model = id,
    kind: Place['kind'] = 'site',
  ) {
    if (v === 'asylum') [x, y] = onCampus(x, y)
    if (id === 'alley' || id === 'clinic') [x, y] = parkRow(x - 695, y - 675)
    const credit = v === 'modern' ? modernCredits[id] : undefined
    list.push({
      sources: credit?.sources ?? (v === 'modern' ? [atlas] : []),
      eraStyle: credit?.eraStyle ?? (v === 'modern' ? originals[id] : title),
      modelNote: credit?.modelNote ?? note,
      lore: credit?.lore ?? '',
      id,
      name,
      x,
      y,
      h: (heights[v]?.[id] ?? h) * sculpt,
      area,
      note,
      source,
      aliases,
      model,
      kind,
      accuracy: 'invented',
    })
  }
  const area = (id: string, name: string, x: number, y: number, note: string) =>
    add(id, name, x, y, 0, 'Gotham', note, title, '', '', 'district')
  if (v === 'asylum') {
    add(
      'arkham',
      'Arkham Mansion',
      649,
      560,
      80,
      'East court',
      'A tall clock and four slate gables face the old exercise yard. The mansion anchors the eastern grounds.',
      'Arkham Asylum · 2009',
      'asylum estate',
      'manor',
    )
    add(
      'glass',
      'Botanical Gardens',
      641,
      692,
      45,
      'East court',
      'Condensation clouds the ribs of the glasshouse. The island gardens belong to the treatment campus.',
    )
    add(
      'intensive',
      'Intensive Treatment',
      494,
      422,
      36,
      'North gate',
      'A clock looks down on the intake court. The treatment block guards the northern bluff.',
      title,
      '',
      'arkham',
    )
    add(
      'prison',
      'Penitentiary',
      370,
      512,
      22,
      'West court',
      'High corner posts watch the enclosed yard. This is the secure wing of the island.',
      title,
      '',
      'blackgate',
    )
    add(
      'medical',
      'Medical Facility',
      357,
      674,
      27,
      'West court',
      'A bright cross marks the infirmary inside the walls.',
      title,
      'hospital',
      'clinic',
    )
    add(
      'gate',
      'Island Gatehouse',
      509,
      807,
      19,
      'South landing',
      'Iron grates beside the gate mark service tunnels beneath the approach.',
      title,
      'dock',
      'clock',
    )
    return list
  }
  add(
    'harbor',
    'Gotham Harbor',
    v === 'knight' ? 851 : 537,
    1055,
    0,
    'The bay',
    'The southern islands leave a broad shipping lane. A small number of bridges isolates the city in No Man’s Land.',
    'Eliot R. Brown · map story',
    'bay',
    '',
    'water',
  )
  if (wild(v)) {
    add(
      'valley',
      'Reservoir valley',
      452,
      538,
      0,
      'Interior',
      'A stream winds through the hollow that will hold Robinson Park’s reservoir. Its course is conjectural.',
      'Atlas reconstruction',
      'park',
      '',
      'district',
    )
    add(
      'miagani',
      'Miagani headland',
      376,
      658,
      0,
      'Tidal woods',
      'A path ends above the reeds. The Miagani are a fictional people in the comics, named in Batman: The Cult and revisited in The Return of Bruce Wayne.',
      'DC · A Brief History of Gotham City',
      'forest',
      '',
      'district',
    )
    if (v === 'rotterdam')
      add(
        'landing',
        'New Rotterdam',
        566,
        694,
        12,
        'South inlet',
        'A skiff turns beneath the timber jetty. DC dates the Dutch landing to 1609. The comics describe earlier Miagani habitation.',
        'DC · A Brief History of Gotham City',
        'boat jetty',
      )
    return list
  }
  const isCity = v === 'city',
    kn = v === 'knight',
    past = old(v)
  if (!kn && !isCity) {
    add(
      'manor',
      'Wayne Manor',
      v === 'modern' ? 761 : 735,
      v === 'modern' ? 127 : 80,
      36,
      'Bristol',
      v === 'rises'
        ? 'Four domed turrets flank a raised central hall above a snow-covered terrace.'
        : v === 'begins'
          ? 'Crenellated towers and clustered chimneys flank the portico of this country house.'
          : v === 'modern'
            ? 'The gated drive climbs past the family cemetery to a slate-roofed house. A waterfall spills beneath the east garden.'
            : 'The bent drive hides two chimneys until its last turn. The Wayne estate keeps its distance from the city.',
      v === 'begins' || v === 'rises' ? title : 'Comics · Wayne estate',
      'bristol mansion',
    )
    add(
      'arkham',
      'Arkham Asylum',
      v === 'begins' ? 203 : v === 'modern' ? 349 : 348,
      v === 'begins' ? 552 : v === 'modern' ? 185 : 99,
      36,
      v === 'begins' ? 'The Narrows' : v === 'modern' ? 'Arkham Island' : 'North ridge',
      v === 'begins'
        ? 'A narrow platform runs beside the hospital wall. In this film Arkham sits in the Narrows.'
        : v === 'modern'
          ? 'A clock spire rises between the medical wing and the penitentiary. Follow the fountain court to the glasshouse and ferry gate.'
          : 'A clock separates the exercise courts from the glasshouse. Other versions move the institution across the river.',
      v === 'begins'
        ? title
        : v === 'modern'
          ? 'Arkham Asylum · Comics · BTAS'
          : 'Comics · interpretive siting',
      v === 'modern'
        ? 'arkham island mansion medical penitentiary intensive treatment botanical gardens cemetery hospital sanatorium'
        : 'hospital sanatorium',
    )
    add(
      'power',
      'Somerset Power',
      97,
      605,
      30,
      'West shore',
      'Two ivory flues overlook the river. The boilers supply the western approaches in this model.',
      'Atlas invention',
      'power station',
      'ace',
    )
    area(
      'bristol',
      'Bristol',
      672,
      87,
      'A wall and dark woods separate the Wayne estate from the last bend in the drive.',
    )
    area(
      'quarry',
      'Quarry Hill',
      128,
      174,
      'The airport approach cuts diagonally through the hillside. Short lanes turn toward the older stone road.',
    )
    area(
      'ridge',
      'North Ridge',
      284,
      63,
      'Two-storey houses and small gardens follow the escarpment west of Arkham.',
    )
    area(
      'halyard',
      'Halyard',
      14,
      916,
      'Freight sheds look across the water at the open harbor below South Ferry.',
    )
    area(
      'millbrook',
      'Millbrook',
      7,
      712,
      'The last row of pitched roofs marks the western edge of the foundry district.',
    )
    area(
      'crestwood',
      'Crestwood',
      269,
      139,
      'Red roofs climb toward the ridge road. The last brick row stops short of the asylum grounds.',
    )
    area(
      'bristol-landing',
      'Bristol Landing',
      550,
      111,
      'The old survey turns at the water. Its little residential blocks face Gotham Heights across the channel.',
    )
    area(
      'westbank',
      'Westbank',
      79,
      646,
      'Long sheds and stacks fill the strip between Somerset Power and the ferry road.',
    )
    area(
      'south-ferry',
      'South Ferry',
      68,
      806,
      'An angled grid of row houses meets the iron bridge from Chinatown.',
    )
    area(
      'north-point',
      'North Point',
      341,
      297,
      'Mill Street runs through short brick blocks on the western tip of the north island.',
    )
    area(
      'upper-east',
      'Uptown',
      619,
      277,
      'Stone apartments face the broad avenue between the university and the amusement pier.',
    )
    area(
      'somerset',
      'Somerset',
      98,
      383,
      'Short rows follow the bend of the mainland shore across from Gotham Heights.',
    )
    add(
      'uni',
      'Gotham University',
      466,
      286,
      31,
      'Gotham Heights',
      'Copper roofs surround a lawn. The little observatory sits at the far corner of the quad.',
      'Comics · Gotham University',
      'campus uptown heights',
    )
    if (!past)
      add(
        'airport',
        'Somerset Airfield',
        75,
        243,
        12,
        'Mainland',
        'A striped runway stops short of the power district. Flights approach from the estuary.',
        'Atlas invention',
        'airport',
      )
  }
  if (v === 'begins')
    area(
      'narrows',
      'The Narrows',
      210,
      594,
      'Overhead service pipes and narrow walkways hang between the hospital and the river.',
    )
  if (!kn)
    add(
      'mile',
      isCity ? 'Flooded Amusement Mile' : 'Amusement Mile',
      750,
      331,
      55,
      'East pier',
      isCity
        ? 'Water has reached the foot of the silent wheel. Flooding cuts the pleasure district off from the wall.'
        : 'Hanging gondolas stay upright as the wheel turns. The pier marks the edge of the amusement district.',
      title,
      'ferris wheel funfair',
    )
  add(
    'park',
    isCity ? 'Flooded quarter' : kn ? 'Botanical Grounds' : 'Robinson Park',
    445,
    540,
    0,
    'Middle island',
    isCity
      ? 'Submerged roofs break the surface beside the restricted perimeter.'
      : v === 'nml'
        ? 'Bright rows of crops replace the central lawn during the blockade.'
        : 'Two footbridges cross the reservoir paths. The long valley survives the changing street grids.',
    'Comics · Robinson Park',
    'reservoir',
    '',
    'district',
  )
  if (!isCity)
    add(
      'stage',
      'The Bandshell',
      417,
      603,
      11,
      'Robinson Park',
      'Three stepped arches face the lawn. Summer concerts are an invention of this atlas.',
      'Atlas invention',
      'concert music',
    )
  if (isCity) {
    add(
      'wonder',
      'Wonder Tower',
      534,
      557,
      157,
      'Restricted center',
      'A circular lookout rises above the enclosure. Surveillance beams rake the wall promenade.',
    )
    add(
      'museum',
      'The Museum',
      328,
      647,
      32,
      'Bowery',
      'The Iceberg Lounge occupies the museum interior. Look for the blue dome over the entrance.',
      title,
      'iceberg lounge',
      'hall',
    )
    add(
      'court',
      'Park Row Courthouse',
      659,
      622,
      31,
      'Park Row',
      'Broad stone steps open onto the walled district’s eastern court.',
    )
    add(
      'mill',
      'Steel Mill',
      659,
      881,
      44,
      'Industrial district',
      'Orange sparks rise between twin flues at the industrial edge.',
      title,
      'factory',
      'ace',
    )
  } else {
    if (!past)
      add(
        'wayne',
        v === 'beyond' ? 'Wayne-Powers' : 'Wayne Tower',
        620,
        535,
        v === 'modern' ? 163 : 146,
        'Diamond District',
        v === 'modern'
          ? 'Limestone piers rise from the bronze entrance canopy to a stepped copper crown.'
          : v === 'begins'
          ? 'A clock sits between the limestone ribs. The elevated railway arrives under a steel canopy on the west flank.'
          : v === 'dark-knight'
            ? 'A deep blue curtain wall rises above the riverside. Look south for the twin scalloped parking towers.'
            : v === 'rises'
              ? 'Dark bronze terraces step back above the snow. Brass mullions catch the winter light.'
              : kn
                ? 'Pale flying braces flank a luminous crown. The tower dominates the old streets of Miagani.'
                : 'Brass ribs climb past three narrowing terraces. ' +
                  (v === 'beyond'
                    ? 'Rebirth introduces the combined corporation.'
                    : 'The Wayne name links this skyline to the city’s founding families.'),
        v === 'beyond'
          ? 'Batman Beyond · Rebirth'
          : kn || ['begins', 'dark-knight', 'rises'].includes(v)
            ? title
            : 'Gates of Gotham',
        'midtown diamond tower',
      )
    else
      add(
        'commerce',
        'Merchants’ Exchange',
        620,
        535,
        20,
        'Commercial quarter',
        'A trading block stands on the future tower parcel. The Wayne, Kane, Elliot and Cobblepot families figure in civic history.',
        'Gates of Gotham',
        'future wayne',
        'court',
      )
    if (!kn)
      add(
        'hall',
        'City Hall',
        492,
        841,
        39,
        'Old Gotham',
        'A green dome looks over a crooked approach. The civic square borrows its form from the city’s grand public works.',
        'Gates of Gotham',
        'civic government',
      )
    add(
      'court',
      v === 'rises' ? 'Stock Exchange' : 'County Courthouse',
      403,
      815,
      26,
      'Old Gotham',
      'Wide stairs lead to a portico above the square. The stone frontage signals the wealth of the old district.',
      title,
      'court',
    )
    add(
      'church',
      'Gotham Cathedral',
      546,
      897,
      53,
      'Old Gotham',
      'Two needle spires rise over the warehouses. The nave follows a much older lane.',
      'Comics · Old Gotham',
      'church',
    )
    add(
      'clock',
      'Clock Tower',
      kn ? 389 : 390,
      kn ? 336 : 887,
      kn ? 82 : 42,
      kn ? 'Bleake' : 'The Cauldron',
      'A freestanding clock watches the freight sidings. Its face points toward the old market.',
      'Comics · Clock Tower',
      'time',
    )
    if (!past)
      add(
        'gcpd',
        'GCPD',
        kn ? 483 : 551,
        kn ? 307 : 813,
        38,
        kn ? 'Bleake' : 'Civic district',
        v === 'year-one'
          ? 'The lamp passes over rusted fire escapes. Year One follows corruption inside this department.'
          : 'A revolving lens sits beside the roof tank. The beam pattern is original to this atlas.',
        title,
        'police headquarters beacon searchlight',
      )
    if (!past)
      add(
        'ace',
        'ACE Chemicals',
        kn ? 854 : 689,
        kn ? 854 : 896,
        47,
        'Industrial shore',
        'Ivory stacks frame a green plume. The plant stands on ' +
          (kn ? 'an outlying site linked to Founders’ Island.' : 'a fictional Burnley parcel.'),
        title,
        'chemical factory',
      )
    add(
      'blackgate',
      'Blackgate',
      682,
      1082,
      21,
      'Harbor island',
      v === 'modern'
        ? 'Four watchtowers guard the catwalks between tiered cell blocks. A single pier leads to the sally port.'
        : 'Four towers ring a low prison. A single landing faces the open harbor.',
      'Comics · Blackgate',
      'prison island',
    )
    add(
      'yards',
      'Tricorner Yards',
      302,
      987,
      32,
      'Southwest docks',
      'A lattice crane leans over the dry dock. The atlas brings tall ships up the western channel.',
      'Atlas reconstruction',
      'shipyard tall ship docks',
    )
  }
  if (past) {
    add(
      'works',
      'Park Row workshops',
      695,
      675,
      13,
      'Future Monarch site',
      'Repair shops face the bend where the theater will later stand. This block is conjectural.',
      'Atlas reconstruction',
      'future theater',
    )
    add(
      'span',
      v === 'gaslight' ? 'Gasworks Bridge' : 'Unfinished crossing',
      601,
      736,
      36,
      'South channel',
      v === 'gaslight'
        ? 'Gas lamps trace a completed span in this alternate Victorian city.'
        : 'The derrick lifts an iron truss. The Gate brothers and Cyrus Pinkney belong to Gotham’s stories of civic construction.',
      'Gates of Gotham · civic lore',
      'bridge crane',
      '',
    )
  } else {
    add(
      'monarch',
      'Monarch Theatre',
      695,
      675,
      26,
      'Park Row',
      v === '1961'
        ? 'The blade sign lights letter by letter. Private investigator Slam Bradley takes the Wayne family case in this 1961 story.'
        : v === 'modern'
          ? 'A brass fan crowns the lit marquee above the ticket booth. The Wayne family’s last night at the movies shadows this block.'
          : 'A striped canopy shelters a single ticket booth. The Wayne family’s last night at the movies shadows this block.',
      v === '1961' ? 'Gotham City: Year One' : 'Comics · Park Row',
      'theater cinema midnight screening',
    )
    add(
      'alley',
      'Crime Alley',
      711,
      676,
      0,
      'Park Row',
      'The light beside the clinic stays on after the theater goes dark. Leslie Thompkins comforted Bruce Wayne here after his parents died.',
      'Detective Comics #457',
      'passage east end',
      '',
    )
    add(
      'clinic',
      'Thompkins Clinic',
      727,
      675,
      19,
      'Park Row',
      'Look for the lamp beside the service stair. ' +
        (v === 'btas'
          ? 'Appointment in Crime Alley follows Leslie Thompkins on Park Row.'
          : 'Leslie Thompkins cares for the people of Park Row.'),
      v === 'btas' ? 'Appointment in Crime Alley' : 'Detective Comics #457',
      'leslie hospital',
    )
  }
  if (rail(v)) {
    add(
      'station',
      'Gotham Central',
      593,
      605,
      24,
      'Midtown',
      v === 'modern'
        ? 'A brick concourse and elevated passage lead to the Copper Line under a ribbed barrel vault.'
        : 'A ribbed train shed opens toward the Copper Line. The route is an invented link to Uptown.',
      'Atlas transit',
      'rail terminal train',
    )
    for (let [id, name, x, y] of [
      ['copper', 'Copper Line', 529, 738],
      ['jade', 'Jade Line', 675, 641],
    ] as const)
      add(
        id,
        name,
        x,
        y,
        9,
        'Transit',
        id === 'jade'
          ? 'Green roofs loop from the Bowery to the eastern pier. The return runs along the northern shore.'
          : 'Copper roofs climb from Tricorner toward Uptown and loop back through the western blocks.',
        'Atlas transit',
        'train rail',
        '',
        'route',
      )
  }
  if (!isolated(v) && !isCity && !kn)
    add(
      'ferry',
      past ? 'Steam ferry' : 'Harbor loop',
      805,
      790,
      0,
      'Harbor transit',
      'Follow the V of foam past the pier. The service follows an invented shipping channel.',
      'Atlas transit',
      'boat ship ferry',
      '',
      'route',
    )
  if (v === 'modern') {
    add(
      'lady',
      'Lady of Gotham',
      609,
      1028,
      96,
      'Gotham Harbor',
      'An oxidized figure holds a torch and a pair of scales above an isolated rock in the bay.',
      'Comics · Batman Forever',
      'statue justice torch',
    )
    add(
      'offer',
      'Final Offer',
      660,
      1006,
      34,
      'Gotham Harbor',
      'A double row of warm deck lights traces this anchored casino ship between the city and Blackgate.',
      'Arkham Origins',
      'riverboat casino ship',
    )
    add(
      'lighthouse',
      'Harbor Lighthouse',
      753,
      1060,
      68,
      'Gotham Harbor',
      'A gold light sweeps the eastern approach from a striped stone tower on a rocky point.',
      'Atlas harbor design',
      'beacon',
    )
    add(
      'swamp',
      'Slaughter Swamp',
      25,
      88,
      19,
      'Western rim',
      'Mist threads the twisted branches around a weathered shack on the tidal pools.',
      'Comics · Solomon Grundy',
      'marsh shack',
    )
    add(
      'gazette',
      'Gotham Gazette',
      594,
      529,
      109,
      'Diamond District',
      'Bronze meridians trace the illuminated globe above the newspaper’s limestone offices.',
      'Batman (1989) · Comics',
      'globe tower newspaper',
    )
    add(
      'royal',
      'Gotham Royal Hotel',
      635,
      554,
      56,
      'Diamond District',
      'Strings of bulbs cross a garden terrace tucked between the two terracotta wings.',
      'Arkham Origins · Comics',
      'grand hotel',
    )
    add(
      'shreck',
      'Shreck’s Department Store',
      571,
      547,
      37,
      'Diamond District',
      'A staircase of bronze canopies lights the shop windows beneath a fan of masonry ribs.',
      'Batman Returns (1992)',
      'shreck store shopping',
    )
    add(
      'arena',
      'Gotham Square Garden',
      532,
      303,
      31,
      'Gotham Heights',
      'A glowing ring runs around the ribbed roof of this indoor arena. The stadium to the east is open to the sky.',
      'The Batman (2022) · Comics',
      'knightsdome arena',
    )
    add(
      'iceberg',
      'The Iceberg Lounge',
      302,
      569,
      31,
      'The Bowery',
      'Warm bulbs mark the entrance below a fan of cold blue glass. This club has its own address west of the museum.',
      'The Batman (2022) · BTAS · Arkham',
      'nightclub penguin',
    )
    add(
      'gothcorp',
      'GothCorp',
      572,
      617,
      79,
      'Midtown',
      'Cold bands of laboratory windows rise to a bank of rooftop condensers.',
      'BTAS · Comics',
      'cryo biotech',
    )
    add(
      'stagg',
      'Stagg Enterprises',
      581,
      468,
      94,
      'Diamond District',
      'Offset research floors project beyond the structural spine. A red beacon marks the upper lab.',
      'Arkham Knight · Comics',
      'research laboratory',
    )
    add(
      'bank',
      'Gotham Bank',
      665,
      499,
      25,
      'Diamond District',
      'Two long stone wings flank the recessed doors of the banking hall.',
      'The Dark Knight (2008)',
      'vault',
    )
    add(
      'exchange',
      'Stock Exchange',
      503,
      821,
      25,
      'Old Gotham',
      'A high pediment spans the trading hall above seven broad limestone steps.',
      'The Dark Knight Rises (2012)',
      'finance',
    )
    add(
      'museum',
      'Gotham Museum of Antiquities',
      349,
      588,
      37,
      'The Bowery',
      'A blue dome crowns the main collection. Arched skylights light the Flugelheim wing to the east.',
      'Arkham City · Batman (1989)',
      'flugelheim antiquities',
    )
    add(
      'opera',
      'Gotham Opera House',
      514,
      862,
      32,
      'Old Gotham',
      'The curved copper auditorium rises behind a warm, arcaded entrance.',
      'BTAS · Comics',
      'theater',
    )
    add(
      'mill',
      'Sionis Steel Mill',
      669,
      834,
      53,
      'Burnley',
      'Pipe bridges feed the twin furnaces. Embers drift above the glowing gate.',
      'Arkham City · Arkham Origins',
      'steelworks foundry',
    )
    add(
      'panessa',
      'Panessa Studios',
      387,
      276,
      36,
      'North Point',
      'Three barrel-roofed soundstages share a roof sign and a white water tower.',
      'Arkham Knight',
      'film studio',
    )
    add(
      'conservatory',
      'Robinson Park Conservatory',
      468,
      588,
      27,
      'Robinson Park',
      'Verdigris ribs trace a glowing palm house between the reservoir and the playing fields.',
      'Comics · BTAS · Atlas garden',
      'glasshouse gardens',
    )
    add(
      'stadium',
      'Gotham Stadium',
      613,
      246,
      31,
      'Uptown',
      'The intact field lies below a ring of gold seating. Floodlights pick out the scoreboard at the east end.',
      'The Dark Knight Rises (2012)',
      'football sports',
    )
    add(
      'marina',
      'River Towers',
      560,
      690,
      65,
      'South riverfront',
      'Scalloped concrete decks wrap twin cylindrical cores on the approach to the river.',
      'The Dark Knight (2008)',
      'marina city twin parking',
    )
    add(
      'mercy',
      'Mercy Hospital',
      718,
      693,
      36,
      'Park Row',
      'A slate chapel and two ward buildings enclose the old orphanage court.',
      'The Batman (2022) · Comics',
      'gotham orphanage',
    )
    add(
      'elliot',
      'Elliot Memorial Hospital',
      695,
      602,
      34,
      'East End',
      'A rooftop helipad overlooks the illuminated ambulance entrance and stepped brick wards.',
      'Comics · Hush',
      'elliott hospital helipad',
    )
    add(
      'narrows',
      'The Narrows',
      304,
      604,
      26,
      'The Bowery',
      'Laundry lines and steam pipes cross a narrow court between crowded brick roofs.',
      'Batman Begins (2005)',
      'pipe bridge',
    )
    add(
      'crown',
      'Crown Point',
      760,
      704,
      19,
      'East waterfront',
      'Floodwater reaches the lowest steps of a patched tenement row behind the seawall.',
      'The Batman (2022) · The Penguin',
      'flood seawall',
    )
    add(
      'wonder-spire',
      'Wonder Tower',
      477,
      856,
      98,
      'Old Gotham',
      'A slim observation spire rises over the old quarter. A red light turns above its gallery.',
      'Arkham City',
      'observation tower',
    )
    add(
      'armory',
      'Gotham Armory',
      454,
      889,
      22,
      'Old Gotham',
      'Crenellated towers frame the iron gates of a floodlit parade court.',
      'Comics',
      'arsenal',
    )
    add(
      'market',
      'Chinatown Market Lanes',
      328,
      858,
      17,
      'Chinatown',
      'Red lanterns span a market alley where steam rises above the striped stalls.',
      'Comics · Arkham Knight',
      'lanterns',
    )
    for (const [id, name, x, y, note, credit] of [
      [
        'pioneers',
        'Pioneers’ Bridge',
        601,
        746,
        'Masonry portals support the long suspension cables above the south channel.',
        'Arkham Origins',
      ],
      [
        'sprang',
        'Sprang Bridge',
        365,
        421,
        'A riveted iron arch spans the water between Uptown and the central island.',
        'Comics',
      ],
      [
        'lift',
        'Bascule Bridge',
        332.5,
        751.5,
        'Striped gates stop traffic while the two leaves lift for the passing sailboat.',
        'Comics · Atlas engineering',
      ],
    ] as const)
      add(id, name, x, y, 0, 'Crossings', note, credit, 'bridge', '', 'site')
  }
  if (v === 'rises')
    add(
      'stadium',
      'Gotham Stadium',
      617,
      300,
      31,
      'Uptown',
      'A fissure cuts the field. Eight story years separate the winter blockade from The Dark Knight.',
    )
  if (v === 'dark-knight')
    add(
      'marina',
      'River Towers',
      646,
      691,
      82,
      'Riverside',
      'Scalloped concrete decks wrap two cylindrical cores on the riverfront.',
      title,
      'marina city twin parking',
      'marina',
    )
  if (v === 'begins')
    add(
      'metro',
      'Wayne railway',
      610,
      535,
      32,
      'The Narrows',
      'A blue train runs from the Narrows into the elevated terminal at Wayne Tower.',
      title,
      'monorail express',
      '',
      'route',
    )
  if (v === 'dark-knight')
    add(
      'bank',
      'Gotham Bank',
      671,
      483,
      34,
      'Business district',
      'The long stone wings of the bank flank a recessed entrance. Twin ferry slips lie beyond the office canyon.',
      title,
      'vault',
      'court',
    )
  if (kn) {
    add(
      'panessa',
      'Panessa Studios',
      623,
      289,
      24,
      'Bleake',
      'Low sound stages sit behind a roof sign. The streets are empty after the evacuation.',
      title,
      'film',
      'station',
    )
    area('bleake', 'Bleake', 434, 323, 'Low docks and police facilities occupy the north island.')
    area('founders', 'Founders’', 496, 893, 'Girders support a second street level over older masonry.')
    area('miagani', 'Miagani Island', 595, 603, 'Botanical grounds lead up to the monumental tower district.')
  } else {
    area(
      'west-end',
      'West End',
      313,
      513,
      'A diagonal avenue sweeps from the west bridge toward the north edge of the reservoir.',
    )
    area(
      'midtown',
      'Midtown',
      552,
      558,
      'The mixed office blocks turn on an older grid just west of the financial district.',
    )
    area(
      'cathedral-hill',
      'Cathedral Hill',
      498,
      967,
      'Steep roofs and corner towers follow the last terraces above the southern harbor.',
    )
    area(
      'industrial',
      'Industrial Waterfront',
      694,
      900,
      'Turning from Burnley, the streets widen into factory yards between the chimneys and the quays.',
    )
    if (!isCity)
      area(
        'tricorner',
        'Tricorner',
        312,
        1016,
        'Three long avenues meet the waterfront sheds. The crane above the yards is visible from the channel.',
      )
    area(
      'cauldron',
      'The Cauldron',
      364,
      919,
      'A low rail yard serves the lodging houses at the edge of the market.',
    )
    area(
      'east',
      'East End',
      737,
      589,
      'Shopfronts crowd the Jade Line before it turns north toward the amusement pier.',
    )
    area(
      'diamond',
      'Diamond District',
      635,
      483,
      'Small plots push the business quarter upward. The nearest terrace has brass ribs.',
    )
    area(
      'bowery',
      'The Bowery',
      323,
      631,
      'Patchwork roofs and repair shops follow a grid tilted toward the western channel.',
    )
    if (!isCity)
      area('uptown', 'Gotham Heights', 543, 322, 'Courtyard apartments line the broad avenues of Uptown.')
    area('old', 'Old Gotham', 490, 894, 'Crooked lanes close around the formal civic square.')
    area(
      'row',
      'Park Row',
      641,
      683,
      'The tight brick plots east of Midtown leave only narrow passages between shops.',
    )
    area(
      'chinatown',
      'Chinatown',
      315,
      859,
      'Striped market awnings face the old lodging houses across an angled lane.',
    )
    area(
      'burnley',
      'Burnley',
      683,
      835,
      'Freight sidings run past roof vents along the industrial waterfront.',
    )
    area(
      'otis',
      'Otisburg',
      368,
      700,
      'Freight sheds turn into lofts near the bent approach to the lift bridge.',
    )
  }
  if (v === 'modern') {
    add(
      'batcave',
      'Batcave',
      761,
      127,
      16,
      'Wayne Manor',
      'A waterfall screens the channel beneath the estate.',
      'Comics · BTAS · Nolan Trilogy · The Batman',
      'bat cave computer tunnel',
      '',
    )
    for (const [id, name, x, y, height, district, note, aliases, model, kind] of consolidated)
      add(id, name, x, y, height, district, note, 'Rebuilt Gotham', aliases, model, kind)
  }
  return list
}

export type Origin = {
  label: string
  kind: 'comic' | 'film' | 'tv' | 'game' | 'atlas'
  year?: string
}

function origin(kind: Origin['kind'], label: string, year?: string): Origin {
  return { kind, label, year }
}
const comics = origin('comic', 'DC Comics'),
  gates = origin('comic', 'Gates of Gotham'),
  detective = origin('comic', 'Detective Comics #457'),
  hush = origin('comic', 'Hush'),
  btas = origin('tv', 'Batman: The Animated Series', '1992'),
  gotham = origin('tv', 'Gotham', '2014'),
  penguin = origin('tv', 'The Penguin', '2024'),
  burton = origin('film', 'Batman', '1989'),
  returns = origin('film', 'Batman Returns', '1992'),
  forever = origin('film', 'Batman Forever', '1995'),
  begins = origin('film', 'Batman Begins', '2005'),
  dark = origin('film', 'The Dark Knight', '2008'),
  rises = origin('film', 'The Dark Knight Rises', '2012'),
  reeves = origin('film', 'The Batman', '2022'),
  asylum = origin('game', 'Arkham Asylum', '2009'),
  city = origin('game', 'Arkham City', '2011'),
  origins = origin('game', 'Arkham Origins', '2013'),
  blackgate = origin('game', 'Arkham Origins Blackgate', '2013'),
  knight = origin('game', 'Arkham Knight', '2015'),
  knights = origin('game', 'Gotham Knights', '2022'),
  atlas = origin('atlas', 'Gotham City in Clay')

// Building locations on Arkham Island follow the existing campus sculpture.
const consolidated: [string, string, number, number, number, string, string, string, string, Place['kind']?][] = [
  ['arkham-mansion', 'Arkham Mansion', 349, 184.4, 57, 'Arkham Island', 'The slate roof and central clock look over the asylum courtyard.', 'administration clock', ''],
  ['intensive', 'Intensive Treatment', 349, 177.9, 21, 'Arkham Island', 'The intake wing sits behind the north wall of the asylum.', 'intake', ''],
  ['medical', 'Medical Facility', 338, 182.3, 25, 'Arkham Island', 'A red cross marks the infirmary at the west court.', 'infirmary treatment hospital', ''],
  ['prison', 'Penitentiary', 360, 180.4, 23, 'Arkham Island', 'The east wing borders a separate fenced exercise yard.', 'prison ward', ''],
  ['glass', 'Arkham Botanical Gardens', 359.6, 190.32, 18, 'Arkham Island', 'A glasshouse sits beside the exercise court.', 'botanical gardens glasshouse botanical grounds', ''],
  ['gate', 'Island Gatehouse', 349, 195, 17, 'Arkham Island', 'Two low towers mark the path between the landing and the main courtyard.', 'arkham gate dock', ''],
  ['landing', 'New Rotterdam Landing', 566, 694, 16, 'Midtown Waterfront', 'Timber sheds and an old landing preserve the outline of Gotham’s first harbor settlement.', 'new rotterdam 1609 historic wharf', 'landing'],
  ['works', 'Park Row Workshops', 696, 659, 16, 'Park Row', 'Small iron shops, brick kilns and covered loading yards share a surviving workshop row.', 'gaslight ironworks foundry', 'works'],
  ['commerce', 'Merchants’ Exchange', 612, 562, 43, 'Diamond District', 'The old trading hall anchors an arcade of brass lamps and carved stone.', 'merchants exchange old trading hall gaslight', 'commerce'],
  ['gasworks', 'Gasworks Bridge', 643, 417, 10, 'North Channel', 'Iron trusses carry the crossing between Somerset and the center of the city.', 'gaslight bridge iron crossing', ''],
  ['bridgeworks', 'Pioneers’ Bridge Construction Yard', 610, 702, 17, 'Midtown Waterfront', 'A preserved lifting crane marks the old bridge works beside the Pioneers’ Bridge approach.', 'unfinished crossing bridge works', 'bridgeworks'],
  ['park-court', 'Park Row Courthouse', 638, 615, 49, 'Park Row', 'The former district courthouse has a sandstone portico and a small courtyard.', 'arkham city courthouse two face', 'park-court'],
  ['bowery-museum', 'Bowery Museum', 274, 671, 46, 'The Bowery', 'A separate exhibition hall preserves the Bowery museum’s tall entry and side galleries.', 'arkham city the museum iceberg', 'bowery-museum'],
  ['flooded-mile', 'Flooded Amusement Pier', 731, 350, 14, 'Amusement Mile', 'A half-submerged arcade and its high boardwalk sit alongside the working amusement district.', 'flooded amusement mile flooded quarter', 'flooded-mile'],
  ['wayne-powers', 'Wayne-Powers Research Annex', 642, 545, 108, 'Diamond District', 'A blue-glass tower with a raised transit gallery brings the future skyline to the edge of the district.', 'batman beyond wayne powers future', 'wayne-powers'],
  ['metro', 'Wayne railway', 610, 535, 32, 'The Narrows', 'The elevated blue line links the Narrows with the terminal beside Wayne Tower.', 'monorail express', '', 'route'],
  ['steam-ferry', 'Harbor Heritage Ferry', 435, 727, 3, 'Gotham Harbor', 'A steam ferry follows the route shown in Gotham’s earlier editions.', 'steam ferry harbor loop', '', 'route'],
  ['bleake', 'Bleake Waterfront', 695, 938, 0, 'Industrial Waterfront', 'Cut stone quays and lit warehouse fronts recall the southern waterfront of Arkham Knight.', 'bleake island arkham knight', '', 'district'],
  ['founders', 'Founders’ Promenade', 575, 481, 0, 'Midtown', 'A row of Art Deco towers and upper-level galleries follows the eastern promenade.', 'founders island arkham knight', '', 'district'],
  ['miagani', 'Miagani Quays', 384, 686, 0, 'Otisburg', 'Rail bridges and warehouses gather around the western quays.', 'miagani island headland arkham knight', '', 'district'],
]

// Credits describe the references for the design, including nearby architecture
// for districts. They do not establish canonical addresses or street names.
function profile(eraStyle: string, sources: Origin[], lore: string, modelNote?: string) {
  return { eraStyle, sources, lore, modelNote }
}
const modernCredits: Record<string, ReturnType<typeof profile>> = {
  ...Object.fromEntries(consolidated.map(([id, , , , , , note]) => {
    if (['arkham-mansion', 'intensive', 'medical', 'prison', 'glass', 'gate'].includes(id))
      return [id, profile('Gothic island campus', [asylum, atlas], note)]
    if (['park-court', 'bowery-museum', 'flooded-mile'].includes(id))
      return [id, profile('Weathered stone and iron', [city, atlas], note)]
    if (['bleake', 'founders', 'miagani'].includes(id))
      return [id, profile('Waterfront and elevated rail', [knight, atlas], note)]
    if (id === 'metro') return [id, profile('Elevated railway', [begins, atlas], note)]
    if (id === 'wayne-powers')
      return [id, profile('Stage-set futurism', [origin('tv', 'Batman Beyond', '1999'), atlas], note)]
    return [id, profile('Historic waterfront', [atlas], note)]
  })),

  batcave: profile(
    'Subterranean workshop',
    [comics, btas, begins, dark, rises, reeves],
    'Batman uses a hidden base for investigation and transport.',
    'The console, trophies and harbor tunnel share a chamber under Bristol.',
  ),
  wayne: profile(
    'Art Deco · 1930s',
    [gates, btas, begins, knight],
    'Wayne Tower represents the family’s place in Gotham’s skyline.',
    'Brass ribs frame three setbacks above a tree-lined plaza.',
  ),
  monarch: profile(
    'Movie palace · 1940s',
    [comics, btas, city],
    'The Waynes’ final night at the movies haunts Park Row.',
    'A striped marquee shelters a single ticket booth.',
  ),
  alley: profile(
    'Brick service lane · 1940s',
    [detective, btas],
    'Leslie Thompkins comforted Bruce here after his parents died.',
    'Candles mark the passage beside the Monarch stairs.',
  ),
  clinic: profile(
    'Neighborhood brickwork · 1940s',
    [detective, btas],
    'Leslie Thompkins cares for the people of Park Row.',
    'A service lamp lights the narrow gap beside the theater.',
  ),
  gcpd: profile(
    'Art Deco precinct · 1930s',
    [comics, btas, knight, gotham],
    'Gotham’s police use a rooftop signal to call Batman.',
    'The rotating lens shares the roof with a water tank.',
  ),
  hall: profile(
    'Beaux-Arts · 1900s',
    [gates, reeves],
    'City Hall is the seat of Gotham’s municipal government.',
    'A copper dome marks the crooked approach to the square.',
  ),
  court: profile(
    'Neoclassical · 1890s',
    [comics, city],
    'The Solomon Wayne Courthouse inspired this county court.',
    'Broad steps lead to a portico in Old Gotham.',
  ),
  church: profile(
    'Gothic Revival · 1890s',
    [burton, comics],
    'The cathedral towers over the finale of the 1989 film.',
  ),
  clock: profile(
    'Victorian Gothic · 1890s',
    [comics, knight, knights],
    'The Clock Tower is associated with Oracle’s operations.',
  ),
  arkham: profile(
    'Gothic Revival · 19th century',
    [asylum, btas, begins, gotham, comics],
    'Arkham houses some of Gotham’s most dangerous patients.',
    'A cliff island groups the mansion, wards and glasshouse around a fountain.',
  ),
  manor: profile(
    'Gothic Revival estate · 19th century',
    [comics, btas, begins, rises],
    'The Wayne family estate conceals the Batcave.',
    'A garden stream falls over the Bristol bluff beside the house.',
  ),
  ace: profile(
    'Industrial modernism · 1930s',
    [burton, btas, knight],
    'The chemical plant figures in several Joker origin stories.',
    'Twin ivory stacks vent green mist over Burnley.',
  ),
  blackgate: profile(
    'Brutalist prison · 1960s',
    [comics, origins, blackgate, rises],
    'Blackgate is Gotham’s high-security prison.',
    'Four towers overlook linked cell blocks and a single ferry pier.',
  ),
  yards: profile(
    'Steel shipyards · 1920s',
    [comics, knights, atlas],
    'Tricorner anchors Gotham’s working waterfront.',
  ),
  uni: profile(
    'Collegiate Gothic · 1890s',
    [comics, btas],
    'Gotham University is a center of academic life in the city.',
  ),
  mile: profile(
    'Seaside midway · 1920s',
    [comics, btas, city],
    'Amusement Mile is Gotham’s carnival district.',
  ),
  station: profile(
    'Iron and glass · 1900s',
    [comics, atlas],
    'Gotham’s rail terminals inspire this central interchange.',
  ),
  lady: profile(
    'Copper monument · 1890s',
    [comics, forever],
    'Gotham’s monumental harbor figure symbolizes justice.',
  ),
  offer: profile(
    'Art Deco riverboat · 1930s',
    [origins],
    'The Penguin operates from this converted ship in Arkham Origins.',
  ),
  swamp: profile(
    'Rural timber · 19th century',
    [comics],
    'Slaughter Swamp is the birthplace of Solomon Grundy.',
  ),
  gazette: profile(
    'Art Deco · 1930s',
    [comics, burton],
    'The Gazette and the film’s Gotham Globe inspire one newsroom.',
  ),
  royal: profile(
    'Grand hotel · 1920s',
    [origins, comics],
    'The Royal Hotel hosts a Christmas Eve showdown in Arkham Origins.',
  ),
  shreck: profile(
    'Expressionist retail · 1930s',
    [returns],
    'Max Shreck’s department store is a fixture of Batman Returns.',
  ),
  arena: profile(
    'Modern arena · 21st century',
    [reeves, comics],
    'Gotham Square Garden shelters residents during the flood.',
  ),
  iceberg: profile(
    'Art Moderne nightclub · 1940s',
    [reeves, btas, city],
    'The Iceberg Lounge is the Penguin’s nightclub.',
  ),
  gothcorp: profile(
    'High-tech glass · 1990s',
    [btas, comics],
    'Victor Fries worked for GothCorp in the animated series.',
  ),
  stagg: profile(
    'Cantilevered glass · 21st century',
    [knight, comics],
    'Simon Stagg runs a technology and research empire.',
  ),
  bank: profile(
    'Classical Revival · 1920s',
    [dark],
    'The opening bank robbery inspired this financial landmark.',
  ),
  exchange: profile(
    'Neoclassical · 1900s',
    [rises],
    'Bane’s attack on the exchange targets Gotham’s financial system.',
  ),
  museum: profile(
    'Beaux-Arts · 1890s',
    [city, burton],
    'The Penguin’s museum and the Flugelheim inspired this collection.',
  ),
  opera: profile(
    'Beaux-Arts · 1890s',
    [btas, comics],
    'Gotham’s opera tradition inspired this performance hall.',
  ),
  mill: profile(
    'Industrial brick · 1900s',
    [city, origins],
    'The Sionis mill becomes a criminal stronghold in the Arkham games.',
  ),
  panessa: profile(
    'Studio backlot · 1940s',
    [knight],
    'Panessa Studios conceals a quarantine facility in Arkham Knight.',
  ),
  conservatory: profile(
    'Victorian glasshouse · 1890s',
    [comics, btas, atlas],
    'Robinson Park inspired a botanical retreat.',
  ),
  stadium: profile(
    'Open bowl · late 20th century',
    [rises],
    'The football stadium is the site of Bane’s public address.',
    'The pitch is intact beneath the lights and camera blimp.',
  ),
  marina: profile(
    'Concrete modernism · 1960s',
    [dark],
    'The film’s Chicago riverfront inspired these towers.',
  ),
  mercy: profile(
    'Gothic Revival · 1890s',
    [reeves, comics],
    'Gotham’s orphanage and hospital stories share this site.',
  ),
  elliot: profile(
    'Stepped masonry · 1930s',
    [hush, comics],
    'The hospital name recalls surgeon Thomas Elliot.',
  ),
  narrows: profile(
    'Industrial tenements · 1900s',
    [begins],
    'The Narrows is a densely built island in Batman Begins.',
    'A single court in the Bowery evokes its pipe-lined rooftops.',
  ),
  crown: profile(
    'Waterfront tenements · 1940s',
    [reeves, penguin],
    'Low-lying Crown Point suffers in Gotham’s flood.',
  ),
  'wonder-spire': profile(
    'Steel observation tower · 20th century',
    [city],
    'Hugo Strange oversees Arkham City from Wonder Tower.',
  ),
  armory: profile(
    'Fortress Revival · 1890s',
    [comics],
    'The city armory inspired a fortified block in Old Gotham.',
  ),
  market: profile(
    'Market shophouses · 1940s',
    [comics, knight],
    'Gotham’s Chinatown inspired a street market.',
  ),
  pioneers: profile(
    'Masonry suspension · 1900s',
    [origins],
    'Pioneers’ Bridge is a key crossing in Arkham Origins.',
  ),
  sprang: profile(
    'Riveted iron · 1890s',
    [comics],
    'Sprang Bridge connects parts of Gotham across the channel.',
  ),
  lift: profile(
    'Steel bascule · 1920s',
    [comics, atlas],
    'Gotham’s shipping traffic inspired this movable crossing.',
  ),
  harbor: profile(
    'Industrial port · 19th–21st centuries',
    [comics, forever, origins, atlas],
    'Harbor monuments and working ships shape Gotham’s island skyline.',
  ),
  bristol: profile(
    'Country estates · 19th century',
    [comics, btas, begins],
    'Bristol is associated with the Wayne estate.',
  ),
  park: profile('Landscape gardens · 1890s', [comics, btas], 'Robinson Park is a green refuge in Gotham.'),
  'north-point': profile(
    'Studio warehouses · 1940s',
    [knight, atlas],
    'Panessa’s soundstages inform the north shore.',
  ),
  'upper-east': profile(
    'Stone apartments · 1920s',
    [btas, comics],
    'The university and carnival frame the district’s architecture.',
  ),
  'west-end': profile(
    'Glass offices · 21st century',
    [comics, knight],
    'Gotham’s research towers inspire the western skyline.',
  ),
  midtown: profile(
    'Art Deco and glass · 1930s onward',
    [burton, btas, comics],
    'Newspaper offices and corporate towers define Midtown.',
  ),
  'cathedral-hill': profile(
    'Victorian Gothic · 1890s',
    [burton, comics],
    'The cathedral skyline inspires this hillside district.',
  ),
  industrial: profile(
    'Brick factories · 1930s',
    [burton, city, knight],
    'Chemical works and steel mills shape the port.',
  ),
  tricorner: profile(
    'Maritime industrial · 1920s',
    [comics, knights],
    'Tricorner’s docks inspired a shipbuilding district.',
  ),
  cauldron: profile(
    'Railway tenements · 1900s',
    [comics, knights],
    'The Cauldron inspires a tightly built industrial neighborhood.',
  ),
  east: profile(
    'Brick storefronts · 1940s',
    [comics, reeves],
    'Gotham’s East End inspires a mix of shops and apartments.',
  ),
  diamond: profile(
    'Art Deco and glass · 1930s onward',
    [comics, btas, dark],
    'Wayne Tower and Gotham’s banks shape the financial skyline.',
  ),
  bowery: profile(
    'Warehouse noir · 1940s',
    [city, reeves, comics],
    'The museum and the Iceberg Lounge inspire the Bowery streets.',
  ),
  uptown: profile(
    'Courtyard apartments · 1920s',
    [comics, btas, rises],
    'Campus buildings and the stadium inspire the Heights.',
  ),
  old: profile(
    'Victorian civic core · 1890s',
    [gates, burton, city],
    'Civic halls and Gothic towers recall Gotham’s founding families.',
  ),
  row: profile(
    'Brick noir · 1940s',
    [detective, btas, city],
    'Park Row holds the memory of the Wayne murders.',
  ),
  chinatown: profile(
    'Market shophouses · 1940s',
    [comics, knight],
    'Market streets and lanterns recall Gotham’s Chinatown.',
  ),
  burnley: profile(
    'Heavy industry · 1930s',
    [comics, city, knight],
    'Steel and chemical works inspire this industrial district.',
  ),
  otis: profile(
    'Warehouse lofts · 1980s',
    [comics, knight],
    'Gotham’s factory neighborhoods inspire these converted warehouses.',
  ),
}
const originals: Record<string, string> = {
  airport: 'Regional aviation · 1950s',
  power: 'Steam power · 1930s',
  stage: 'Art Deco bandshell · 1930s',
  lighthouse: 'Coastal masonry · 19th century',
  quarry: 'Hillside cottages · 1920s',
  ridge: 'Garden suburb · 1920s',
  halyard: 'Port warehouses · 1930s',
  millbrook: 'Foundry cottages · 1900s',
  crestwood: 'Brick terraces · 1920s',
  'bristol-landing': 'Ferry suburb · 1900s',
  westbank: 'Industrial sheds · 1930s',
  'south-ferry': 'Row houses · 1910s',
  somerset: 'Shoreline suburb · 1920s',
  copper: 'Elevated rail · 1900s',
  jade: 'Elevated rail · 1900s',
  ferry: 'Harbor transit · 20th century',
}
export function sourceMatch(p: Place, q: string) {
  return p.sources.find((s) =>
    [
      s.label,
      s.year,
      s === btas ? 'BTAS Batman The Animated Series' : '',
      s.kind === 'game' ? 'Batman: ' + s.label : '',
    ].some((term) => term?.toLowerCase().includes(q)),
  )
}

export const filters = {
  all: 'All',
  comics: 'Comics',
  btas: 'BTAS',
  films: 'Films',
  arkham: 'Arkham',
  atlas: 'Atlas Original',
}
export type Filter = keyof typeof filters
export function matchesFilter(place: Place, filter: Filter) {
  return (
    filter === 'all' ||
    place.sources.some(({ kind, label }) => {
      switch (filter) {
        case 'comics':
          return kind === 'comic'
        case 'films':
          return kind === 'film'
        case 'btas':
          return kind === 'tv' && /Animated Series|Batman Beyond/.test(label)
        case 'arkham':
          return kind === 'game' && label.startsWith('Arkham ')
        case 'atlas':
          return kind === 'atlas'
      }
    })
  )
}
