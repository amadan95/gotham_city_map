import type { Point } from './data.ts'

// Survey coordinates follow the supplied 755 × 1058 sheet. North is -Y.
// The mainland continues off the sheet so an oblique view never finds a cut edge.
export function trace(s: string): Point[] {
  return s.trim().split(/\s+/).map(pair => pair.split(',').map(Number) as Point)
}

export const coasts = {
  bristol: trace(`-3000,-2600 240,-2600 64,-975 121,-470 24,-326 110,-180 164,-13 183,1 196,17 211,40 219,72 231,89 242,119 244,148 236,172 223,205 208,223 194,236 182,257 173,282 168,307 177,318 177,330 168,346 169,366 151,378 154,395 145,418 131,435 133,455 121,482 116,525 108,546 101,566 105,583 96,613 106,639 109,675 102,711 113,744 117,773 127,793 132,815 145,833 145,861 118,904 112,935 114,969 138,1002 162,1002 183,996 205,986 225,979 243,989 271,994 291,1006 305,1030 285,1033 269,1047 265,1092 253,1220 399,2011 522,3200 -3000,3200`),
  mile: trace(`246,247 257,230 261,205 266,193 262,183 268,173 263,161 269,151 264,141 277,133 290,136 276,121 280,108 293,105 308,91 322,85 337,94 353,105 374,105 391,116 408,121 414,140 402,154 386,159 373,153 361,156 345,153 330,169 307,191 284,198 274,204 268,227 261,232 257,248`),
  burnley: trace(`284,274 299,269 307,246 326,233 341,212 344,183 357,178 372,187 383,201 403,207 418,209 432,196 451,186 466,189 482,196 509,202 536,202 561,211 582,213 602,226 594,241 571,238 560,246 530,246 508,252 519,267 540,272 562,273 584,267 587,260 571,262 571,255 606,254 625,244 641,249 634,270 623,280 636,293 630,309 614,316 600,312 594,335 582,344 580,365 591,377 588,390 601,399 590,410 595,415 620,417 628,432 620,450 632,467 625,484 616,479 611,457 600,446 565,438 555,449 538,445 515,429 505,427 494,412 471,402 441,394 421,391 398,385 372,370 354,355 337,350 324,334 312,322 315,302 294,293`),
  arkham: trace(`210,325 217,313 213,304 220,286 233,295 240,294 254,309 273,317 286,331 306,340 321,358 337,366 341,377 324,372 315,373 303,368 291,370 274,381 264,390 242,389 229,383 223,366 222,346`),
  somerset: trace(`207,514 224,507 232,492 248,481 261,459 281,441 303,428 329,420 359,408 388,403 413,410 436,410 453,418 480,418 493,434 501,461 514,479 530,480 545,488 551,501 544,516 559,529 552,551 538,565 518,573 498,577 481,586 468,598 447,608 430,621 401,615 375,606 352,597 321,590 309,579 285,556 263,546 249,533 223,524`),
  east: trace(`574,481 591,491 611,489 624,495 646,492 655,498 676,495 682,504 656,508 659,535 672,555 681,578 676,599 683,610 680,636 688,649 680,653 678,669 682,687 666,680 650,660 645,641 632,636 630,615 612,614 611,601 594,593 580,592 571,577 575,557 569,539 579,528 581,501`),
  old: trace(`199,706 208,691 208,676 218,654 225,628 213,616 198,600 195,580 205,561 223,539 233,535 247,539 264,552 276,553 291,569 312,586 326,596 356,603 374,610 400,621 421,627 433,628 448,619 461,604 474,602 484,615 516,621 530,616 550,613 564,623 580,624 599,641 615,647 627,665 616,675 610,704 605,720 592,736 580,763 565,777 545,784 516,790 500,785 480,783 468,774 451,774 432,794 407,801 377,809 351,807 333,793 319,788 301,785 273,774 245,763 216,747`),
  tricorner: trace(`235,777 251,778 272,781 297,791 320,797 341,817 360,823 370,833 352,845 340,865 318,874 305,874 286,889 271,885 256,895 245,895 238,885 224,890 219,881 227,854 236,824 232,811 242,799`),
  paris: trace(`487,805 502,795 522,800 545,798 559,791 569,792 576,785 578,796 568,807 543,821 522,829 508,824 491,820`),
  blackgate: trace(`487,866 505,852 524,849 537,841 552,839 567,826 571,837 562,851 557,863 546,870 533,882 513,884 494,877`),
  swamp: trace(`381,819 391,812 405,811 419,815 416,824 404,830 394,825 388,827`),
  narrows: trace(`429,808 442,793 451,788 463,778 480,787 500,792 479,797 452,807 443,810`),
  mooney: trace(`124,935 131,917 134,899 141,897 151,918 158,937 152,957 144,967 133,960`)
}
export type Land = keyof typeof coasts
export const lands = Object.keys(coasts) as Land[]
export const floorOf = (id: Land) => id === 'arkham' ? 4.3 : .74
export const shores = lands.map(id => coasts[id])
export const districtNames: Record<Land, string> = {
  bristol: 'Bristol', mile: 'Amusement Mile', burnley: 'Burnley', arkham: 'Arkham Island',
  somerset: 'Somerset', east: 'New Gotham', old: 'Old Gotham', tricorner: 'Tricorner Island',
  paris: 'Paris Island', blackgate: 'Blackgate Island', swamp: 'Slaughter Swamp', narrows: 'The Narrows', mooney: 'Mooney Bay'
}

