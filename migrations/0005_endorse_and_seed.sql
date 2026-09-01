-- Partner checklist: endorsement counts + verified seed shops (no login).
alter table food_spots add column if not exists endorse_count integer not null default 0;

insert into food_spots (
  id, name, area, lat, lng, address, relative_note, google_maps_url,
  dish, note, category, place_source, endorse_count
) values
  (
    'a1c10001-0000-4000-8000-000000000001',
    '椒麻雞大王',
    'university_town',
    25.177164, 121.449402,
    '新北市淡水區北新路182巷5弄31號',
    '大學城 7-11 旁',
    'https://www.google.com/maps/search/?api=1&query=25.177164,121.449402',
    '無骨椒麻雞腿飯',
    null,
    'rice',
    'geocode',
    0
  ),
  (
    'a1c10001-0000-4000-8000-000000000002',
    '力霸椒麻雞',
    'university_town',
    25.17732, 121.44922,
    '新北市淡水區北新路182巷5弄18號',
    '182巷5弄，椒麻雞大王同一條',
    'https://www.google.com/maps/search/?api=1&query=25.17732,121.44922',
    '力霸椒麻雞',
    null,
    'rice',
    'geocode',
    0
  ),
  (
    'a1c10001-0000-4000-8000-000000000003',
    '狂一鍋 淡水北新店',
    'university_town',
    25.177484, 121.448643,
    '新北市淡水區北新路182巷16號2樓之1',
    '182巷16號二樓',
    'https://www.google.com/maps/search/?api=1&query=25.177484,121.448643',
    '功夫排骨酥鍋',
    null,
    'other',
    'geocode',
    0
  ),
  (
    'a1c10001-0000-4000-8000-000000000004',
    '嗜甜',
    'jinjimu',
    25.176925, 121.450933,
    '新北市淡水區北新路184巷142弄23號',
    '金雞母社區，142弄底',
    'https://www.google.com/maps/search/?api=1&query=25.176925,121.450933',
    '焦糖海鹽戚風',
    null,
    'drink',
    'geocode',
    0
  ),
  (
    'a1c10001-0000-4000-8000-000000000005',
    'Otto Pasta',
    'jinjimu',
    25.177085, 121.450773,
    '新北市淡水區北新路184巷142弄12號',
    '金雞母社區，嗜甜同一條弄',
    'https://www.google.com/maps/search/?api=1&query=25.177085,121.450773',
    '培根蛋汁義大利麵',
    null,
    'noodle',
    'geocode',
    0
  ),
  (
    'a1c10001-0000-4000-8000-000000000006',
    '大吉祥香豆富',
    'datianliao',
    25.17490, 121.44620,
    '新北市淡水區學府路171號',
    '學府路，體育館／操場出入口一帶',
    'https://www.google.com/maps/search/?api=1&query=25.17490,121.44620',
    '麻辣鴨血臭豆腐',
    null,
    'snack',
    'geocode',
    0
  ),
  (
    'a1c10001-0000-4000-8000-000000000007',
    '淡水鴉片粉圓',
    'datianliao',
    25.17435, 121.44595,
    '新北市淡水區學府路162號',
    '學府路162號，香豆富附近',
    'https://www.google.com/maps/search/?api=1&query=25.17435,121.44595',
    '鴉片粉圓',
    null,
    'drink',
    'geocode',
    0
  )
on conflict (id) do nothing;
