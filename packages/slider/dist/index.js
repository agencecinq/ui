import { EVENTS as e, bindDrag as t, clamp as n, dispatchEvent as r, parseNumber as i, stepByKey as a } from "@agencecinq/utils";
//#region src/geometry.ts
var o = (e, t, n) => {
	let r = n - t;
	return r > 0 ? (e - t) / r : 0;
}, s = (e, t, n) => t + e * (n - t), c = (e) => e.toString().split(".")[1]?.length ?? 0, l = (e, t, r, i) => {
	if (i <= 0) return n(e, t, r);
	let a = t + Math.round((e - t) / i) * i, o = Math.max(c(t), c(i));
	return n(Number(a.toFixed(o)), t, r);
}, u = (e, t) => Math.max(0, e - t), d = (e, t) => Math.max(0, e - 2 * t), f = (e, t, n, r) => r || n ? e === "min" ? t : 0 : e === "max" ? t : 0, p = (e, t, r, i, a) => {
	let o = a ? t.height : t.width, s = a ? t.top : t.left, c = u(o, r);
	if (c <= 0) return 0;
	let l = e - s - r / 2, d = n(l / c, 0, 1);
	return a || i ? 1 - d : d;
}, m = (e, t, r, i, a, o, s, c, l) => {
	let u = f(r, s, c, l), d = e - (l ? t.top : t.left) - u, p = n(d, 0, o), m = o > 0 ? p / o : 0, h = a - i;
	return l || c ? a - h * m : i + h * m;
}, h = class extends HTMLElement {
	static observedAttributes = ["data-step", "data-page"];
	step = 1;
	page = 10;
	#e;
	#t = null;
	#n = /* @__PURE__ */ new Map();
	#r = null;
	onThumbFocus(e) {}
	get formatValue() {
		return this.#e;
	}
	set formatValue(e) {
		this.#e = e, this.syncValuetext();
	}
	get isRtl() {
		return getComputedStyle(this).direction === "rtl";
	}
	get isVertical() {
		return this.orientation === "vertical";
	}
	get arrows() {
		return this.isRtl && !this.isVertical ? {
			ArrowUp: 1,
			ArrowLeft: 1,
			ArrowDown: -1,
			ArrowRight: -1
		} : {
			ArrowUp: 1,
			ArrowRight: 1,
			ArrowDown: -1,
			ArrowLeft: -1
		};
	}
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy();
	}
	attributeChangedCallback(e, t, n) {
		e === "data-step" ? this.step = i(n, 1) : e === "data-page" && (this.page = i(n, 10));
	}
	rect() {
		return this.getBoundingClientRect();
	}
	observeResize() {
		this.#t?.disconnect(), this.#t = new ResizeObserver(() => {
			this.sync();
		}), this.#t.observe(this);
	}
	disconnectResize() {
		this.#t?.disconnect(), this.#t = null;
	}
	setValuetext(e, t) {
		let n = this.formatValue ? this.formatValue(t) : String(t);
		e.setAttribute("aria-valuetext", n);
	}
	bindThumb(e) {
		e.tabIndex < 0 && !e.hasAttribute("tabindex") && (e.tabIndex = 0), e.style.touchAction = "none", e.addEventListener("keydown", this.#i);
		let n = new AbortController(), r = t(e, {
			signal: n.signal,
			host: this,
			start: this.#o,
			move: this.#s,
			end: this.#c
		});
		this.#n.set(e, {
			drag: r,
			controller: n
		}), e.addEventListener("focus", this.#a);
	}
	unbindThumb(e) {
		e.removeEventListener("keydown", this.#i), this.#n.get(e)?.controller.abort(), this.#n.delete(e), e.removeEventListener("focus", this.#a), e.style.removeProperty("touch-action");
	}
	clearDragState() {
		this.#n.forEach(({ drag: e }) => e.cancel()), this.#r = null;
	}
	#i = (e) => {
		this.onKeydown(e);
	};
	#a = (e) => {
		this.onThumbFocus(e);
	};
	#o = (e) => {
		let t = e.currentTarget, { clientY: n, clientX: r } = e;
		t.focus({ preventScroll: !0 }), e.preventDefault();
		let { top: i, left: a, width: o, height: s } = t.getBoundingClientRect(), c = a + o / 2 - r;
		this.isVertical && (c = i + s / 2 - n), this.#r = {
			offset: c,
			$thumb: t
		}, this.commitPointerValue(e, t);
	};
	#s = (e) => {
		this.#r && (this.commitPointerValue(e, this.#r.$thumb), e.preventDefault());
	};
	#c = () => {
		this.#r = null;
	};
	get offset() {
		return this.#r?.offset ?? 0;
	}
}, g = class extends h {
	$thumb = null;
	get orientation() {
		return this.$thumb?.getAttribute("aria-orientation") ?? null;
	}
	get min() {
		return i(this.$thumb?.getAttribute("aria-valuemin"), 0);
	}
	get max() {
		return i(this.$thumb?.getAttribute("aria-valuemax"), 100);
	}
	get value() {
		return i(this.$thumb?.getAttribute("aria-valuenow"), this.min);
	}
	get ratio() {
		return o(this.value, this.min, this.max);
	}
	init() {
		let e = this.querySelectorAll("[role=\"slider\"]");
		if (e.length !== 1) throw Error("cinq-slider: exactly one [role=\"slider\"] thumb is required");
		this.$thumb = e[0], this.step = i(this.getAttribute("data-step"), 1), this.page = i(this.getAttribute("data-page"), 10), this.bindThumb(this.$thumb), this.observeResize(), this.sync();
	}
	destroy() {
		this.$thumb && this.unbindThumb(this.$thumb), this.disconnectResize(), this.clearDragState(), this.$thumb = null;
	}
	syncValuetext() {
		this.$thumb && this.setValuetext(this.$thumb, this.value);
	}
	sync() {
		this.#e(this.value, !1);
	}
	setValue(e, t = {}) {
		let { emit: n = !0 } = t, r = l(e, this.min, this.max, this.step);
		this.#e(r, n);
	}
	valueFromPointer(e, t) {
		let { clientY: n, clientX: r } = e, i = this.getBoundingClientRect(), { min: a, max: o } = this, { offsetHeight: c, offsetWidth: l } = t, u = this.isVertical;
		return s(p((u ? n : r) + this.offset, i, u ? c : l, this.isRtl, u), a, o);
	}
	commitPointerValue(e, t) {
		this.setValue(this.valueFromPointer(e, t));
	}
	onKeydown(e) {
		if (!this.$thumb) return;
		let { value: t, step: n, page: r, min: i, max: o, arrows: s } = this, c = a(e, {
			value: t,
			step: n,
			page: r,
			min: i,
			max: o,
			arrows: s
		});
		c !== void 0 && this.setValue(c);
	}
	#e(t, n) {
		if (!this.$thumb) return;
		let { min: i, max: a } = this, s = o(t, i, a);
		this.$thumb.setAttribute("aria-valuenow", String(t)), this.setValuetext(this.$thumb, t), this.style.setProperty("--value", String(t)), this.style.setProperty("--ratio", String(s)), n && r(this, e.SLIDER_CHANGE, {
			min: t,
			max: t,
			$thumb: this.$thumb
		}, { cancelable: !1 });
	}
};
customElements.get("cinq-slider") || customElements.define("cinq-slider", g);
//#endregion
//#region src/slider-range.ts
var _ = class extends h {
	$max = null;
	$min = null;
	#e = "min";
	#t = 0;
	#n = 100;
	get boundsMin() {
		return this.#t;
	}
	get boundsMax() {
		return this.#n;
	}
	get min() {
		return i(this.$min?.getAttribute("aria-valuenow"), this.#t);
	}
	get max() {
		return i(this.$max?.getAttribute("aria-valuenow"), this.#n);
	}
	get orientation() {
		return this.$max?.getAttribute("aria-orientation") ?? null;
	}
	init() {
		let e = [...this.querySelectorAll("[role=\"slider\"]")];
		if (e.length !== 2) throw Error("cinq-slider-range: exactly two [role=\"slider\"] thumbs are required");
		let [t, n] = e;
		this.$max = t, this.$min = n, this.step = i(this.getAttribute("data-step"), 1), this.page = i(this.getAttribute("data-page"), 10), this.#t = i(this.$max.getAttribute("aria-valuemin"), 0), this.#n = i(this.$max.getAttribute("aria-valuemax"), 100), this.bindThumb(this.$max), this.bindThumb(this.$min), this.observeResize(), this.sync();
	}
	destroy() {
		for (let e of [this.$max, this.$min]) e && this.unbindThumb(e);
		this.disconnectResize(), this.clearDragState(), this.removeAttribute("data-active"), this.removeAttribute("data-collapsed"), this.$max = null, this.$min = null;
	}
	syncValuetext() {
		this.$min && this.setValuetext(this.$min, this.min), this.$max && this.setValuetext(this.$max, this.max);
	}
	sync() {
		this.#a(this.min, this.max, this.#e, !1);
	}
	setValues(e, t, n = {}) {
		let { active: r = this.#e, emit: i = !0 } = n;
		this.#a(e, t, r, i);
	}
	onThumbFocus(e) {
		let t = this.#r(e.currentTarget);
		t && (this.#e = t, this.setAttribute("data-active", t));
	}
	valueFromPointer(e, t) {
		let { clientY: n, clientX: r } = e, { offsetHeight: i, offsetWidth: a } = t, o = t === this.$min ? "min" : "max", s = this.isVertical ? i : a;
		return m((this.isVertical ? n : r) + this.offset - s / 2, this.getBoundingClientRect(), o, this.#t, this.#n, this.#i(s), s, this.isRtl, this.isVertical);
	}
	commitPointerValue(e, t) {
		let n = this.valueFromPointer(e, t);
		(t === this.$min ? "min" : "max") == "min" ? this.setValues(n, this.max, { active: "min" }) : this.setValues(this.min, n, { active: "max" });
	}
	onKeydown(e) {
		let t = this.#r(e.currentTarget);
		if (!t) return;
		this.#e = t;
		let { min: n, max: r, step: i, page: o, arrows: s } = this, c = {
			value: n,
			min: this.#t,
			max: r
		};
		t === "max" && (c = {
			value: r,
			min: n,
			max: this.#n
		});
		let l = a(e, {
			...c,
			step: i,
			page: o,
			arrows: s
		});
		l !== void 0 && (t === "min" ? this.setValues(l, r, { active: "min" }) : this.setValues(n, l, { active: "max" }));
	}
	#r(e) {
		return e === this.$min ? "min" : e === this.$max ? "max" : null;
	}
	#i(e) {
		return d(this.isVertical ? this.clientHeight : this.clientWidth, e);
	}
	#a(t, n, i, a) {
		if (!this.$min || !this.$max) return;
		let s = this.#t, c = this.#n, u = l(t, s, c, this.step), d = l(n, s, c, this.step);
		i === "min" ? u = Math.min(u, d) : d = Math.max(d, u), this.#e = i, this.setAttribute("data-active", i), this.$min.setAttribute("aria-valuenow", String(u)), this.$max.setAttribute("aria-valuenow", String(d)), this.$min.setAttribute("aria-valuemax", String(d)), this.$max.setAttribute("aria-valuemin", String(u)), this.setValuetext(this.$min, u), this.setValuetext(this.$max, d);
		let f = o(u, s, c), p = o(d, s, c);
		if (this.style.setProperty("--min", String(u)), this.style.setProperty("--max", String(d)), this.style.setProperty("--min-ratio", String(f)), this.style.setProperty("--max-ratio", String(p)), u === d ? this.setAttribute("data-collapsed", "") : this.removeAttribute("data-collapsed"), a) {
			let t = i === "min" ? this.$min : this.$max;
			r(this, e.SLIDER_CHANGE, {
				min: u,
				max: d,
				$thumb: t
			}, { cancelable: !1 });
		}
	}
};
customElements.get("cinq-slider-range") || customElements.define("cinq-slider-range", _);
//#endregion
export { g as Slider, _ as SliderRange };