export type Crossing = { name: string; from: Land; to: Land; a: Point; b: Point; type: 'stone'|'suspension'|'truss' }
function span(name: string, from: Land, to: Land, a: Point, b: Point, type: Crossing['type'] = 'stone'): Crossing {
  return { name, from, to, a, b, type }
}
export const bridges = [
  span('Bristol Bridge','bristol','mile',[229,143],[281,152],'truss'),
  span('Mile Bridge','mile','burnley',[363,147],[355,193]),
  span('Trigate Bridge','bristol','burnley',[171,258],[313,277],'suspension'),
  span('Westward Bridge','arkham','somerset',[301,359],[313,435]),
  span('Otisburg Bridge','burnley','somerset',[380,365],[359,419],'truss'),
  span('Sprang Bridge','burnley','somerset',[463,383],[457,435],'suspension'),
  span('Sprang Street Bridge','burnley','somerset',[564,430],[529,494]),
  span('Ward Bridge','somerset','east',[534,507],[592,520],'truss'),
  span('Dini Bridge','bristol','old',[93,559],[219,581],'suspension'),
  span('Craig Bridge','bristol','old',[95,701],[213,707],'truss'),
  span('Finger Bridge','somerset','old',[347,577],[336,613]),
  span('Robinson Bridge','somerset','old',[419,591],[411,643]),
  span('Bowery Bridge','somerset','old',[537,548],[577,645],'suspension'),
  span('Port Adams Bridge','old','east',[590,663],[648,626],'truss'),
  span('Tricorner Bridge','old','tricorner',[271,751],[262,799]),
  span('Paris Bridge','old','paris',[512,765],[524,815]),
  span('Blackgate Bridge','paris','blackgate',[526,813],[516,854],'truss')
]

export const parks = [
  trace('48,87 82,43 161,42 191,108 170,144 76,151'),
  trace('118,218 143,177 158,196 145,245 122,241'),
  trace('68,279 152,261 154,287 89,308'),
  trace('126,340 162,330 149,394 131,411'),
  trace('291,148 313,129 332,151 308,169'),
  trace('406,219 418,222 414,239 401,236'),
  trace('491,396 533,401 573,419 559,448 527,439 515,425'),
  trace('359,526 395,534 422,552 424,582 418,596 378,589 350,577 346,557'),
  trace('197,584 215,550 238,541 224,589 248,618 231,647 211,618'),
  trace('438,670 471,679 486,689 467,731 436,721 427,718'),
  trace('210,700 245,705 224,739 208,731'),
  trace('340,818 364,832 343,853 330,841'),
  trace('597,587 618,580 644,617 610,608'),
  trace('298,364 270,371 251,389 225,367 220,335 235,313 271,332')
]
export const lakes = [
  trace('356,554 363,545 371,542 388,543 398,547 396,555 391,565 379,569 364,567 354,563'),
  trace('445,703 454,700 465,704 463,711 455,714 447,711'),
  trace('512,414 525,409 536,417 531,425 518,422')
]
export const directions: [string,number,number,number][] = [
  ['Gotham River',162,483,-1.39],['Sprang River',411,398,.25],['Midtown Channel',306,211,-.97],
  ['Ward Channel',564,566,1.25],['Finger River',316,582,.58],['Morrison Harbor',508,593,0],
  ['Dixon Docks',233,448,-.84],['Mooney Bay',187,944,0],['Atlantic Ocean',605,927,-.49],
  ['Yacht Basin',546,257,-.12],['Gotham Docks',622,732,-1.1]
]
export const boroughs: [string,number,number][] = [
  ['Bristol',91,199],['Burnside',53,648],['Amusement Mile',341,83],['Burnley',461,278],
  ['Arkham Island',256,394],['Somerset',411,492],['New Gotham',630,545],['Old Gotham',368,674],
  ['Tricorner Island',274,851],['Paris Island',473,828],['Blackgate Island',500,902],['Slaughter Swamp',390,871],
  ['Diamond District',459,218],['Otisburg',369,307],['Coventry',551,307],['Gotham Heights',516,363],
  ['Cape Carmine',651,454],['Chinatown',277,503],['The Bowery',477,514],['East End',433,534],
  ['Park Row',493,546],['The Cauldron',300,614],['Little Italy',467,652],['The Hill',532,674],
  ['Financial District',308,730],['Fashion District',501,727],['Grant Park',455,694],['Robinson Park',405,586]
]

export const railPlans = [
  { id:'copper', name:'Copper Line', hue:'da813e', height:1.84,
    path:trace('443.71,370.96 456,373.84 467,376 480,372 491,359 491,334 481,313 454,305 424,307 392,316 367,323 363,334 376,344 397,355 419,365.16 431,367.98 443.71,370.96'),
    stops:[[0,'Gotham Central'],[4,'Gotham Heights'],[8,'Diamond South'],[10,'Otisburg']] as [number,string][] },
  { id:'harbor-rail', name:'Harbor Line', hue:'439cd3', height:5.16,
    path:trace('331,513 377,515 415,524 437,550 434,586 435,615 438,641 415,654 372,655 340,641 318,609 302,561 303,529 312,517 331,513'),
    stops:[[0,'Chinatown'],[3,'East End'],[7,'Little Italy'],[9,'The Cauldron']] as [number,string][] },
  { id:'jade', name:'Jade Line', hue:'41b089', height:5.3,
    path:trace('490,491 516,505 548,533 590,552 614,586 584,580 558,554 535,537 519,552 503,547 500,526 474,524 456,500 474,491 490,491'),
    stops:[[0,'North Bowery'],[4,'New Gotham'],[8,'East End'],[11,'Bowery Music Hall']] as [number,string][] }
]
