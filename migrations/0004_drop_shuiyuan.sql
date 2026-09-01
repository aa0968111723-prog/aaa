delete from food_spots where area = 'shuiyuan';
alter table food_spots drop constraint if exists food_spots_area_check;
alter table food_spots add constraint food_spots_area_check
  check (area in ('university_town', 'jinjimu', 'datianliao'));
