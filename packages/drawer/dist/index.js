import { EVENTS as e, bindDialogDismiss as t, createRequest as n } from "@agencecinq/utils";
//#region src/drawer.ts
var r = class r extends HTMLElement {
	trigger = null;
	$dialog = null;
	#e = null;
	#t = n(document.documentElement);
	get #n() {
		return this.$dialog?.hasAttribute("popover") ?? !1;
	}
	get #r() {
		return this.$dialog ? this.#n ? this.$dialog.matches(":popover-open") : this.$dialog.open : !1;
	}
	#i = (e) => {
		let { source: t, command: n } = e, i = t instanceof HTMLElement ? t : null, a = this.#a(n);
		if (!a) return;
		if (e.preventDefault(), a === "close") {
			let e = i?.getAttribute("value") ?? void 0;
			this.close(e);
			return;
		}
		let o = i?.hasAttribute("data-replace") ? i.closest("cinq-drawer") : null;
		this.trigger = i, o instanceof r && o !== this ? this.#o(o) : this.show();
	};
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy(), this.$dialog = null;
	}
	init() {
		if (this.$dialog = this.querySelector("dialog"), !this.$dialog) throw Error("Drawer: No <dialog> found");
		if (!this.$dialog.id) throw Error("Drawer: dialog id attribute is required");
		this.#e = new AbortController();
		let { signal: e } = this.#e;
		this.$dialog.addEventListener("command", this.#i, { signal: e }), t(this.$dialog, {
			signal: e,
			dismiss: () => this.close()
		});
	}
	destroy() {
		this.$dialog && (this.#e?.abort(), this.#e = null, this.#c(!1));
	}
	show() {
		return this.#s(() => this.#c(!0));
	}
	close(t) {
		if (!this.$dialog || !this.#r) return Promise.resolve(!1);
		let n = {
			drawer: this.$dialog.id,
			instance: this
		};
		return this.#t(e.DRAWER_BEFORE_CLOSE, n, () => this.#c(!1, t));
	}
	#a(e) {
		if (this.#n) {
			switch (e) {
				case "show-popover": return "show";
				case "hide-popover": return "close";
				case "toggle-popover": return this.#r ? "close" : "show";
			}
			return null;
		}
		switch (e) {
			case "show-modal": return "show";
			case "request-close": return "close";
		}
		return null;
	}
	#o(e) {
		return this.#s(async () => await e.close() && this.#c(!0));
	}
	#s(t) {
		if (!this.$dialog || this.#r) return Promise.resolve(!1);
		let n = {
			drawer: this.$dialog.id,
			instance: this,
			trigger: this.trigger
		};
		return this.#t(e.DRAWER_BEFORE_OPEN, n, t);
	}
	#c(e, t) {
		let n = this.$dialog;
		if (!n || this.#r === e) return !1;
		if (this.#n && e) {
			let e = this.trigger ?? void 0;
			return n.showPopover({ source: e }), !0;
		}
		return this.#n ? (n.hidePopover(), !0) : e ? (n.showModal(), !0) : (n.close(t), !0);
	}
};
customElements.get("cinq-drawer") || customElements.define("cinq-drawer", r);
//#endregion
export { r as Drawer };
