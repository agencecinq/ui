import { EVENTS as e, bindDialogDismiss as t, bindDrag as n, createRequest as r } from "@agencecinq/utils";
//#region src/sheet.ts
var i = 80, a = .5, o = 8, s = 300, c = class c extends HTMLElement {
	trigger = null;
	$dialog = null;
	$handle = null;
	#e = null;
	#t = null;
	#n = 0;
	#r = r(document.documentElement);
	get #i() {
		return this.$dialog?.hasAttribute("popover") ?? !1;
	}
	get #a() {
		return this.$dialog ? this.#i ? this.$dialog.matches(":popover-open") : this.$dialog.open : !1;
	}
	get dismissible() {
		return this.$dialog !== null && this.$dialog.getAttribute("closedby") !== "none";
	}
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy(), this.$dialog = null, this.$handle = null;
	}
	init() {
		if (this.$dialog = this.querySelector("dialog"), !this.$dialog) throw Error("Sheet: No <dialog> found");
		if (!this.$dialog.id) throw Error("Sheet: dialog id attribute is required");
		this.$handle = this.$dialog.querySelector("[data-dom=\"drag-indicator\"]"), this.#e = new AbortController();
		let { signal: e } = this.#e;
		this.$dialog.addEventListener("command", this.#o, { signal: e }), this.$dialog.addEventListener("toggle", this.#s, { signal: e }), t(this.$dialog, {
			signal: e,
			dismiss: () => this.close()
		}), this.$handle && (this.#t = n(this.$handle, {
			signal: e,
			host: this,
			start: () => this.#a,
			move: this.#h,
			end: this.#g
		})), n(document, {
			signal: e,
			target: this.#f,
			start: this.#p,
			end: this.#m
		});
	}
	destroy() {
		this.#e?.abort(), this.#e = null, this.#t = null, this.$dialog && this.#d(!1);
	}
	show() {
		return this.#u(() => this.#d(!0));
	}
	close(t) {
		if (!this.$dialog || !this.#a) return Promise.resolve(!1);
		let n = {
			sheet: this.$dialog.id,
			instance: this
		};
		return this.#r(e.SHEET_BEFORE_CLOSE, n, () => this.#d(!1, t));
	}
	#o = (e) => {
		let { source: t, command: n, timeStamp: r } = e, i = t instanceof HTMLElement ? t : null, a = this.#c(n);
		if (!a) return;
		if (e.preventDefault(), r < this.#n) {
			this.#n = 0;
			return;
		}
		if (a === "close") {
			let e = i?.getAttribute("value") ?? void 0;
			this.close(e);
			return;
		}
		let o = i?.hasAttribute("data-replace") ? i.closest("cinq-sheet") : null;
		this.trigger = i, o instanceof c && o !== this ? this.#l(o) : this.show();
	};
	#s = (e) => {
		e.newState === "closed" && (this.#t?.cancel(), this.#_(0));
	};
	#c(e) {
		if (this.#i) {
			switch (e) {
				case "show-popover": return "show";
				case "hide-popover": return "close";
				case "toggle-popover": return this.#a ? "close" : "show";
			}
			return null;
		}
		switch (e) {
			case "show-modal": return "show";
			case "request-close": return "close";
		}
		return null;
	}
	#l(e) {
		return this.#u(async () => await e.close() && this.#d(!0));
	}
	#u(t) {
		if (!this.$dialog || this.#a) return Promise.resolve(!1);
		let n = {
			sheet: this.$dialog.id,
			instance: this,
			trigger: this.trigger
		};
		return this.#r(e.SHEET_BEFORE_OPEN, n, t);
	}
	#d(e, t) {
		let n = this.$dialog;
		if (!n || this.#a === e) return !1;
		if (e || (this.#t?.cancel(), this.#_(0)), this.#i && e) {
			let e = this.trigger ?? void 0;
			return n.showPopover({ source: e }), !0;
		}
		return this.#i ? (n.hidePopover(), !0) : e ? (n.showModal(), !0) : (n.close(t), !0);
	}
	#f = (e) => {
		let { target: t } = e;
		if (this.#a || !(t instanceof Element)) return null;
		let n = t.closest("button");
		return !n || n.commandForElement !== this.$dialog || this.#c(n.command) !== "show" ? null : n;
	};
	#p = () => {
		this.#n = 0;
	};
	#m = (e, { dy: t, vy: n, canceled: r }) => {
		let { target: i, timeStamp: a } = e;
		r || Math.abs(t) < o || (this.#n = a + s, !(t > -40 && n > -.5) && (this.trigger = i instanceof HTMLElement ? i : null, setTimeout(() => this.show())));
	};
	#h = (e, { dy: t }) => {
		this.#_(t > 0 ? t : -Math.sqrt(-t));
	};
	#g = (e, { dy: t, vy: n, canceled: r }) => {
		!r && this.dismissible && (t >= i || n >= a) ? this.close().then((e) => {
			e || this.#_(0);
		}) : this.#_(0);
	};
	#_(e) {
		e === 0 ? this.style.removeProperty("--cinq-sheet-drag-offset") : this.style.setProperty("--cinq-sheet-drag-offset", `${e}px`);
	}
};
customElements.get("cinq-sheet") || customElements.define("cinq-sheet", c);
//#endregion
export { c as Sheet };
