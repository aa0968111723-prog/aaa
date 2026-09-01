import { o as __toESM } from "../_runtime.mjs";
import { g as detectArea, h as assignSpotNumbers, n as AREA_HINT, r as AREA_LABEL, t as AREAS, y as inAcceptBounds } from "./geo-csE52wry.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { _ as ChevronDown, a as Search, c as MapPin, h as Copy, i as Share2, l as LoaderCircle, p as ExternalLink, v as Check } from "../_libs/lucide-react.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as endorseSpot, c as resolveMapsLink, i as addSpot, l as searchPlaces, o as geocodeAddress, r as Route$1, s as listSpots } from "./router-HV7WeVxP.mjs";
import { a as ShareQr, d as readGoogleKey, f as sharePartnerForm, i as Input, n as ClubMascots, o as Textarea, r as FoodMap, s as cn, t as Button, u as partnerFormUrl } from "./share-aqGexkkR.mjs";
import { n as matchKnownShops, t as findKnownShop } from "./known-shops-BY2unGf-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DWqCSDda.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function normalizeName(value) {
	return value.replace(/\s+/g, "").toLowerCase();
}
function QuickAddForm({ spots, onCreated, onEndorseExisting }) {
	const [name, setName] = (0, import_react.useState)("");
	const [dish, setDish] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [addressInput, setAddressInput] = (0, import_react.useState)("");
	const [mapsLink, setMapsLink] = (0, import_react.useState)("");
	const [candidates, setCandidates] = (0, import_react.useState)([]);
	const [googleUrl, setGoogleUrl] = (0, import_react.useState)(null);
	const [draft, setDraft] = (0, import_react.useState)(null);
	const [advanced, setAdvanced] = (0, import_react.useState)(false);
	const [pickMode, setPickMode] = (0, import_react.useState)(false);
	const appliedQuery = (0, import_react.useRef)("");
	const existingHits = (0, import_react.useMemo)(() => {
		const q = normalizeName(name);
		if (q.length < 2) return [];
		return spots.filter((spot) => {
			const n = normalizeName(spot.name);
			return n.includes(q) || q.includes(n);
		});
	}, [name, spots]);
	const searchMut = useMutation({
		mutationFn: (query) => {
			const googleKey = readGoogleKey();
			return searchPlaces({ data: {
				query,
				googleKey: googleKey || void 0
			} });
		},
		onSuccess: (res, query) => {
			const inBound = res.candidates.filter((c) => Boolean(c.inBounds && c.area));
			setCandidates(res.candidates);
			setGoogleUrl(res.googleUrl);
			if (inBound.length === 1) {
				applyCandidate(inBound[0], query);
				toast.success(`已對上${AREA_LABEL[inBound[0].area]}`);
			} else if (inBound.length === 0) {
				setAdvanced(true);
				toast("沒找到店，貼 Google 連結或在地圖上點位置。");
			}
		},
		onError: () => {
			setAdvanced(true);
			toast.error("搜尋暫時失敗，請改貼 Google 地圖連結。");
		}
	});
	(0, import_react.useEffect)(() => {
		const q = name.trim();
		if (q.length < 2) {
			if (!draft) setCandidates([]);
			return;
		}
		if (appliedQuery.current === q) return;
		if (spots.some((spot) => {
			const n = normalizeName(spot.name);
			const query = normalizeName(q);
			return n.includes(query) || query.includes(n);
		})) return;
		const local = matchKnownShops(q);
		if (local.length) setCandidates(local);
		if (local.length === 1 && local[0].area) {
			applyCandidate(local[0], q);
			toast.success(`已對上${AREA_LABEL[local[0].area]}`);
			return;
		}
		const timer = window.setTimeout(() => {
			if (appliedQuery.current === q) return;
			searchMut.mutate(q);
		}, 380);
		return () => window.clearTimeout(timer);
	}, [name]);
	const resolveMut = useMutation({
		mutationFn: (url) => resolveMapsLink({ data: { url } }),
		onSuccess: (res) => {
			if (!res.ok) {
				toast.error(res.error);
				return;
			}
			setDraft({
				lat: res.lat,
				lng: res.lng,
				area: res.area,
				googleMapsUrl: res.googleMapsUrl,
				source: "google_url"
			});
			toast.success(`已對上${AREA_LABEL[res.area]}`);
		}
	});
	const addressMut = useMutation({
		mutationFn: (address) => geocodeAddress({ data: { address } }),
		onSuccess: (res) => {
			if (!res.ok) {
				toast.error(res.error);
				setCandidates(res.candidates ?? []);
				setPickMode(true);
				return;
			}
			setCandidates(res.candidates);
			if (res.candidates.length === 1 && res.candidates[0].area) applyCandidate(res.candidates[0]);
		}
	});
	const addMut = useMutation({
		mutationFn: () => {
			if (!draft) throw new Error("還沒標位置");
			if (!name.trim()) throw new Error("請填店名");
			return addSpot({ data: {
				name: name.trim(),
				area: draft.area,
				lat: draft.lat,
				lng: draft.lng,
				address: draft.address || addressInput || void 0,
				googleMapsUrl: draft.googleMapsUrl,
				dish: dish.trim() || void 0,
				note: note.trim() || void 0,
				category: "other",
				placeSource: draft.source,
				relativeNote: draft.relativeNote
			} });
		},
		onSuccess: () => {
			toast.success("已收下，謝謝推薦");
			setName("");
			setDish("");
			setNote("");
			setAddressInput("");
			setMapsLink("");
			setCandidates([]);
			setDraft(null);
			setGoogleUrl(null);
			setAdvanced(false);
			setPickMode(false);
			appliedQuery.current = "";
			onCreated();
		},
		onError: (err) => toast.error(err.message || "新增失敗")
	});
	const inBoundCandidates = (0, import_react.useMemo)(() => candidates.filter((c) => c.inBounds && c.area), [candidates]);
	function applyCandidate(c, query) {
		if (!c.inBounds || !c.area) {
			toast.error("這筆不在三區裡。請改點地圖，或貼 Google 連結。");
			setAdvanced(true);
			return;
		}
		const shop = c.source === "known" ? findKnownShop(c.name) : null;
		setDraft({
			lat: c.lat,
			lng: c.lng,
			area: c.area,
			address: c.address,
			googleMapsUrl: c.googleMapsUrl,
			relativeNote: shop?.relativeNote,
			source: "geocode"
		});
		if (shop) {
			setName(shop.name);
			appliedQuery.current = shop.name;
			if (!dish.trim()) setDish(shop.dish);
			setAddressInput(shop.address);
		} else {
			appliedQuery.current = (query ?? name.trim()) || c.name;
			if (c.name && !name.trim()) setName(c.name);
			if (c.address) setAddressInput(c.address);
		}
	}
	function onPick(lat, lng) {
		if (!inAcceptBounds(lat, lng)) {
			toast.error("這點超出三區範圍，請點近一點。");
			return;
		}
		const area = detectArea(lat, lng);
		if (!area) {
			toast.error("請點在大學城、金雞母或大田寮的巷弄上。");
			return;
		}
		setDraft({
			lat,
			lng,
			area,
			source: "map_tap"
		});
		toast.success(`已標在${AREA_LABEL[area]}`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "space-y-3",
		onSubmit: (e) => {
			e.preventDefault();
			if (existingHits[0] && onEndorseExisting) {
				onEndorseExisting(existingHits[0]);
				setName("");
				setDish("");
				setNote("");
				setDraft(null);
				appliedQuery.current = "";
				return;
			}
			addMut.mutate();
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ink",
					children: "店名"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: name,
						onChange: (e) => {
							appliedQuery.current = "";
							setDraft(null);
							setName(e.target.value);
						},
						placeholder: "打店名就會找，例如：香豆富",
						required: true,
						autoComplete: "off",
						enterKeyHint: "search"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "secondary",
						className: "shrink-0",
						disabled: name.trim().length < 2 || searchMut.isPending,
						onClick: () => searchMut.mutate(name.trim()),
						children: [searchMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}), "找店"]
					})]
				})]
			}),
			existingHits.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-accent bg-lime/30 px-3 py-2 text-sm text-ink",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-1.5 text-xs text-muted",
					children: "這家已在清點，點一下就算推"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-1",
					children: existingHits.map((spot) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "w-full rounded-md px-2 py-1.5 text-left font-medium hover:bg-surface",
						onClick: () => {
							onEndorseExisting?.(spot);
							setName("");
							setDraft(null);
							appliedQuery.current = "";
						},
						children: [spot.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 text-xs font-normal text-muted",
							children: AREA_LABEL[spot.area]
						})]
					}) }, spot.id))
				})]
			}) : null,
			googleUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: googleUrl,
				target: "_blank",
				rel: "noreferrer",
				className: "inline-flex text-sm text-accent underline-offset-4 hover:underline",
				children: [
					"在 Google 地圖搜尋「",
					name,
					"」"
				]
			}) : null,
			existingHits.length === 0 && inBoundCandidates.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-1.5",
				children: inBoundCandidates.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => applyCandidate(c),
					className: cn("w-full rounded-lg border border-line bg-bg px-3 py-2 text-left text-sm", draft?.lat === c.lat && draft?.lng === c.lng && "border-accent"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-medium text-ink",
						children: c.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block text-xs text-muted",
						children: [
							c.area ? AREA_LABEL[c.area] : "範圍外",
							" · ",
							c.address
						]
					})]
				}) }, `${c.lat}-${c.lng}-${c.name}`))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ink",
					children: "必吃（可空）"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: dish,
					onChange: (e) => setDish(e.target.value),
					placeholder: "例如：麻辣鴨血臭豆腐"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ink",
					children: "一句話（可空）"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					value: note,
					onChange: (e) => setNote(e.target.value),
					placeholder: "便宜、出餐快，下課很適合",
					className: "min-h-16"
				})]
			}),
			draft ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink",
				children: [
					"將標在",
					AREA_LABEL[draft.area],
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: AREA_HINT[draft.area]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "打店名就會自動找位置。對上就能送出。"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "flex min-h-11 w-full items-center justify-between rounded-lg px-1 py-1 text-left text-sm text-muted",
				onClick: () => setAdvanced((v) => !v),
				children: ["找不到店，幫我標位置", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: cn("size-4 transition-transform", advanced && "rotate-180") })]
			}),
			advanced ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 rounded-xl border border-line bg-bg p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-ink",
							children: "Google 地圖連結"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: mapsLink,
								onChange: (e) => setMapsLink(e.target.value),
								placeholder: "從 Google 地圖分享貼上"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "secondary",
								className: "shrink-0",
								disabled: mapsLink.trim().length < 8 || resolveMut.isPending,
								onClick: () => resolveMut.mutate(mapsLink.trim()),
								children: resolveMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : "讀取"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-ink",
							children: "地址"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: addressInput,
								onChange: (e) => setAddressInput(e.target.value),
								placeholder: "店家門牌"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "secondary",
								className: "shrink-0",
								disabled: addressInput.trim().length < 4 || addressMut.isPending,
								onClick: () => addressMut.mutate(addressInput.trim()),
								children: "對位"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: pickMode ? "default" : "secondary",
						className: "w-full",
						onClick: () => setPickMode((v) => !v),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {}), pickMode ? "收起地圖" : "在地圖上點相對位置"]
					}),
					pickMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-56 overflow-hidden rounded-xl border border-line md:h-72",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FoodMap, {
							spots,
							selectedId: null,
							onSelect: () => void 0,
							pickMode: true,
							onPick,
							filterArea: "all"
						})
					}) : null,
					draft ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-1",
						children: AREAS.map((area) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setDraft({
								...draft,
								area
							}),
							className: cn("rounded-full border px-2.5 py-1 text-xs", draft.area === area ? "border-accent bg-accent text-accent-foreground" : "border-line text-muted"),
							children: AREA_LABEL[area]
						}, area))
					}) : null
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "submit",
				className: "w-full",
				disabled: addMut.isPending || !name.trim() || !draft && !(existingHits[0] && onEndorseExisting),
				children: [addMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : null, existingHits[0] ? "這家我推" : "送出推薦"]
			})
		]
	});
}
var ENDORSED_KEY = "tku-food-endorsed-ids";
function readEndorsed() {
	try {
		const raw = localStorage.getItem(ENDORSED_KEY);
		if (!raw) return /* @__PURE__ */ new Set();
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return /* @__PURE__ */ new Set();
		return new Set(parsed.filter((id) => typeof id === "string"));
	} catch {
		return /* @__PURE__ */ new Set();
	}
}
function writeEndorsed(ids) {
	localStorage.setItem(ENDORSED_KEY, JSON.stringify([...ids]));
}
function PartnerCollect({ initialSpots }) {
	const queryClient = useQueryClient();
	const spotsQuery = useQuery({
		queryKey: ["spots"],
		queryFn: () => listSpots(),
		initialData: initialSpots
	});
	const spots = spotsQuery.data ?? [];
	const [endorsed, setEndorsed] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [pageUrl, setPageUrl] = (0, import_react.useState)("");
	const numbers = (0, import_react.useMemo)(() => assignSpotNumbers(spots), [spots]);
	(0, import_react.useEffect)(() => {
		setEndorsed(readEndorsed());
		setPageUrl(partnerFormUrl());
	}, []);
	const grouped = (0, import_react.useMemo)(() => {
		const buckets = {
			university_town: [],
			jinjimu: [],
			datianliao: []
		};
		for (const spot of spots) buckets[spot.area].push(spot);
		for (const area of AREAS) buckets[area].sort((a, b) => {
			if (b.endorseCount !== a.endorseCount) return b.endorseCount - a.endorseCount;
			return a.name.localeCompare(b.name, "zh-Hant");
		});
		return buckets;
	}, [spots]);
	const endorseMut = useMutation({
		mutationFn: (payload) => endorseSpot({ data: payload }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["spots"] });
		},
		onError: (err) => toast.error(err.message || "暫時沒記下，再點一次")
	});
	function toggle(spot, forceOn = false) {
		const already = endorsed.has(spot.id);
		if (forceOn && already) {
			toast.success(`已推 ${spot.name}`);
			return;
		}
		const next = new Set(endorsed);
		const turningOn = forceOn || !already;
		if (turningOn) next.add(spot.id);
		else next.delete(spot.id);
		setEndorsed(next);
		writeEndorsed(next);
		const delta = turningOn ? 1 : -1;
		queryClient.setQueryData(["spots"], (old) => (old ?? spots).map((s) => s.id === spot.id ? {
			...s,
			endorseCount: Math.max(0, s.endorseCount + delta)
		} : s));
		endorseMut.mutate({
			id: spot.id,
			delta
		});
		if (turningOn) toast.success(`已推 ${spot.name}`);
	}
	async function sharePage() {
		if (await sharePartnerForm(pageUrl || partnerFormUrl()) === "copied") toast.success("已複製，貼到 LINE 即可");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "club-header sticky top-0 z-30 border-b border-line px-3 py-2 md:px-5",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-xl items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-w-0 flex-1 items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClubMascots, { className: "h-8 w-14 shrink-0 md:h-12 md:w-20" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-sm font-bold leading-tight tracking-wide text-ink md:text-xl",
							children: "美食地圖製作收集"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs leading-tight text-ink/70",
							children: "大學城 · 金雞母 · 大田寮"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "secondary",
					size: "sm",
					className: "h-11 shrink-0 rounded-full px-3",
					onClick: () => void sharePage(),
					"aria-label": "傳給夥伴",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "max-md:hidden",
						children: "傳給夥伴"
					})]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto flex max-w-xl flex-col gap-5 px-3 py-5 md:px-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-xl border border-line bg-surface p-4 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-bold text-ink",
							children: "清點 · 打勾你推的店"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted",
							children: "吃過就點一下。要確認哪家，點右側開 Google 地圖。"
						})]
					}), spotsQuery.isLoading && spots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-6 text-sm text-muted",
						children: "讀取店家中…"
					}) : spots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-6 text-sm text-muted",
						children: "還沒有店。用下面表單加第一家。"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-5",
						children: AREAS.map((area) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoneList, {
							area,
							spots: grouped[area],
							endorsed,
							numbers,
							onToggle: (spot) => toggle(spot)
						}, area))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-xl border border-line bg-surface p-4 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-bold text-ink",
							children: "沒列到？加一家"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted",
							children: "打店名就會對位置。找不到再展開標點。"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuickAddForm, {
						spots,
						onCreated: () => {
							spotsQuery.refetch();
						},
						onEndorseExisting: (spot) => toggle(spot, true)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex items-center justify-center gap-2 text-xs text-ink/60",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5" }), "按右上角傳給夥伴，貼到 LINE 即可"]
				}),
				pageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareQr, { url: pageUrl }) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pb-8 text-center text-xs text-ink/40",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/map",
						className: "underline-offset-2 hover:underline",
						children: "後台地圖"
					})
				})
			]
		})]
	});
}
function ZoneList({ area, spots, endorsed, numbers, onToggle }) {
	if (spots.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: cn("mb-2 font-display text-sm font-bold", area === "university_town" && "text-zone-town", area === "jinjimu" && "text-zone-jin", area === "datianliao" && "text-zone-tian"),
		children: AREA_LABEL[area]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "space-y-1.5",
		children: spots.map((spot) => {
			const on = endorsed.has(spot.id);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("flex min-h-12 w-full items-center gap-2 rounded-xl border px-2 py-1.5", on ? "border-accent bg-lime/40" : "border-line bg-bg"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onToggle(spot),
					className: "flex min-h-11 min-w-0 flex-1 items-center gap-3 px-1 text-left",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cn("flex size-7 shrink-0 items-center justify-center rounded-full border", on ? "border-accent bg-accent text-accent-foreground" : "border-line bg-surface text-transparent"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "block font-medium text-ink",
								children: [numbers[spot.id] ? `${numbers[spot.id]}. ` : "", spot.name]
							}), spot.dish ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-muted",
								children: spot.dish
							}) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "shrink-0 text-xs text-muted",
							children: [spot.endorseCount, " 推"]
						})
					]
				}), spot.googleMapsUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: spot.googleMapsUrl,
					target: "_blank",
					rel: "noreferrer",
					"aria-label": `${spot.name} Google 地圖`,
					className: "flex size-11 shrink-0 items-center justify-center rounded-full text-ink/60 hover:bg-surface hover:text-ink",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-4" })
				}) : null]
			}) }, spot.id);
		})
	})] });
}
function Home() {
	const initialSpots = Route$1.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PartnerCollect, { initialSpots });
}
//#endregion
export { Home as component };
