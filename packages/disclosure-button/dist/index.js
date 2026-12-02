import { EVENTS as e, bindUntilFound as t, dispatchEvent as n, setExpanded as r } from "@agencecinq/utils";
//#region src/disclosure-button.ts
var { DISCLOSURE_BUTTON_OPEN: i, DISCLOSURE_BUTTON_CLOSE: a } = e, o = class extends HTMLElement {
	$button = null;
	elements = [];
	#e = null;
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy(), this.$button = null, this.elements = [];
	}
	init() {
		if (this.$button = this.querySelector("button"), !this.$button) throw Error("DisclosureButton: button element not found");
		this.elements = this.$button.ariaControlsElements ?? [], this.#e = new AbortController();
		let { signal: e } = this.#e;
		this.$button.addEventListener("click", this.#n, { signal: e }), t(this.$button, {
			signal: e,
			reveal: () => this.open()
		});
	}
	get expanded() {
		return this.$button?.getAttribute("aria-expanded") === "true";
	}
	get #t() {
		return this.elements.filter((e) => !e.hidden);
	}
	toggle() {
		return this.$button ? this.#t.length > 0 ? n(this.$button, a, this.#r(!1)) ? (this.close(!1), !0) : !1 : n(this.$button, i, this.#r(!0)) ? (this.open(!1), !0) : !1 : !1;
	}
	close(e = !0) {
		this.$button && (e && this.#t.length > 0 && !n(this.$button, a, this.#r(!1)) || r(this.$button, !1));
	}
	open(e = !0) {
		this.$button && (!e || this.#t.length === this.elements.length || n(this.$button, i, this.#r(!0))) && r(this.$button, !0);
	}
	update() {
		this.$button && this.$button.setAttribute("aria-expanded", this.#t.length > 0 ? "true" : "false");
	}
	destroy() {
		this.#e?.abort(), this.#e = null;
	}
	#n = () => {
		this.toggle();
	};
	#r(e) {
		return {
			ids: this.elements.map((e) => e.id),
			elements: this.elements,
			$button: this.$button,
			open: e
		};
	}
};
customElements.get("cinq-disclosure-button") || customElements.define("cinq-disclosure-button", o);
//#endregion
export { o as DisclosureButton };
