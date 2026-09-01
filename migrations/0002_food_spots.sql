-- Crowd-sourced Tamkang food spots. Unowned rows: no login.
create table if not exists food_spots (
  id               text primary key,
  name             text not null,
  area             text not null check (area in ('university_town', 'jinjimu', 'datianliao')),
  lat              double precision not null,
  lng              double precision not null,
  address          text,
  relative_note    text,
  google_maps_url  text,
  dish             text,
  note             text,
  category         text not null default 'other'
                   check (category in ('rice', 'noodle', 'snack', 'drink', 'other')),
  place_source     text not null
                   check (place_source in ('geocode', 'address', 'google_url', 'map_tap')),
  created_at       timestamptz not null default now()
);

create index if not exists food_spots_area_idx on food_spots (area);
create index if not exists food_spots_created_at_idx on food_spots (created_at desc);
