import { EVENTS as e, clamp as t, dispatchEvent as n, parseNumber as r, stepByKey as i, throttle as a } from "@agencecinq/utils";
//#region src/spinbutton.ts
var o = {
	step: 1,
	delay: 100
}, s = (e) => {
	let t = r(e, NaN);
	return Number.isNaN(t) ? void 0 : t;
}, c = class extends HTMLElement {
	$input = null;
	$increase = null;
	$decrease = null;
	$live = null;
	#e;
	#t = 0;
	#n = () => {};
	#r = null;
	get formatValue() {
		return this.#e;
	}
	set formatValue(e) {
		this.#e = e, this.$input && e && this.#f(e(this.#s));
	}
	get options() {
		let e = this.#i ? this.$input?.getAttribute("step") : this.getAttribute("data-step");
		return {
			step: r(e, o.step),
			delay: r(this.getAttribute("data-delay"), o.delay)
		};
	}
	get value() {
		return {
			min: this.#a ?? !1,
			max: this.#o ?? !1,
			now: this.#s
		};
	}
	get #i() {
		return this.$input?.type === "number";
	}
	get #a() {
		let e = this.#i ? "min" : "aria-valuemin";
		return s(this.$input?.getAttribute(e) ?? null);
	}
	get #o() {
		let e = this.#i ? "max" : "aria-valuemax";
		return s(this.$input?.getAttribute(e) ?? null);
	}
	get #s() {
		return r(this.$input?.value, this.#t);
	}
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy(), this.$input = null, this.$increase = null, this.$decrease = null, this.$live = null;
	}
	init() {
		if (this.$input = this.querySelector("input"), !this.$input) throw Error("Spinbutton must have an input element");
		this.$increase = this.querySelector("button[name=\"increase\"]"), this.$decrease = this.querySelector("button[name=\"decrease\"]"), this.$live = this.querySelector("[aria-live]"), this.#t = r(this.$input.value, 0), this.#r = new AbortController();
		let { signal: t } = this.#r;
		this.$input.addEventListener("keydown", this.#d, { signal: t }), this.$input.addEventListener("change", this.#c, { signal: t }), this.$input.form?.addEventListener("reset", this.#u, { signal: t }), this.$increase?.addEventListener("click", this.increase, { signal: t }), this.$decrease?.addEventListener("click", this.decrease, { signal: t }), this.#i || this.$input.addEventListener("input", this.#l, { signal: t }), this.#n = a(() => {
			n(this, e.SPINBUTTON_CHANGE, { value: this.#s });
		}, this.options.delay);
	}
	#c = () => {
		this.setValue(this.#s);
	};
	#l = () => {
		if (!this.$input) return;
		let { value: e } = this.$input, t = r(e, NaN), n = t < (this.#a ?? -Infinity) || t > (this.#o ?? Infinity);
		e !== "" && (Number.isNaN(t) || n) ? this.$input.setAttribute("aria-invalid", "true") : this.$input.removeAttribute("aria-invalid");
	};
	#u = () => {
		setTimeout(() => this.setValue(this.#s));
	};
	#d = (e) => {
		let { step: t } = this.options, n = i(e, {
			value: this.#s,
			step: t,
			page: t * 5,
			min: this.#a,
			max: this.#o,
			arrows: {
				ArrowUp: 1,
				ArrowDown: -1
			}
		});
		n !== void 0 && this.setValue(n);
	};
	decrease = () => {
		this.setValue(this.#s - this.options.step);
	};
	increase = () => {
		this.setValue(this.#s + this.options.step);
	};
	setMin(e, t = !0) {
		let n = this.#i ? "min" : "aria-valuemin";
		this.$input?.setAttribute(n, e.toString()), this.setValue(this.#s, t);
	}
	setMax(e, t = !0) {
		let n = this.#i ? "max" : "aria-valuemax";
		this.$input?.setAttribute(n, e.toString()), this.setValue(this.#s, t);
	}
	setValue(e, n = !0) {
		if (!this.$input) return;
		let r = this.#a ?? -Infinity, i = this.#o ?? Infinity, a = t(e, r, i), o = a.toString();
		this.#t = a, this.$increase?.toggleAttribute("disabled", a === i), this.$decrease?.toggleAttribute("disabled", a === r), this.$input.value = o, this.#i || (this.$input.setAttribute("aria-valuenow", o), this.$input.removeAttribute("aria-invalid")), this.#e && this.#f(this.#e(a)), n && this.#n();
	}
	destroy() {
		this.#r?.abort(), this.#r = null, this.#n = () => {};
	}
	#f(e) {
		this.$input?.setAttribute("aria-valuetext", e), this.$live && (this.$live.textContent = e);
	}
};
customElements.get("cinq-spinbutton") || customElements.define("cinq-spinbutton", c);
//#endregion
export { c as Spinbutton };
