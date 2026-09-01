import { _ as googleCoordUrl, b as nearestArea, g as detectArea, o as CATEGORIES, t as AREAS, u as MAP_CENTER, v as googleSearchUrl, x as parseGoogleMapsUrl, y as inAcceptBounds } from "./geo-csE52wry.mjs";
import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
import { a as string, i as object, n as literal, o as union, r as number, t as _enum } from "../_libs/zod.mjs";
import { n as matchKnownShops } from "./known-shops-BY2unGf-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/spots-CbmkhuGM.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var _0002_food_spots_default = "-- Crowd-sourced Tamkang food spots. Unowned rows: no login.\ncreate table if not exists food_spots (\n  id               text primary key,\n  name             text not null,\n  area             text not null check (area in ('university_town', 'jinjimu', 'datianliao')),\n  lat              double precision not null,\n  lng              double precision not null,\n  address          text,\n  relative_note    text,\n  google_maps_url  text,\n  dish             text,\n  note             text,\n  category         text not null default 'other'\n                   check (category in ('rice', 'noodle', 'snack', 'drink', 'other')),\n  place_source     text not null\n                   check (place_source in ('geocode', 'address', 'google_url', 'map_tap')),\n  created_at       timestamptz not null default now()\n);\n\ncreate index if not exists food_spots_area_idx on food_spots (area);\ncreate index if not exists food_spots_created_at_idx on food_spots (created_at desc);\n";
var _0003_shuiyuan_default = "alter table food_spots drop constraint if exists food_spots_area_check;\nalter table food_spots add constraint food_spots_area_check\n  check (area in ('university_town', 'jinjimu', 'shuiyuan', 'datianliao'));\n";
var _0004_drop_shuiyuan_default = "delete from food_spots where area = 'shuiyuan';\nalter table food_spots drop constraint if exists food_spots_area_check;\nalter table food_spots add constraint food_spots_area_check\n  check (area in ('university_town', 'jinjimu', 'datianliao'));\n";
var _0005_endorse_and_seed_default = "-- Partner checklist: endorsement counts + verified seed shops (no login).\nalter table food_spots add column if not exists endorse_count integer not null default 0;\n\ninsert into food_spots (\n  id, name, area, lat, lng, address, relative_note, google_maps_url,\n  dish, note, category, place_source, endorse_count\n) values\n  (\n    'a1c10001-0000-4000-8000-000000000001',\n    '椒麻雞大王',\n    'university_town',\n    25.177164, 121.449402,\n    '新北市淡水區北新路182巷5弄31號',\n    '大學城 7-11 旁',\n    'https://www.google.com/maps/search/?api=1&query=25.177164,121.449402',\n    '無骨椒麻雞腿飯',\n    null,\n    'rice',\n    'geocode',\n    0\n  ),\n  (\n    'a1c10001-0000-4000-8000-000000000002',\n    '力霸椒麻雞',\n    'university_town',\n    25.17732, 121.44922,\n    '新北市淡水區北新路182巷5弄18號',\n    '182巷5弄，椒麻雞大王同一條',\n    'https://www.google.com/maps/search/?api=1&query=25.17732,121.44922',\n    '力霸椒麻雞',\n    null,\n    'rice',\n    'geocode',\n    0\n  ),\n  (\n    'a1c10001-0000-4000-8000-000000000003',\n    '狂一鍋 淡水北新店',\n    'university_town',\n    25.177484, 121.448643,\n    '新北市淡水區北新路182巷16號2樓之1',\n    '182巷16號二樓',\n    'https://www.google.com/maps/search/?api=1&query=25.177484,121.448643',\n    '功夫排骨酥鍋',\n    null,\n    'other',\n    'geocode',\n    0\n  ),\n  (\n    'a1c10001-0000-4000-8000-000000000004',\n    '嗜甜',\n    'jinjimu',\n    25.176925, 121.450933,\n    '新北市淡水區北新路184巷142弄23號',\n    '金雞母社區，142弄底',\n    'https://www.google.com/maps/search/?api=1&query=25.176925,121.450933',\n    '焦糖海鹽戚風',\n    null,\n    'drink',\n    'geocode',\n    0\n  ),\n  (\n    'a1c10001-0000-4000-8000-000000000005',\n    'Otto Pasta',\n    'jinjimu',\n    25.177085, 121.450773,\n    '新北市淡水區北新路184巷142弄12號',\n    '金雞母社區，嗜甜同一條弄',\n    'https://www.google.com/maps/search/?api=1&query=25.177085,121.450773',\n    '培根蛋汁義大利麵',\n    null,\n    'noodle',\n    'geocode',\n    0\n  ),\n  (\n    'a1c10001-0000-4000-8000-000000000006',\n    '大吉祥香豆富',\n    'datianliao',\n    25.17490, 121.44620,\n    '新北市淡水區學府路171號',\n    '學府路，體育館／操場出入口一帶',\n    'https://www.google.com/maps/search/?api=1&query=25.17490,121.44620',\n    '麻辣鴨血臭豆腐',\n    null,\n    'snack',\n    'geocode',\n    0\n  ),\n  (\n    'a1c10001-0000-4000-8000-000000000007',\n    '淡水鴉片粉圓',\n    'datianliao',\n    25.17435, 121.44595,\n    '新北市淡水區學府路162號',\n    '學府路162號，香豆富附近',\n    'https://www.google.com/maps/search/?api=1&query=25.17435,121.44595',\n    '鴉片粉圓',\n    null,\n    'drink',\n    'geocode',\n    0\n  )\non conflict (id) do nothing;\n";
/**
* Migration bookkeeping shared by the two appliers — `scripts/migrate.mjs`
* (deploy, `readdir`) and `src/lib/db.ts` (PGLite preview, `import.meta.glob`).
*
* Applied files are keyed by BASENAME, so the same file applies once no matter
* which directory it is globbed from. That is what makes the auth schema safe to
* copy from `migrations/auth/` into `migrations/` when an app turns sign-in on:
* a database that already has `0001_auth.sql` will not re-run it.
*
* Neither applier descends into subdirectories, so `migrations/auth/*.sql` is
* out of scope for both until it is copied up.
*/
/**
* The `_migrations` key for a migration path (or bare filename).
* @param {string} path
* @returns {string}
*/
function migrationName(path) {
	return path.split("/").pop() ?? path;
}
/**
* @param {string} path
* @returns {boolean}
*/
function isMigrationFile(path) {
	return path.endsWith(".sql");
}
/**
* Migrations in `paths` that are not yet in `applied`, in apply order.
* Non-`.sql` entries (a `readdir` also yields `migrations/auth/`) are dropped.
* @param {Iterable<string>} paths
* @param {Iterable<string>} applied
* @returns {Array<{ name: string, path: string }>}
*/
function pendingMigrations(paths, applied) {
	const done = new Set(applied);
	return [...paths].filter(isMigrationFile).map((path) => ({
		name: migrationName(path),
		path
	})).sort((a, b) => a.name.localeCompare(b.name)).filter(({ name }) => !done.has(name));
}
var rawDatabaseUrl = typeof process !== "undefined" ? process.env.DATABASE_URL : void 0;
var databaseUrl = rawDatabaseUrl && rawDatabaseUrl.trim() ? rawDatabaseUrl : void 0;
/**
* Active backend: real **Neon** when `DATABASE_URL` is set (deployed / configured
* sandbox), otherwise a local embedded **PGLite** (Postgres compiled to WASM) so
* the app has a working database even with nothing configured — the live preview
* included. Swap in Neon later by just setting `DATABASE_URL`; no code changes.
*/
var dbSource = databaseUrl ? "neon" : "pglite";
/**
* Init state lives on globalThis as promises: dev HMR creates new instances of
* this module, and two instances racing module-level state would open a second
* pool or run two concurrent PGLite migration passes (whose duplicate
* `_migrations` insert rejects — and would get memoized, poisoning every later
* `getSql()`). A failed init clears its slot so the next call retries.
*/
var globalRef = globalThis;
/**
* Result-type parity: Postgres sends every value as text plus a type OID — the
* JS value is the DRIVER's parsing choice, and pg and PGLite disagree (pg:
* int8 -> string, date -> local-midnight Date; PGLite: int8 -> BigInt, which
* JSON.stringify rejects, date -> UTC Date). Normalize both so preview and
* production return identical, JSON-safe shapes:
*   int8/bigint (incl. count(*)) -> number (past 2^53 loses precision — cast
*                                   `::text` if you ever need huge integers)
*   date                         -> 'YYYY-MM-DD' string
*   interval                     -> Postgres interval text
* numeric already comes back as a string on both (arbitrary precision).
*/
var OID_INT8 = 20;
var OID_DATE = 1082;
var OID_INTERVAL = 1186;
var identity = (v) => v;
/** Wrap a query runner in the tagged-template + `.query()` `Sql` surface. */
function toSql(run) {
	const sql = (async (strings, ...values) => {
		let text = strings[0];
		for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
		return run(text, values);
	});
	sql.query = (text, params = []) => run(text, params);
	return sql;
}
function createNeonSql() {
	globalRef.__pgSqlPromise__ ??= (async () => {
		const { Pool, types } = await import("../_libs/pg.mjs").then((n) => n.t);
		types.setTypeParser(OID_INT8, Number);
		types.setTypeParser(OID_DATE, identity);
		types.setTypeParser(OID_INTERVAL, identity);
		const pool = new Pool({ connectionString: databaseUrl });
		return toSql(async (text, params) => {
			return (await pool.query(text, params)).rows;
		});
	})().catch((err) => {
		globalRef.__pgSqlPromise__ = void 0;
		throw err;
	});
	return globalRef.__pgSqlPromise__;
}
async function createPgliteSql() {
	globalRef.__pgliteInstance__ ??= (async () => {
		const { PGlite } = await import("../_libs/electric-sql__pglite.mjs").then((n) => n.t);
		const pg = new PGlite({ parsers: {
			[OID_INT8]: Number,
			[OID_DATE]: identity,
			[OID_INTERVAL]: identity
		} });
		await pg.waitReady;
		await pg.exec("create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())");
		return pg;
	})().catch((err) => {
		globalRef.__pgliteInstance__ = void 0;
		throw err;
	});
	const pg = await globalRef.__pgliteInstance__;
	const migrate = async () => {
		const migrations = /* #__PURE__ */ Object.assign({
			"/migrations/0002_food_spots.sql": _0002_food_spots_default,
			"/migrations/0003_shuiyuan.sql": _0003_shuiyuan_default,
			"/migrations/0004_drop_shuiyuan.sql": _0004_drop_shuiyuan_default,
			"/migrations/0005_endorse_and_seed.sql": _0005_endorse_and_seed_default
		});
		const done = (await pg.query("select name from _migrations")).rows.map((r) => r.name);
		for (const { name, path } of pendingMigrations(Object.keys(migrations), done)) await pg.transaction(async (tx) => {
			await tx.exec(migrations[path]);
			await tx.query("insert into _migrations (name) values ($1)", [name]);
		});
	};
	const pass = (globalRef.__pgliteMigrateChain__ ?? Promise.resolve()).catch(() => void 0).then(migrate);
	globalRef.__pgliteMigrateChain__ = pass;
	await pass;
	return toSql(async (text, params) => {
		return (await pg.query(text, params)).rows;
	});
}
var sqlPromise = null;
async function createSql() {
	if (typeof window !== "undefined") throw new Error("@/lib/db is server-only — call getSql() from a createServerFn handler or a server route loader, never from client code.");
	return dbSource === "neon" ? createNeonSql() : createPgliteSql();
}
/**
* Get the shared, **server-only** SQL client. Neon when `DATABASE_URL` is set,
* otherwise the local PGLite fallback. Memoized — safe to call per request.
*
* Schema comes from `migrations/*.sql`, auto-applied before the first query on
* both backends — define tables there, never inline in server functions.
*/
function getSql() {
	sqlPromise ??= createSql().catch((err) => {
		sqlPromise = null;
		throw err;
	});
	return sqlPromise;
}
/**
* Finish DB bootstrap before the server handles traffic.
*
* - **PGLite** (preview / no `DATABASE_URL`): open the in-memory DB and apply
*   `migrations/*.sql`. Idempotent — concurrent callers share one promise.
* - **Neon**: no-op (pool is created lazily on first query).
*
* Vite `configureServer` awaits this at dev startup; production imports of this
* module kick it off immediately (see bottom of file).
*/
function ensureDbReady() {
	if (dbSource !== "pglite") return Promise.resolve();
	return getSql().then(() => void 0);
}
var globalBoot = globalThis;
if (typeof window === "undefined" && dbSource === "pglite") globalBoot.__pgBootstrapPromise__ ??= ensureDbReady().catch((err) => {
	globalBoot.__pgBootstrapPromise__ = void 0;
	console.error("[db] PGLite bootstrap failed:", err);
	throw err;
});
function mapRow(row) {
	return {
		id: row.id,
		name: row.name,
		area: row.area,
		lat: Number(row.lat),
		lng: Number(row.lng),
		address: row.address,
		relativeNote: row.relative_note,
		googleMapsUrl: row.google_maps_url,
		dish: row.dish,
		note: row.note,
		category: row.category,
		placeSource: row.place_source,
		endorseCount: Number(row.endorse_count ?? 0),
		createdAt: typeof row.created_at === "string" ? row.created_at : row.created_at.toISOString()
	};
}
var listSpots_createServerFn_handler = createServerRpc({
	id: "a61831c98e6540b57ac3e4fdd0b27de58da2d0987f0fa327a957681ca59cd8e6",
	name: "listSpots",
	filename: "src/lib/spots.ts"
}, (opts) => listSpots.__executeServer(opts));
var listSpots = createServerFn({ method: "GET" }).handler(listSpots_createServerFn_handler, async () => {
	return (await (await getSql())`
    select id, name, area, lat, lng, address, relative_note, google_maps_url,
           dish, note, category, place_source, endorse_count, created_at
    from food_spots
    order by created_at desc
  `).map(mapRow);
});
var addSchema = object({
	name: string().trim().min(1).max(80),
	area: _enum(AREAS),
	lat: number().min(25.16).max(25.19),
	lng: number().min(121.44).max(121.47),
	address: string().trim().max(200).optional(),
	relativeNote: string().trim().max(120).optional(),
	googleMapsUrl: string().trim().max(800).optional(),
	dish: string().trim().max(80).optional(),
	note: string().trim().max(200).optional(),
	category: _enum(CATEGORIES).default("other"),
	placeSource: _enum([
		"geocode",
		"address",
		"google_url",
		"map_tap"
	])
});
var addSpot_createServerFn_handler = createServerRpc({
	id: "1cf536048d9c826ad8ebcdb2241d9628937bbbeb459a951dea0322ec90cf5d29",
	name: "addSpot",
	filename: "src/lib/spots.ts"
}, (opts) => addSpot.__executeServer(opts));
var addSpot = createServerFn({ method: "POST" }).validator(addSchema).handler(addSpot_createServerFn_handler, async ({ data }) => {
	if (!inAcceptBounds(data.lat, data.lng)) throw new Error("這個位置不在大學城、金雞母或大田寮範圍內。");
	const sql = await getSql();
	const canonicalName = matchKnownShops(data.name)[0]?.name ?? data.name;
	const dup = await sql`
      select id, name, area, lat, lng, address, relative_note, google_maps_url,
             dish, note, category, place_source, endorse_count, created_at
      from food_spots
      where name = ${canonicalName}
      limit 1
    `;
	if (dup[0]) {
		await sql`
        update food_spots
        set endorse_count = endorse_count + 1
        where id = ${dup[0].id}
      `;
		return mapRow((await sql`
        select id, name, area, lat, lng, address, relative_note, google_maps_url,
               dish, note, category, place_source, endorse_count, created_at
        from food_spots where id = ${dup[0].id}
      `)[0]);
	}
	const id = crypto.randomUUID();
	const mapsUrl = data.googleMapsUrl?.trim() || googleCoordUrl(data.lat, data.lng, canonicalName);
	await sql`
      insert into food_spots (
        id, name, area, lat, lng, address, relative_note, google_maps_url,
        dish, note, category, place_source
      ) values (
        ${id}, ${canonicalName}, ${data.area}, ${data.lat}, ${data.lng},
        ${data.address ?? null}, ${data.relativeNote ?? null}, ${mapsUrl},
        ${data.dish ?? null}, ${data.note ?? null}, ${data.category}, ${data.placeSource}
      )
    `;
	return mapRow((await sql`
      select id, name, area, lat, lng, address, relative_note, google_maps_url,
             dish, note, category, place_source, endorse_count, created_at
      from food_spots where id = ${id}
    `)[0]);
});
var endorseSchema = object({
	id: string().uuid(),
	delta: union([literal(1), literal(-1)])
});
var endorseSpot_createServerFn_handler = createServerRpc({
	id: "eeb0b95f7bf693d026761e82321ab27507b3bc31c936dc73bc1b85ca3457f2a2",
	name: "endorseSpot",
	filename: "src/lib/spots.ts"
}, (opts) => endorseSpot.__executeServer(opts));
var endorseSpot = createServerFn({ method: "POST" }).validator(endorseSchema).handler(endorseSpot_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	if (data.delta === 1) await sql`
        update food_spots
        set endorse_count = endorse_count + 1
        where id = ${data.id}
      `;
	else await sql`
        update food_spots
        set endorse_count = greatest(endorse_count - 1, 0)
        where id = ${data.id}
      `;
	const rows = await sql`
      select id, name, area, lat, lng, address, relative_note, google_maps_url,
             dish, note, category, place_source, endorse_count, created_at
      from food_spots where id = ${data.id}
    `;
	if (!rows[0]) throw new Error("找不到這家店");
	return mapRow(rows[0]);
});
var searchSchema = object({
	query: string().trim().min(2).max(80),
	googleKey: string().trim().min(20).max(80).optional()
});
var searchPlaces_createServerFn_handler = createServerRpc({
	id: "a6c59a85d1ee8670d33606c8fb2aa2738b91a15f45b0ad1ad10260ea9de5834d",
	name: "searchPlaces",
	filename: "src/lib/spots.ts"
}, (opts) => searchPlaces.__executeServer(opts));
var searchPlaces = createServerFn({ method: "POST" }).validator(searchSchema).handler(searchPlaces_createServerFn_handler, async ({ data }) => {
	const query = data.query;
	return {
		googleUrl: googleSearchUrl(`${query} 淡水 淡江`),
		candidates: await lookupPlaces(query, data.googleKey)
	};
});
var resolveSchema = object({ url: string().trim().min(8).max(800) });
var resolveMapsLink_createServerFn_handler = createServerRpc({
	id: "17f46b0b356a656e7e9b9a35eb40d03aec663102e86057ac03993f19edcfb711",
	name: "resolveMapsLink",
	filename: "src/lib/spots.ts"
}, (opts) => resolveMapsLink.__executeServer(opts));
var resolveMapsLink = createServerFn({ method: "POST" }).validator(resolveSchema).handler(resolveMapsLink_createServerFn_handler, async ({ data }) => {
	const direct = parseGoogleMapsUrl(data.url);
	if (direct) return finishCoords(direct.lat, direct.lng, data.url);
	if (!/^https?:\/\//i.test(data.url)) return {
		ok: false,
		error: "請貼上完整的 Google 地圖連結。"
	};
	try {
		const finalUrl = (await fetch(data.url, {
			method: "GET",
			redirect: "follow",
			headers: { "User-Agent": "TKU-Food-Map/1.0" },
			signal: AbortSignal.timeout(8e3)
		})).url || data.url;
		const parsed = parseGoogleMapsUrl(finalUrl);
		if (parsed) return finishCoords(parsed.lat, parsed.lng, finalUrl);
	} catch {}
	return {
		ok: false,
		error: "讀不到座標。請改用電腦版 Google 地圖網址，或直接在地圖上點相對位置。"
	};
});
var addressSchema = object({ address: string().trim().min(4).max(200) });
var geocodeAddress_createServerFn_handler = createServerRpc({
	id: "b278eeabff5369ba5989286e50f247816cf79463ec37de7d73a550fd20df577f",
	name: "geocodeAddress",
	filename: "src/lib/spots.ts"
}, (opts) => geocodeAddress.__executeServer(opts));
var geocodeAddress = createServerFn({ method: "POST" }).validator(addressSchema).handler(geocodeAddress_createServerFn_handler, async ({ data }) => {
	const candidates = await lookupPlaces(data.address);
	const inRange = candidates.filter((c) => c.inBounds);
	if (inRange.length === 0) return {
		ok: false,
		error: "這個地址不像在這三區裡。請再核對，或改在地圖上點相對位置。",
		candidates
	};
	return {
		ok: true,
		candidates: inRange
	};
});
function finishCoords(lat, lng, url) {
	if (!inAcceptBounds(lat, lng)) {
		const near = nearestArea(lat, lng);
		return {
			ok: false,
			error: `這個座標距校園約 ${Math.round(near.meters)} 公尺，超出三區範圍。請改點地圖上的相對位置。`,
			lat,
			lng
		};
	}
	const area = detectArea(lat, lng);
	if (!area) return {
		ok: false,
		error: "這個位置不在大學城、金雞母或大田寮巷弄上。",
		lat,
		lng
	};
	return {
		ok: true,
		lat,
		lng,
		area,
		googleMapsUrl: url.includes("google") ? url : googleCoordUrl(lat, lng)
	};
}
async function lookupPlaces(query, googleKey) {
	const known = matchKnownShops(query);
	const google = await searchGooglePlaces(query, googleKey);
	const first = dedupeCandidates([...known, ...google]);
	if (first.some((c) => c.inBounds)) return first;
	const q = query.includes("淡水") || query.includes("淡江") ? query : `${query} 淡水`;
	const photon = await searchPhoton(q);
	if (photon.some((c) => c.inBounds)) return dedupeCandidates([...first, ...photon]);
	const nominatim = await searchNominatim(q);
	if (nominatim.some((c) => c.inBounds)) return dedupeCandidates([...first, ...nominatim]);
	const overpass = await searchOverpass(query);
	return dedupeCandidates([
		...first,
		...photon,
		...nominatim,
		...overpass
	]);
}
function dedupeCandidates(list) {
	const seen = /* @__PURE__ */ new Set();
	return list.filter((c) => {
		const key = `${c.lat.toFixed(5)},${c.lng.toFixed(5)}`;
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}
async function searchGooglePlaces(query, clientKey) {
	const key = clientKey || process.env.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_PLACES_API_KEY;
	if (!key) return [];
	try {
		const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"X-Goog-Api-Key": key,
				"X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.googleMapsUri"
			},
			body: JSON.stringify({
				textQuery: query.includes("淡水") || query.includes("淡江") ? query : `${query} 淡水 淡江`,
				languageCode: "zh-TW",
				regionCode: "TW",
				maxResultCount: 8,
				locationBias: { circle: {
					center: {
						latitude: MAP_CENTER[0],
						longitude: MAP_CENTER[1]
					},
					radius: 1200
				} }
			}),
			signal: AbortSignal.timeout(7e3)
		});
		if (!res.ok) return [];
		return ((await res.json()).places ?? []).map((place) => {
			const lat = place.location?.latitude;
			const lng = place.location?.longitude;
			if (lat == null || lng == null) return null;
			const cand = toCandidate(place.displayName?.text || query, place.formattedAddress || "", lat, lng, "google");
			if (place.googleMapsUri) cand.googleMapsUrl = place.googleMapsUri;
			return cand;
		}).filter((c) => c !== null);
	} catch {
		return [];
	}
}
async function searchPhoton(q) {
	const url = new URL("https://photon.komoot.io/api/");
	url.searchParams.set("q", q);
	url.searchParams.set("lat", String(MAP_CENTER[0]));
	url.searchParams.set("lon", String(MAP_CENTER[1]));
	url.searchParams.set("limit", "8");
	url.searchParams.set("lang", "zh");
	try {
		const res = await fetch(url, {
			headers: {
				"User-Agent": "TKU-Food-Map/1.0",
				Accept: "application/json"
			},
			signal: AbortSignal.timeout(7e3)
		});
		if (!res.ok) return [];
		return ((await res.json()).features ?? []).map((f) => {
			const coords = f.geometry?.coordinates;
			if (!coords || coords.length < 2) return null;
			const lng = coords[0];
			const lat = coords[1];
			const p = f.properties ?? {};
			const address = [
				p.housenumber,
				p.street,
				p.district,
				p.city
			].filter(Boolean).join(" ");
			return toCandidate(p.name || q, address, lat, lng, "photon");
		}).filter((c) => c !== null);
	} catch {
		return [];
	}
}
async function searchNominatim(q) {
	const url = new URL("https://nominatim.openstreetmap.org/search");
	url.searchParams.set("format", "jsonv2");
	url.searchParams.set("q", q);
	url.searchParams.set("limit", "6");
	url.searchParams.set("countrycodes", "tw");
	url.searchParams.set("viewbox", "121.4442,25.1808,121.4574,25.1705");
	url.searchParams.set("bounded", "0");
	try {
		const res = await fetch(url, {
			headers: {
				"User-Agent": "TKU-Food-Map/1.0",
				Accept: "application/json"
			},
			signal: AbortSignal.timeout(7e3)
		});
		if (!res.ok) return [];
		return (await res.json()).map((hit) => toCandidate(hit.name || q, hit.display_name, Number(hit.lat), Number(hit.lon), "nominatim"));
	} catch {
		return [];
	}
}
function toCandidate(name, address, lat, lng, source) {
	return {
		name,
		address,
		lat,
		lng,
		area: detectArea(lat, lng),
		inBounds: inAcceptBounds(lat, lng),
		source,
		googleMapsUrl: googleCoordUrl(lat, lng, name)
	};
}
async function searchOverpass(q) {
	const name = q.replace(/["\\]/g, "").slice(0, 40);
	if (name.length < 2) return [];
	const body = `[out:json][timeout:8];
(
  nwr["name"~"${name}",i](25.1714,121.4434,25.1808,121.4538);
);
out center 8;`;
	try {
		const res = await fetch("https://overpass-api.de/api/interpreter", {
			method: "POST",
			headers: {
				"User-Agent": "TKU-Food-Map/1.0",
				"Content-Type": "text/plain"
			},
			body,
			signal: AbortSignal.timeout(9e3)
		});
		if (!res.ok) return [];
		return ((await res.json()).elements ?? []).map((el) => {
			const lat = el.lat ?? el.center?.lat;
			const lng = el.lon ?? el.center?.lon;
			if (lat == null || lng == null) return null;
			const tags = el.tags ?? {};
			const address = tags["addr:full"] || [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
			return toCandidate(tags.name || q, address, lat, lng, "nominatim");
		}).filter((c) => c !== null);
	} catch {
		return [];
	}
}
//#endregion
export { addSpot_createServerFn_handler, endorseSpot_createServerFn_handler, geocodeAddress_createServerFn_handler, listSpots_createServerFn_handler, resolveMapsLink_createServerFn_handler, searchPlaces_createServerFn_handler };
