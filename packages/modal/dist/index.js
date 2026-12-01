import { EVENTS as e, bindDialogDismiss as t, createRequest as n } from "@agencecinq/utils";
//#region src/modal.ts
var r = class r extends HTMLElement {
	trigger = null;
	$dialog = null;
	#e = null;
	#t = n(document.documentElement);
	#n = (e) => {
		let t = e.source instanceof HTMLElement ? e.source : null;
		switch (e.command) {
			case "show-modal": {
				let n = t?.hasAttribute("data-replace") ? t.closest("cinq-modal") : null;
				e.preventDefault(), this.trigger = t, n instanceof r && n !== this ? this.#r(n) : this.show();
				break;
			}
			case "request-close": {
				let n = t?.getAttribute("value") ?? void 0;
				e.preventDefault(), this.close(n);
				break;
			}
		}
	};
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy(), this.$dialog = null;
	}
	init() {
		if (this.$dialog = this.querySelector("dialog"), !this.$dialog) throw Error("Modal: No <dialog> found");
		if (!this.$dialog.id) throw Error("Modal: dialog id attribute is required");
		this.#e = new AbortController();
		let { signal: e } = this.#e;
		this.$dialog.addEventListener("command", this.#n, { signal: e }), t(this.$dialog, {
			signal: e,
			dismiss: () => this.close()
		});
	}
	destroy() {
		this.$dialog && (this.#e?.abort(), this.#e = null, this.$dialog.open && this.$dialog.close());
	}
	show() {
		return this.#i(() => this.#a(!0));
	}
	close(t) {
		if (!this.$dialog?.open) return Promise.resolve(!1);
		let n = {
			modal: this.$dialog.id,
			instance: this
		};
		return this.#t(e.MODAL_BEFORE_CLOSE, n, () => this.#a(!1, t));
	}
	#r(e) {
		return this.#i(async () => await e.close() && this.#a(!0));
	}
	#i(t) {
		if (!this.$dialog || this.$dialog.open) return Promise.resolve(!1);
		let n = {
			modal: this.$dialog.id,
			instance: this,
			trigger: this.trigger
		};
		return this.#t(e.MODAL_BEFORE_OPEN, n, t);
	}
	#a(e, t) {
		let n = this.$dialog;
		return !n || n.open === e ? !1 : (e ? n.showModal() : n.close(t), !0);
	}
};
customElements.get("cinq-modal") || customElements.define("cinq-modal", r);
//#endregion
export { r as Modal };
