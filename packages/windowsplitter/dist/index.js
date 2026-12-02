import { EVENTS as e, bindDrag as t, clamp as n, dispatchEvent as r, parseBoolean as i, parseNumber as a, stepByKey as o } from "@agencecinq/utils";
//#region src/windowsplitter.ts
var s = ({ ratio: e }) => `${e * 100}%`, c = (e) => String(e), l = (e) => e === "clip" || e === "none" || e === "resize" ? e : "resize", u = class extends HTMLElement {
	static observedAttributes = [
		"data-mode",
		"data-step",
		"data-page",
		"data-fixed"
	];
	$separator = null;
	mode = "resize";
	step = 1;
	page = 10;
	fixed = !1;
	formatSize = s;
	formatValue = c;
	#e = null;
	#t = null;
	#n = !1;
	#r = null;
	#i = null;
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy();
	}
	init() {
		if (this.$separator = this.querySelector("[role=\"separator\"], [role=\"slider\"]"), !this.$separator) throw Error("cinq-windowsplitter: nested [role=\"separator\"] or [role=\"slider\"] not found");
		this.#a(), this.$separator.style.touchAction = "none", this.#r = new AbortController();
		let { signal: e } = this.#r;
		this.$separator.addEventListener("keydown", this.#d, { signal: e }), this.$separator.addEventListener("pointerdown", this.#p, { signal: e }), t(this.$separator, {
			signal: e,
			host: this,
			target: this.#f,
			start: this.#m,
			move: this.#h,
			end: this.#g
		}), this.#n = !0, this.#o(), this.sync();
	}
	destroy() {
		this.#n && this.$separator && (this.$separator.style.removeProperty("touch-action"), this.#n = !1), this.#r?.abort(), this.#r = null, this.#i = null, this.#t?.disconnect(), this.#t = null, this.$separator = null;
	}
	attributeChangedCallback(e, t, n) {
		this.#n && (e === "data-mode" ? (this.mode = l(n), this.sync()) : e === "data-step" ? this.step = a(n, 1) : e === "data-page" ? this.page = a(n, 10) : e === "data-fixed" && (this.fixed = i(n)));
	}
	get orientation() {
		return this.$separator?.getAttribute("aria-orientation") ?? null;
	}
	get $primary() {
		return (this.$separator?.ariaControlsElements ?? [])[0] ?? null;
	}
	get min() {
		return a(this.$separator?.getAttribute("aria-valuemin"), 0);
	}
	get max() {
		return a(this.$separator?.getAttribute("aria-valuemax"), 100);
	}
	get value() {
		return a(this.$separator?.getAttribute("aria-valuenow"), this.min);
	}
	set value(e) {
		this.setValue(e, !1);
	}
	get ratio() {
		let { min: e, max: t, value: n } = this, r = t - e;
		return r > 0 ? (n - e) / r : 0;
	}
	get disabled() {
		return this.hasAttribute("disabled") || this.getAttribute("aria-disabled") === "true" || this.$separator?.getAttribute("aria-disabled") === "true";
	}
	set disabled(e) {
		e ? (this.setAttribute("disabled", ""), this.setAttribute("aria-disabled", "true"), this.$separator?.setAttribute("aria-disabled", "true")) : (this.removeAttribute("disabled"), this.removeAttribute("aria-disabled"), this.$separator?.removeAttribute("aria-disabled"));
	}
	get collapsed() {
		return this.value === this.min;
	}
	sync() {
		this.$separator && (this.$separator.setAttribute("aria-valuetext", this.formatValue(this.value)), this.#s(this.value, !1));
	}
	setValue(e, t = !0) {
		if (!this.$separator || this.disabled) return !1;
		let r = this.value, i = n(Math.round(e), this.min, this.max), a = i !== r || !this.$separator.hasAttribute("aria-valuenow");
		return this.$separator.setAttribute("aria-valuenow", String(i)), this.$separator.setAttribute("aria-valuetext", this.formatValue(i)), this.#s(i, t && a), a;
	}
	collapse(e = !0) {
		return this.disabled || this.collapsed ? !1 : (this.#e = this.value, this.setValue(this.min, e));
	}
	restore(e = !0) {
		if (this.disabled || !this.collapsed) return !1;
		let t = Math.round((this.min + this.max) / 2), n = this.#e ?? t;
		return this.#e = null, this.setValue(n, e);
	}
	toggle(e = !0) {
		return this.collapsed ? this.restore(e) : this.collapse(e);
	}
	#a() {
		this.mode = l(this.getAttribute("data-mode")), this.step = a(this.getAttribute("data-step"), 1), this.page = a(this.getAttribute("data-page"), 10), this.fixed = i(this.getAttribute("data-fixed"));
	}
	#o() {
		this.#t?.disconnect(), this.#t = new ResizeObserver(() => this.#s(this.value, !1)), this.#t.observe(this);
	}
	#s(e, t) {
		if (!this.$separator) return;
		let { min: n, max: r } = this, i = Math.max(1, r - n), a = 0;
		if (this.#i && (a = this.#i.length), !this.#i) {
			let { width: e, height: t } = this.getBoundingClientRect();
			a = this.orientation === "vertical" ? e : t;
		}
		let o = Math.round((e - n) / i * a), s = (e - n) / i;
		this.style.setProperty("--value", String(e)), this.style.setProperty("--ratio", String(s)), this.style.setProperty("--offset", `${o}px`), this.orientation === "vertical" ? this.$separator.style.setProperty("transform", `translate3d(${o}px, 0, 0)`) : this.$separator.style.setProperty("transform", `translate3d(0, ${o}px, 0)`), this.collapsed ? this.setAttribute("collapsed", "") : this.removeAttribute("collapsed"), this.#c(e, s, a, o), this.#l(t, e, s);
	}
	#c(e, t, n, r) {
		if (!this.$primary || this.mode === "none") return;
		if (this.mode === "clip") {
			let e = Math.max(0, n - r);
			this.orientation === "vertical" ? this.$primary.style.clipPath = `inset(0px ${e}px 0px 0px)` : this.$primary.style.clipPath = `inset(0px 0px ${e}px 0px)`;
			return;
		}
		let i = this.formatSize({
			value: e,
			ratio: t,
			offset: r,
			length: n
		});
		this.orientation === "vertical" ? this.$primary.style.width = i : this.$primary.style.height = i;
	}
	#l(t, n, i) {
		if (!t) return;
		let a = {
			value: n,
			min: this.min,
			max: this.max,
			ratio: i,
			collapsed: n === this.min
		};
		r(this, e.WINDOWSPLITTER_CHANGE, a, { cancelable: !1 });
	}
	#u({ dx: e, dy: t }) {
		let { min: r, max: i } = this, a = this.#i;
		if (!a) return this.value;
		let o = this.orientation === "vertical" ? e : t, s = a.length > 0 ? a.ratio + o / a.length : 0;
		return n(Math.round(r + (i - r) * s), r, i);
	}
	#d = (e) => {
		if (this.disabled) return;
		if (e.key === "Enter") {
			e.preventDefault(), this.toggle();
			return;
		}
		if (this.fixed) return;
		let { value: t, min: n, max: r, page: i } = this, a = e.shiftKey ? i : this.step, s = {
			ArrowUp: -1,
			ArrowDown: 1
		};
		this.orientation === "vertical" && (s = {
			ArrowLeft: -1,
			ArrowRight: 1
		});
		let c = o(e, {
			value: t,
			step: a,
			page: i,
			min: n,
			max: r,
			arrows: s
		});
		c !== void 0 && this.setValue(c);
	};
	#f = () => this.disabled || this.fixed ? null : this.$separator;
	#p = (e) => {
		this.$separator && this.fixed && !this.disabled && e.button === 0 && (this.$separator.focus({ preventScroll: !0 }), e.preventDefault(), this.toggle());
	};
	#m = (e) => {
		let { width: t, height: n } = this.getBoundingClientRect();
		this.$separator?.focus({ preventScroll: !0 }), e.preventDefault(), this.#i = {
			ratio: this.ratio,
			length: this.orientation === "vertical" ? t : n
		};
	};
	#h = (e, t) => {
		this.setValue(this.#u(t)), e.preventDefault();
	};
	#g = () => {
		this.#i = null;
	};
};
customElements.get("cinq-windowsplitter") || customElements.define("cinq-windowsplitter", u);
//#endregion
export { u as WindowSplitter };
