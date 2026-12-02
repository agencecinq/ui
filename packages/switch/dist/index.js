import { EVENTS as e, dispatchEvent as t } from "@agencecinq/utils";
//#region src/switch.ts
var n = class extends HTMLElement {
	static formAssociated = !0;
	static observedAttributes = ["aria-checked", "value"];
	#e = this.attachInternals();
	#t = null;
	#n = null;
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy();
	}
	init() {
		this.#t ??= this.checked, this.#n = new AbortController();
		let { signal: e } = this.#n;
		this.addEventListener("click", this.#r, { signal: e }), this.addEventListener("keydown", this.#i, { signal: e });
	}
	attributeChangedCallback() {
		this.#s();
	}
	formResetCallback() {
		this.#o(this.#t ?? !1);
	}
	formStateRestoreCallback(e) {
		this.#o(e === "true");
	}
	get value() {
		return this.getAttribute("value") ?? "on";
	}
	get checked() {
		return this.getAttribute("aria-checked") === "true";
	}
	get disabled() {
		return this.matches(":disabled") || this.getAttribute("aria-disabled") === "true";
	}
	toggle() {
		return this.disabled ? !1 : this.checked ? this.deactivate() : this.activate();
	}
	activate(n = !0) {
		return this.disabled || this.checked || n && !t(this, e.SWITCH_ACTIVATE, this.#a) ? !1 : (this.#o(!0), !0);
	}
	deactivate(n = !0) {
		return this.disabled || !this.checked || n && !t(this, e.SWITCH_DEACTIVATE, this.#a) ? !1 : (this.#o(!1), !0);
	}
	destroy() {
		this.#n?.abort(), this.#n = null;
	}
	#r = (e) => {
		this.disabled || e.detail !== 0 && this.toggle();
	};
	#i = (e) => {
		this.disabled || (e.key === " " || e.key === "Enter") && (e.preventDefault(), this.toggle());
	};
	get #a() {
		return { el: this };
	}
	#o(e) {
		this.setAttribute("aria-checked", e.toString());
	}
	#s() {
		let e = this.checked ? this.value : null, t = this.checked.toString();
		this.#e.setFormValue(e, t);
	}
};
customElements.get("cinq-switch") || customElements.define("cinq-switch", n);
//#endregion
export { n as Switch };
