//#region src/events.ts
var e = {
	DRAWER_BEFORE_CLOSE: "drawer:before-close",
	DRAWER_BEFORE_OPEN: "drawer:before-open",
	SHEET_BEFORE_CLOSE: "sheet:before-close",
	SHEET_BEFORE_OPEN: "sheet:before-open",
	MODAL_BEFORE_CLOSE: "modal:before-close",
	MODAL_BEFORE_OPEN: "modal:before-open",
	SPINBUTTON_CHANGE: "spinbutton:change",
	TOAST_OPEN: "toast:open",
	TOAST_CLOSE: "toast:close",
	DISCLOSURE_BUTTON_OPEN: "disclosure-button:open",
	DISCLOSURE_BUTTON_CLOSE: "disclosure-button:close",
	DRILLDOWN_OPEN: "drilldown:open",
	DRILLDOWN_CLOSE: "drilldown:close",
	DROPZONE_CHANGE: "dropzone:change",
	DROPZONE_REJECT: "dropzone:reject",
	SWITCH_ACTIVATE: "switch:activate",
	SWITCH_DEACTIVATE: "switch:deactivate",
	ACCORDION_OPEN: "accordion:open",
	ACCORDION_CLOSE: "accordion:close",
	COMBOBOX_LOADING: "combobox:loading",
	COMBOBOX_LOADED: "combobox:loaded",
	COMBOBOX_UPDATE: "combobox:update",
	COMBOBOX_SUBMIT: "combobox:submit",
	COMBOBOX_EMPTY: "combobox:empty",
	WINDOWSPLITTER_CHANGE: "windowsplitter:change",
	SLIDER_CHANGE: "slider:change",
	SNAKE_EAT: "snake:eat",
	SNAKE_OVER: "snake:over",
	SNAKE_REPLAY: "snake:replay",
	CALENDAR_RENDER: "calendar:render",
	CALENDAR_BEFORE_CHANGE: "calendar:before-change",
	CALENDAR_CHANGE: "calendar:change",
	TABS_BEFORE_ACTIVATE: "tabs:before-activate",
	TABS_ACTIVATE: "tabs:activate",
	TABS_DELETE: "tabs:delete",
	CART_BEFORE_ADD: "cart:before-add",
	CART_BEFORE_UPDATE: "cart:before-update",
	CART_UPDATE: "cart:update",
	VARIANT_CHANGE: "variant:change"
}, t = (e, t, n, r = {}) => {
	let { bubbles: i = !0, cancelable: a = !0 } = r;
	return e.dispatchEvent(new CustomEvent(t, {
		bubbles: i,
		cancelable: a,
		detail: n
	}));
}, n = (e, n, r) => {
	let i = [], a = !0, o = (e) => {
		if (!a) throw Error(`${n}: call waitUntil() synchronously in the listener`);
		i.push(e);
	}, s = t(e, n, {
		...r,
		waitUntil: o
	}, { bubbles: !1 });
	return a = !1, s ? i.length === 0 || Promise.allSettled(i).then((e) => e.every((e) => e.status === "fulfilled")) : !1;
}, r = (e) => {
	let t = null;
	return (r, i, a) => {
		if (t) return t;
		let o = n(e, r, i);
		if (o === !1) return Promise.resolve(!1);
		let s = o === !0 ? a() : o.then((e) => e && a());
		return typeof s == "boolean" ? Promise.resolve(s) : (t = s.finally(() => {
			t = null;
		}), t);
	};
}, i = 50, a = (e, t = {}) => {
	let { signal: n, host: r, target: a, start: o, move: s, end: c } = t, l = null, u = ({ startX: e, startY: t, samples: n }) => {
		let r = n[0], i = n[n.length - 1], a = i.time - r.time, o = {
			dx: i.x - e,
			dy: i.y - t,
			vx: 0,
			vy: 0
		};
		return a <= 0 ? o : {
			...o,
			vx: (i.x - r.x) / a,
			vy: (i.y - r.y) / a
		};
	}, d = ({ samples: e }, { clientX: t, clientY: n, timeStamp: r }) => {
		let a = r - i;
		for (e.push({
			x: t,
			y: n,
			time: r
		}); e.length > 1 && e[0].time < a;) e.shift();
	}, f = (e) => {
		let { pointerId: t, $target: n } = e;
		l = null, r?.removeAttribute("dragging"), n.hasPointerCapture(t) && n.releasePointerCapture(t);
	}, p = (e) => {
		let { button: t, pointerId: n, clientX: i, clientY: s, timeStamp: c } = e;
		if (l || t !== 0) return;
		let u = a ? a(e) : e.currentTarget;
		if (!u) return;
		let d = {
			pointerId: n,
			$target: u,
			startX: i,
			startY: s,
			samples: [{
				x: i,
				y: s,
				time: c
			}]
		};
		l = d, r?.setAttribute("dragging", ""), u.setPointerCapture(n), o?.(e) === !1 && f(d);
	}, m = (e) => {
		let t = l;
		t && e.pointerId === t.pointerId && (d(t, e), s?.(e, u(t)));
	}, h = (e) => {
		let t = l, { pointerId: n, type: r } = e;
		if (!t || n !== t.pointerId) return;
		let i = r !== "pointerup";
		i || d(t, e);
		let a = {
			...u(t),
			canceled: i
		};
		f(t), c?.(e, a);
	}, g = [
		["pointerdown", p],
		["pointermove", m],
		["pointerup", h],
		["pointercancel", h],
		["lostpointercapture", h]
	], _ = () => {
		l && f(l);
	};
	return g.forEach(([t, r]) => {
		e.addEventListener(t, r, { signal: n });
	}), n?.addEventListener("abort", _, { once: !0 }), { cancel: _ };
}, o = (e, t) => {
	let { signal: n, dismiss: r } = t;
	e.addEventListener("cancel", (e) => {
		e.cancelable && (e.preventDefault(), r());
	}, { signal: n }), "closedBy" in HTMLDialogElement.prototype || e.addEventListener("click", (t) => {
		let { target: n, clientX: i, clientY: a } = t;
		if (!e.open || n !== e || e.getAttribute("closedby") !== "any") return;
		let { top: o, right: s, bottom: c, left: l } = e.getBoundingClientRect();
		i >= l && i <= s && a >= o && a <= c || r();
	}, { signal: n });
}, s = (e, { signal: t, dismiss: n }) => {
	let r = (t) => !t.composedPath().includes(e), i = !1;
	document.addEventListener("pointerdown", (e) => {
		i = r(e);
	}, {
		signal: t,
		capture: !0
	}), document.addEventListener("pointerup", (e) => {
		i && r(e) && n(), i = !1;
	}, {
		signal: t,
		capture: !0
	}), e.addEventListener("focusout", ({ relatedTarget: t }) => {
		t instanceof Node && !e.contains(t) && n();
	}, { signal: t });
}, c = (e, t, n) => {
	if (e.altKey || e.ctrlKey || e.metaKey) return;
	let r = t.length - 1, i = n === 0 ? r : n - 1, a = n === r ? 0 : n + 1, o = t[n].matches(":dir(rtl)"), s = {
		ArrowUp: i,
		ArrowLeft: o ? a : i,
		ArrowDown: a,
		ArrowRight: o ? i : a,
		Home: 0,
		End: r
	}[e.key];
	if (s !== void 0) return e.preventDefault(), t[s].focus(), s;
}, l = (e, t) => {
	e.forEach((e) => {
		e.tabIndex = e === t ? 0 : -1;
	});
}, u = (e, { signal: t, items: n }) => {
	let r = n(), i = r.find((e) => e === document.activeElement) ?? r.find((e) => e.getAttribute("tabindex") === "0") ?? r[0];
	i && l(r, i), e.addEventListener("keydown", (e) => {
		let t = n(), r = t.indexOf(e.target);
		r !== -1 && c(e, t, r);
	}, { signal: t }), e.addEventListener("focusin", (e) => {
		let t = n(), r = e.target;
		t.includes(r) && l(t, r);
	}, { signal: t });
}, d = /* @__PURE__ */ new WeakMap(), f = (e, t) => {
	let n = e.ariaControlsElements ?? [];
	e.ariaExpanded = t.toString(), n.forEach((n) => {
		t ? (n.hidden && d.set(n, n.hidden), n.hidden = !1) : n.hidden ||= (n.contains(document.activeElement) && e.focus(), d.get(n) ?? !0);
	});
}, p = (e, { signal: t, reveal: n }) => {
	(e.ariaControlsElements ?? []).forEach((r) => {
		r.addEventListener("beforematch", (t) => {
			t.target === r && (n(), e.ariaExpanded !== "true" && f(e, !0), r.hidden = "until-found");
		}, { signal: t });
	});
}, m = (e, t, n) => Math.min(Math.max(e, t), n), h = (e, { value: t, step: n, page: r, min: i, max: a, arrows: o }) => {
	if (e.altKey || e.ctrlKey || e.metaKey) return;
	let s = o[e.key], c = {
		PageUp: t + r,
		PageDown: t - r,
		Home: i,
		End: a
	}, l = s ? t + s * n : c[e.key];
	if (l !== void 0) return e.preventDefault(), m(l, i ?? -Infinity, a ?? Infinity);
}, g = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length), _ = [
	"summary",
	"a[href]",
	"button:enabled",
	"[tabindex]:not([tabindex^=\"-\"])",
	"input:not([type=hidden]):enabled",
	"select:enabled",
	"textarea:enabled",
	"object",
	"iframe",
	"[contenteditable]"
].join(","), v = (e) => e ? Array.from(e.querySelectorAll(_)).filter((e) => g(e) && e.getAttribute("tabindex") !== "-1") : [], y = (e, t = !1) => e == null ? t : e !== "false" && e !== "0", b = (e, t) => {
	if (e == null || e === "") return t;
	let n = Number(e);
	return Number.isFinite(n) ? n : t;
}, x = (e, t) => {
	let n = null, r = null, i = () => {
		r && e(...r), n = null;
	};
	return (...e) => {
		r = e, n ||= setTimeout(i, t);
	};
}, S = (e, t) => {
	let n = null;
	return (...r) => {
		n && clearTimeout(n), n = setTimeout(() => {
			n = null, e(...r);
		}, t);
	};
};
//#endregion
export { e as EVENTS, o as bindDialogDismiss, a as bindDrag, s as bindLightDismiss, u as bindRovingFocus, p as bindUntilFound, m as clamp, r as createRequest, S as debounce, n as dispatchBeforeEvent, t as dispatchEvent, c as focusByKey, v as getFocusableElements, y as parseBoolean, b as parseNumber, f as setExpanded, h as stepByKey, x as throttle };
