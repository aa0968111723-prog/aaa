import { o as __toESM } from "../_runtime.mjs";
import { a as CAMPUS_POLYGON, c as LABEL_AT, f as ROADS, g as detectArea, h as assignSpotNumbers, i as CAMPUS_CENTER, l as MAP_BOUNDS, m as ZONE_POLYGONS, n as AREA_HINT, o as CATEGORIES, p as ZONE_COLOR, r as AREA_LABEL, s as CATEGORY_LABEL, t as AREAS, y as inAcceptBounds } from "./geo-csE52wry.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { a as Search, c as MapPin, d as FileSpreadsheet, f as FileImage, g as ClipboardList, h as Copy, i as Share2, l as LoaderCircle, m as Download, n as Table2, o as Plus, p as ExternalLink, r as Sparkles, s as MapPinned, u as FileText } from "../_libs/lucide-react.mjs";
import { n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as resolveMapsLink, i as addSpot, l as searchPlaces, n as Route, o as geocodeAddress, s as listSpots } from "./router-DbMqEOjs.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { a as ShareQr, c as grokDrawPrompt, d as readGoogleKey, f as sharePartnerForm, h as writeGoogleKey, i as Input, l as orderedSpots, m as spotsTsv, n as ClubMascots, o as Textarea, p as spotsCsv, r as FoodMap, s as cn, t as Button, u as partnerFormUrl } from "./share-aqGexkkR.mjs";
import { t as Drawer } from "../_libs/vaul.mjs";
import { t as toPng } from "../_libs/html-to-image.mjs";
import { t as require_jspdf_node_min } from "../_libs/jspdf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/map-BhnypQqg.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_jspdf_node_min = require_jspdf_node_min();
function Drawer$1({ shouldScaleBackground = false, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Drawer.Root, {
		shouldScaleBackground,
		...props
	});
}
Drawer.Trigger;
var DrawerPortal = Drawer.Portal;
Drawer.Close;
function DrawerOverlay({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Drawer.Overlay, {
		className: cn("fixed inset-0 z-[2000] bg-ink/40", className),
		...props
	});
}
function DrawerContent({ className, children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Drawer.Content, {
		className: cn("fixed inset-x-0 bottom-0 z-[2001] mt-24 flex h-[min(88dvh,680px)] flex-col rounded-t-3xl border border-line bg-surface outline-none", className),
		...props,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto mt-3 h-1 w-10 rounded-full bg-line md:hidden" }), children]
	})] });
}
function DrawerHeader({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("grid gap-1 px-5 pb-3 pt-4", className),
		...props
	});
}
function DrawerTitle({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Drawer.Title, {
		className: cn("font-display text-lg text-ink", className),
		...props
	});
}
function DrawerDescription({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Drawer.Description, {
		className: cn("text-sm text-muted", className),
		...props
	});
}
function AddSpotSheet({ open, onOpenChange, pickMode, onPickModeChange, picked, onPickedConsumed, onCreated }) {
	const [name, setName] = (0, import_react.useState)("");
	const [dish, setDish] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("other");
	const [relativeNote, setRelativeNote] = (0, import_react.useState)("");
	const [addressInput, setAddressInput] = (0, import_react.useState)("");
	const [mapsLink, setMapsLink] = (0, import_react.useState)("");
	const [candidates, setCandidates] = (0, import_react.useState)([]);
	const [googleUrl, setGoogleUrl] = (0, import_react.useState)(null);
	const [draft, setDraft] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!picked) return;
		if (!inAcceptBounds(picked.lat, picked.lng)) {
			toast.error("這點超出三區範圍，請點近一點。");
			onPickedConsumed();
			return;
		}
		const area = detectArea(picked.lat, picked.lng);
		if (!area) {
			toast.error("請點在大學城、金雞母或大田寮的巷弄上。");
			onPickedConsumed();
			return;
		}
		setDraft({
			lat: picked.lat,
			lng: picked.lng,
			area,
			source: "map_tap"
		});
		onPickModeChange(false);
		onOpenChange(true);
		onPickedConsumed();
	}, [
		picked,
		onPickModeChange,
		onPickedConsumed,
		onOpenChange
	]);
	const searchMut = useMutation({
		mutationFn: (query) => {
			const googleKey = readGoogleKey();
			return searchPlaces({ data: {
				query,
				googleKey: googleKey || void 0
			} });
		},
		onSuccess: (res) => {
			setCandidates(res.candidates);
			setGoogleUrl(res.googleUrl);
			if (res.candidates.filter((c) => c.inBounds).length === 0) toast("地圖資料庫沒找到這家店，請用 Google 連結或在地圖上點位置。");
		},
		onError: () => toast.error("搜尋暫時失敗，請改貼 Google 地圖連結。")
	});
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
			onPickModeChange(false);
			toast.success(`已對上${AREA_LABEL[res.area]}`);
		}
	});
	const addressMut = useMutation({
		mutationFn: (address) => geocodeAddress({ data: { address } }),
		onSuccess: (res) => {
			if (!res.ok) {
				toast.error(res.error);
				setCandidates(res.candidates ?? []);
				return;
			}
			setCandidates(res.candidates);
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
				relativeNote: relativeNote.trim() || void 0,
				googleMapsUrl: draft.googleMapsUrl,
				dish: dish.trim() || void 0,
				note: note.trim() || void 0,
				category,
				placeSource: draft.source
			} });
		},
		onSuccess: () => {
			toast.success("已加到地圖上");
			setName("");
			setDish("");
			setNote("");
			setRelativeNote("");
			setAddressInput("");
			setMapsLink("");
			setCandidates([]);
			setDraft(null);
			setGoogleUrl(null);
			onCreated();
			onOpenChange(false);
		},
		onError: (err) => toast.error(err.message || "新增失敗")
	});
	const inBoundCandidates = (0, import_react.useMemo)(() => candidates.filter((c) => c.inBounds && c.area), [candidates]);
	function choose(c) {
		if (!c.inBounds || !c.area) {
			toast.error("這筆不在三區裡。請改點地圖，或貼 Google 連結。");
			return;
		}
		setDraft({
			lat: c.lat,
			lng: c.lng,
			area: c.area,
			address: c.address,
			googleMapsUrl: c.googleMapsUrl,
			source: "geocode"
		});
		if (c.address) setAddressInput(c.address);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Drawer$1, {
		open,
		onOpenChange: (v) => {
			onOpenChange(v);
			if (!v) onPickModeChange(false);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerTitle, { children: "推薦一家店" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerDescription, { children: "先找店名。沒找到就貼 Google 連結，或在地圖上點位置。" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "flex min-h-0 flex-1 flex-col",
			onSubmit: (e) => {
				e.preventDefault();
				addMut.mutate();
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "店名",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "shop-name",
								value: name,
								onChange: (e) => setName(e.target.value),
								placeholder: "例如：椒麻雞大王",
								required: true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "secondary",
								className: "shrink-0",
								disabled: name.trim().length < 2 || searchMut.isPending,
								onClick: () => searchMut.mutate(name.trim()),
								children: [searchMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}), "找店"]
							})]
						})
					}),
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
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: "輸入店名後按找店；沒找到就用下方 Google 連結或地圖點位。"
					}),
					inBoundCandidates.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-1.5",
						children: inBoundCandidates.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => choose(c),
							className: cn("w-full rounded-lg border border-line bg-surface px-3 py-2 text-left text-sm", draft?.lat === c.lat && draft?.lng === c.lng && "border-accent"),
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Google 地圖連結",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "地址",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: addressInput,
								onChange: (e) => setAddressInput(e.target.value),
								placeholder: "店家門牌，找不到再填"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "secondary",
								className: "shrink-0",
								disabled: addressInput.trim().length < 4 || addressMut.isPending,
								onClick: () => addressMut.mutate(addressInput.trim()),
								children: "對位"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: pickMode ? "default" : "secondary",
						className: "w-full",
						onClick: () => {
							onPickModeChange(true);
							onOpenChange(false);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {}), "在地圖上點相對位置"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "相對位置說明",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: relativeNote,
							onChange: (e) => setRelativeNote(e.target.value),
							placeholder: "例如：北新路 182 巷口、學府路體育館旁"
						})
					}),
					draft ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink",
						children: [
							"將標在",
							AREA_LABEL[draft.area],
							"（",
							draft.lat.toFixed(5),
							", ",
							draft.lng.toFixed(5),
							"）",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted",
								children: AREA_HINT[draft.area]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 flex flex-wrap gap-1",
								children: AREAS.map((area) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setDraft({
										...draft,
										area
									}),
									className: cn("rounded-full border px-2.5 py-1 text-xs", draft.area === area ? "border-accent bg-accent text-accent-foreground" : "border-line text-muted"),
									children: AREA_LABEL[area]
								}, area))
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: "還沒有座標。請找店、貼連結，或點地圖。"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "分類",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setCategory(c),
								className: cn("rounded-full border px-2.5 py-1 text-xs", category === c ? "border-accent bg-accent text-accent-foreground" : "border-line text-muted"),
								children: CATEGORY_LABEL[c]
							}, c))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "推薦吃什麼",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: dish,
							onChange: (e) => setDish(e.target.value),
							placeholder: "無骨椒麻雞腿飯"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "給同學的一句話",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: note,
							onChange: (e) => setNote(e.target.value),
							placeholder: "便宜、出餐快，下課很適合"
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-t border-line px-5 py-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					className: "w-full",
					disabled: !draft || addMut.isPending || !name.trim(),
					children: [addMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : null, "放到地圖上"]
				})
			})]
		})] })
	});
}
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm font-medium text-ink",
			children: label
		}), children]
	});
}
var POSTER_W = 1485;
var POSTER_H = 1050;
var MAP_W = 860;
var MAP_H = 780;
var PAD = 28;
function project(lat, lng) {
	return [(lng - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west) * 804 + PAD, (MAP_BOUNDS.north - lat) / (MAP_BOUNDS.north - MAP_BOUNDS.south) * 724 + PAD];
}
function ringPath(ring) {
	return ring.map((pt, i) => {
		const [x, y] = project(pt[0], pt[1]);
		return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
	}).join(" ") + " Z";
}
function stamp() {
	const d = /* @__PURE__ */ new Date();
	const p = (n) => String(n).padStart(2, "0");
	return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
}
async function capture(node) {
	await document.fonts.ready;
	return toPng(node, {
		pixelRatio: 2,
		cacheBust: true,
		backgroundColor: "#fff4c8",
		width: POSTER_W,
		height: POSTER_H,
		skipFonts: true
	});
}
function downloadUrl(dataUrl, filename) {
	const a = document.createElement("a");
	a.href = dataUrl;
	a.download = filename;
	a.click();
}
function ExportSheet({ spots }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const posterRef = (0, import_react.useRef)(null);
	const numbers = assignSpotNumbers(spots);
	async function run(kind) {
		const node = posterRef.current;
		if (!node) return;
		setBusy(kind);
		try {
			await new Promise((r) => requestAnimationFrame(() => r()));
			const dataUrl = await capture(node);
			const base = `美食地圖製作收集-${stamp()}`;
			if (kind === "png") downloadUrl(dataUrl, `${base}.png`);
			else {
				const pdf = new import_jspdf_node_min.jsPDF({
					orientation: "landscape",
					unit: "mm",
					format: "a4"
				});
				const w = pdf.internal.pageSize.getWidth();
				const h = pdf.internal.pageSize.getHeight();
				pdf.addImage(dataUrl, "PNG", 0, 0, w, h);
				pdf.save(`${base}.pdf`);
			}
			toast.success(kind === "png" ? "已下載 PNG" : "已下載 PDF");
		} catch {
			toast.error("匯出失敗，請再試一次。");
		} finally {
			setBusy(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			variant: "secondary",
			size: "sm",
			className: "rounded-full",
			"aria-label": "匯出",
			onClick: () => setOpen(true),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hidden sm:inline",
				children: "匯出"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Drawer$1, {
			open,
			onOpenChange: setOpen,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerContent, {
				className: "h-[min(92dvh,820px)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerTitle, { children: "匯出海報" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerDescription, { children: "下載書籤風 A4 橫式海報，或複製生圖說明。" })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "min-h-0 flex-1 overflow-y-auto px-5 pb-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto h-[242px] w-[342px] overflow-hidden rounded-2xl border border-line md:h-[420px] md:w-[594px]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "origin-top-left scale-[0.23] md:scale-[0.4]",
								style: {
									width: POSTER_W,
									height: POSTER_H
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Poster, {
									spots,
									numbers
								})
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 border-t border-line px-5 py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								className: "flex-1",
								disabled: !!busy,
								onClick: () => void run("png"),
								children: [busy === "png" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileImage, {}), "PNG"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								className: "flex-1",
								variant: "secondary",
								disabled: !!busy,
								onClick: () => void run("pdf"),
								children: [busy === "pdf" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {}), "PDF"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								className: "flex-1",
								onClick: () => {
									navigator.clipboard.writeText(grokDrawPrompt(spots));
									toast.success("已複製生圖說明");
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {}), "生圖說明"]
							})
						]
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"aria-hidden": true,
			style: {
				position: "fixed",
				left: "-10000px",
				top: 0,
				width: POSTER_W,
				height: POSTER_H,
				pointerEvents: "none",
				zIndex: -1
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Poster, {
				ref: posterRef,
				spots,
				numbers
			})
		})
	] });
}
function Poster({ ref, spots, numbers }) {
	const grouped = AREAS.map((area) => ({
		area,
		items: spots.filter((s) => s.area === area).sort((a, b) => (numbers[a.id] ?? 0) - (numbers[b.id] ?? 0))
	}));
	const listSize = spots.length > 16 ? 13 : 15;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref,
		className: "club-header relative overflow-hidden text-ink",
		"data-poster": "true",
		style: {
			width: POSTER_W,
			height: POSTER_H
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute left-8 top-7 flex items-center gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClubMascots, { className: "h-28 w-44" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-5xl font-bold tracking-wide",
					children: "美食地圖製作收集"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-lg text-ink/75",
					children: "大學城 · 金雞母 · 大田寮"
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "absolute right-10 top-10 text-right text-sm text-ink/60",
				children: [
					"編號對店名",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
					"手機開 Google 地圖導航"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute bottom-8 left-8 right-8 top-40 flex gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-hidden rounded-[28px] border-2 border-line bg-surface shadow-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						width: MAP_W,
						height: MAP_H,
						viewBox: `0 0 ${MAP_W} ${MAP_H}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								width: MAP_W,
								height: MAP_H,
								fill: "#fffdf4"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: ringPath(CAMPUS_POLYGON),
								fill: "#e8eefc",
								stroke: "#9db0d4",
								strokeWidth: "2",
								strokeDasharray: "5 7"
							}),
							AREAS.map((area) => ZONE_POLYGONS[area].map((ring, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: ringPath(ring),
								fill: ZONE_COLOR[area],
								fillOpacity: "0.28",
								stroke: ZONE_COLOR[area],
								strokeWidth: "2.5"
							}, `${area}-${i}`))),
							ROADS.map((road) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
								fill: "none",
								stroke: "#7aa3e8",
								strokeWidth: "3",
								strokeLinecap: "round",
								points: road.line.map((pt) => project(pt[0], pt[1]).join(",")).join(" ")
							}, road.name)),
							AREAS.map((area) => {
								const [x, y] = project(LABEL_AT[area][0], LABEL_AT[area][1]);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
									x: x - 36,
									y: y - 14,
									width: "72",
									height: "28",
									rx: "14",
									fill: "#fffdf4",
									stroke: ZONE_COLOR[area],
									strokeWidth: "2"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x,
									y: y + 5,
									textAnchor: "middle",
									fontFamily: "Zen Maru Gothic, Noto Sans TC, sans-serif",
									fontSize: "14",
									fontWeight: "700",
									fill: ZONE_COLOR[area],
									children: AREA_LABEL[area]
								})] }, `label-${area}`);
							}),
							spots.map((spot) => {
								const [x, y] = project(spot.lat, spot.lng);
								const n = numbers[spot.id] ?? 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: x,
									cy: y,
									r: "13",
									fill: ZONE_COLOR[spot.area],
									stroke: "#fffdf4",
									strokeWidth: "3"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x,
									y: y + 5,
									textAnchor: "middle",
									fontFamily: "Zen Maru Gothic, Noto Sans TC, sans-serif",
									fontSize: "12",
									fontWeight: "700",
									fill: "#fff",
									children: n
								})] }, spot.id);
							}),
							(() => {
								const [cx, cy] = project(CAMPUS_CENTER[0], CAMPUS_CENTER[1]);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									x: cx,
									y: cy,
									textAnchor: "middle",
									fontFamily: "Zen Maru Gothic, Noto Sans TC, sans-serif",
									fontSize: "13",
									fill: "#5a6a88",
									letterSpacing: "3",
									children: "淡江大學"
								});
							})()
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex min-w-0 flex-1 flex-col gap-4 overflow-hidden rounded-[28px] border-2 border-line bg-surface p-6",
					children: grouped.map(({ area, items }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "min-h-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-xl font-bold",
							style: { color: ZONE_COLOR[area] },
							children: [AREA_LABEL[area], /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-2 text-sm font-medium text-ink/50",
								children: [items.length, " 家"]
							})]
						}), items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: "還沒有推薦"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 space-y-1.5",
							children: items.map((spot) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-baseline gap-2 leading-snug",
								style: { fontSize: listSize },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white",
										style: { background: ZONE_COLOR[spot.area] },
										children: numbers[spot.id]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: spot.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "truncate text-sm text-muted",
										children: [spot.dish ? `${spot.dish} · ` : "", spot.relativeNote || spot.address || AREA_LABEL[spot.area]]
									})
								]
							}, spot.id))
						})]
					}, area))
				})]
			})
		]
	});
}
function PartnerShareSheet() {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [url, setUrl] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (open) setUrl(partnerFormUrl());
	}, [open]);
	async function share() {
		if (await sharePartnerForm(url || partnerFormUrl()) === "copied") toast.success("已複製，貼到 LINE 即可");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		variant: "secondary",
		size: "sm",
		className: "rounded-full",
		"aria-label": "傳給夥伴",
		onClick: () => setOpen(true),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "hidden sm:inline",
			children: "傳給夥伴"
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Drawer$1, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerContent, {
			className: "h-[min(88dvh,640px)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerTitle, { children: "傳給夥伴填表" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerDescription, { children: "夥伴只會看到清點和表單，看不到後台地圖。用 LINE 或 QR 傳這個連結。" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5",
				children: [url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareQr, { url }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						className: "w-full",
						onClick: () => void share(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {}), "複製 LINE 文字"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "secondary",
						className: "w-full",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, {}), "開啟表單"]
						})
					})]
				})]
			})]
		})
	})] });
}
function PinsSheet({ spots }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [key, setKey] = (0, import_react.useState)("");
	const rows = orderedSpots(spots);
	(0, import_react.useEffect)(() => {
		if (open) setKey(readGoogleKey());
	}, [open]);
	async function copy(text, ok) {
		await navigator.clipboard.writeText(text);
		toast.success(ok);
	}
	function downloadCsv() {
		const blob = new Blob([`\uFEFF${spotsCsv(spots)}`], { type: "text/csv;charset=utf-8" });
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);
		a.download = "美食地圖標點.csv";
		a.click();
		URL.revokeObjectURL(a.href);
		toast.success("已下載 CSV");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		variant: "secondary",
		size: "sm",
		className: "rounded-full",
		"aria-label": "標點表",
		onClick: () => setOpen(true),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "hidden sm:inline",
			children: "標點"
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Drawer$1, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerContent, {
			className: "h-[min(92dvh,760px)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerTitle, { children: "標點表 · 給生圖用" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerDescription, { children: "複製地址與座標，貼給 Grok 畫海報。PNG／PDF 用「匯出」。" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 pb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-ink",
							children: "Google Places 金鑰（選填）"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: key,
							onChange: (e) => {
								setKey(e.target.value);
								writeGoogleKey(e.target.value);
							},
							placeholder: "只存在這台瀏覽器，後台找店較準",
							autoComplete: "off",
							spellCheck: false
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								size: "sm",
								onClick: () => void copy(spotsTsv(spots), "已複製標點表"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {}), "複製表格"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								size: "sm",
								onClick: downloadCsv,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileSpreadsheet, {}), "CSV"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => void copy(grokDrawPrompt(spots), "已複製生圖說明"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {}), "複製生圖說明"]
							})
						]
					}),
					rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-8 text-sm text-muted",
						children: "還沒有店。請夥伴填表，或在地圖上推薦。"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto rounded-xl border border-line",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full min-w-[36rem] text-left text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "bg-bg text-xs text-muted",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-2 font-medium",
										children: "#"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-2 font-medium",
										children: "區"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-2 font-medium",
										children: "店名"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-2 font-medium",
										children: "地址"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-2 py-2 font-medium",
										children: "座標"
									})
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-t border-line",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-2 py-2 font-display font-bold text-ink",
										children: s.n
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-2 py-2 text-xs",
										children: AREA_LABEL[s.area]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "px-2 py-2 font-medium text-ink",
										children: [s.name, s.dish ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-xs font-normal text-muted",
											children: s.dish
										}) : null]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-2 py-2 text-xs text-muted",
										children: s.address || s.relativeNote || "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "px-2 py-2 font-mono text-xs text-muted",
										children: [
											s.lat.toFixed(5),
											", ",
											s.lng.toFixed(5)
										]
									})
								]
							}, s.id)) })]
						})
					})
				]
			})]
		})
	})] });
}
var badgeVariants = cva("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", {
	variants: { tone: {
		town: "border-zone-town/30 bg-zone-town/15 text-zone-town",
		jin: "border-zone-jin/30 bg-zone-jin/15 text-zone-jin",
		water: "border-zone-water/40 bg-lemon/70 text-muted",
		tian: "border-zone-tian/30 bg-zone-tian/15 text-zone-tian",
		mute: "border-line bg-surface text-muted"
	} },
	defaultVariants: { tone: "mute" }
});
function Badge({ className, tone, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn(badgeVariants({
			tone,
			className
		})),
		...props
	});
}
var TONE = {
	university_town: "town",
	jinjimu: "jin",
	datianliao: "tian"
};
function SpotPanel({ spots, selectedId, onSelect, filterArea, numbers }) {
	const visible = spots.filter((s) => filterArea === "all" || s.area === filterArea).sort((a, b) => (numbers?.[a.id] ?? 0) - (numbers?.[b.id] ?? 0));
	const selected = spots.find((s) => s.id === selectedId) ?? null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: cn("flex min-h-0 flex-col border-t border-line bg-surface md:w-[22rem] md:border-l md:border-t-0", visible.length === 0 ? "max-md:flex-none" : "max-md:max-h-[32%]"),
		children: [selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpotDetail, {
			spot: selected,
			n: numbers?.[selected.id]
		}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-0 flex-1 overflow-y-auto",
			children: visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-5 py-6 text-sm text-muted",
				children: "這區還沒有店。當第一個推薦的人吧。"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-line",
				children: visible.map((spot) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onSelect(spot.id),
					className: cn("flex min-h-12 w-full items-start gap-2 px-4 py-3 text-left", selectedId === spot.id ? "bg-bg" : "hover:bg-bg/70"),
					children: [numbers?.[spot.id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-accent-foreground",
						children: numbers[spot.id]
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex w-full items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-ink",
								children: spot.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								tone: TONE[spot.area],
								children: AREA_LABEL[spot.area]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted",
							children: [CATEGORY_LABEL[spot.category], spot.dish ? ` · ${spot.dish}` : ""]
						})]
					})]
				}) }, spot.id))
			})
		})]
	});
}
function SpotDetail({ spot, n }) {
	const maps = spot.googleMapsUrl;
	const coord = `${spot.lat.toFixed(6)}, ${spot.lng.toFixed(6)}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "border-b border-line px-5 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-display text-lg text-ink",
					children: [n ? `${n}. ` : "", spot.name]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					tone: TONE[spot.area],
					children: AREA_LABEL[spot.area]
				})]
			}),
			spot.dish ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-ink",
				children: spot.dish
			}) : null,
			spot.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: spot.note
			}) : null,
			spot.relativeNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 flex items-start gap-1.5 text-xs text-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPinned, { className: "mt-0.5 size-3.5 shrink-0" }), spot.relativeNote]
			}) : null,
			spot.address ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: spot.address
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 font-mono text-xs text-muted",
				children: coord
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [maps ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "secondary",
					size: "sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: maps,
						target: "_blank",
						rel: "noreferrer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {}), "開 Google 地圖"]
					})
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "secondary",
					size: "sm",
					onClick: () => {
						navigator.clipboard.writeText(coord);
						toast.success("已複製座標");
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {}), "座標"]
				})]
			})
		]
	});
}
function MapStudio() {
	const initialSpots = Route.useLoaderData();
	const spotsQuery = useQuery({
		queryKey: ["spots"],
		queryFn: () => listSpots(),
		initialData: initialSpots
	});
	const spots = spotsQuery.data ?? [];
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [selectedId, setSelectedId] = (0, import_react.useState)(null);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [pickMode, setPickMode] = (0, import_react.useState)(false);
	const [picked, setPicked] = (0, import_react.useState)(null);
	const counts = (0, import_react.useMemo)(() => {
		const next = {
			all: spots.length,
			university_town: 0,
			jinjimu: 0,
			datianliao: 0
		};
		for (const s of spots) next[s.area] += 1;
		return next;
	}, [spots]);
	const onSelect = (0, import_react.useCallback)((id) => setSelectedId(id), []);
	const onPick = (0, import_react.useCallback)((lat, lng) => {
		setPicked({
			lat,
			lng
		});
	}, []);
	const numbers = (0, import_react.useMemo)(() => assignSpotNumbers(spots), [spots]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-dvh flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "club-header relative z-30 border-b border-line px-3 py-2 md:px-5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-w-0 items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClubMascots, { className: "h-12 w-20 shrink-0 md:h-14 md:w-24" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-lg font-bold leading-tight tracking-wide text-ink md:text-2xl",
								children: "美食地圖製作收集"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-[11px] text-ink/70",
								children: "後台 · 傳表單給夥伴 · 這裡標點匯出"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex shrink-0 items-center gap-1 sm:gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PartnerShareSheet, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PinsSheet, { spots }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExportSheet, { spots }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								className: "rounded-full shadow-sm",
								"aria-label": "推薦",
								onClick: () => setOpen(true),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline",
									children: "推薦"
								})]
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-1 overflow-x-auto border-b border-line bg-surface/80 px-3 py-2 md:px-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterChip, {
					active: filter === "all",
					onClick: () => setFilter("all"),
					label: `全部 ${counts.all}`
				}), AREAS.map((area) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterChip, {
					active: filter === area,
					onClick: () => setFilter(area),
					label: `${AREA_LABEL[area]} ${counts[area]}`,
					area
				}, area))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-0 flex-1 flex-col md:flex-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative z-0 min-h-0 min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FoodMap, {
						spots,
						selectedId,
						onSelect,
						pickMode,
						onPick,
						filterArea: filter,
						numbers
					}), pickMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute bottom-5 left-1/2 z-[1200] -translate-x-1/2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							className: "rounded-full shadow-md",
							onClick: () => {
								setPickMode(false);
								setOpen(true);
							},
							children: "取消標點"
						})
					}) : null]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpotPanel, {
					spots,
					selectedId,
					onSelect: (id) => setSelectedId(id),
					filterArea: filter,
					numbers
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddSpotSheet, {
				open,
				onOpenChange: setOpen,
				pickMode,
				onPickModeChange: setPickMode,
				picked,
				onPickedConsumed: () => setPicked(null),
				onCreated: () => {
					spotsQuery.refetch();
				}
			})
		]
	});
}
function FilterChip({ active, onClick, label, area }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: cn("h-9 shrink-0 rounded-full border px-3 text-xs font-medium", active ? "border-accent bg-accent text-accent-foreground" : "border-line bg-surface text-ink", area === "university_town" && !active && "text-zone-town", area === "jinjimu" && !active && "text-zone-jin", area === "datianliao" && !active && "text-zone-tian"),
		children: label
	});
}
//#endregion
export { MapStudio as component };
