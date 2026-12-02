import { EVENTS as e, bindUntilFound as t, dispatchEvent as n, focusByKey as r, parseBoolean as i, setExpanded as a } from "@agencecinq/utils";
//#region src/utils.ts
var o = (e) => {
	e.classList.remove("is-active");
}, s = (e) => {
	e.classList.add("is-active");
}, c = () => decodeURIComponent(document.location.hash.replace(/^#\/?/, "")), l = class {
	el;
	$body = null;
	$button = null;
	$inner = null;
	index;
	isDeselectable = !1;
	isOpen = !1;
	height = 0;
	transitionDuration = 0;
	#e = null;
	#t = 0;
	#n = 0;
	constructor(e, t) {
		this.el = e, this.index = t;
	}
	init() {
		if (this.$button = this.el.querySelector("[data-header]") || this.el.querySelector("button"), !this.$button) throw Error("Accordion panel: header button not found");
		if (this.$body = (this.$button.ariaControlsElements ?? [])[0] ?? null, !this.$body) throw Error("Accordion panel: aria-controls target not found");
		this.$inner = this.$body.querySelector("[data-inner]") || this.$body.firstElementChild, this.isDeselectable = i(this.el.getAttribute("data-deselectable")), this.isOpen = this.$button.getAttribute("aria-expanded") === "true", this.isOpen || a(this.$button, !1), this.#s(), this.#e = new AbortController();
		let { signal: e } = this.#e;
		this.$button.addEventListener("click", this.#i, { signal: e }), this.$button.addEventListener("focus", this.#a, { signal: e }), this.$button.addEventListener("blur", this.#o, { signal: e }), window.addEventListener("resize", this.#s, { signal: e }), t(this.$button, {
			signal: e,
			reveal: () => this.openPanel() || this.openPanel(!1)
		});
	}
	get open() {
		return this.$button?.getAttribute("aria-expanded") === "true";
	}
	openPanel(t = !0) {
		return !this.$button || !this.$body || this.open || t && !n(this.el, e.ACCORDION_OPEN, this.#c) ? !1 : (a(this.$button, !0), this.el.setAttribute("data-open", "true"), this.#s(), this.$body.style.setProperty("max-height", "0"), this.#r(), this.#t = requestAnimationFrame(() => {
			this.#t = 0, this.$body && (this.$body.style.setProperty("max-height", `${this.height}px`), this.#n = window.setTimeout(() => {
				this.#n = 0, this.$body?.style.removeProperty("max-height");
			}, this.transitionDuration));
		}), s(this.el), this.isOpen = !0, !0);
	}
	close(t = !0) {
		return !this.$button || !this.$body || !this.open || t && !n(this.el, e.ACCORDION_CLOSE, this.#c) ? !1 : (this.$button.ariaExpanded = "false", this.el.setAttribute("data-open", "false"), this.#s(), this.$body.style.setProperty("max-height", `${this.height}px`), this.#r(), this.#t = requestAnimationFrame(() => {
			this.#t = 0, this.$body?.style.setProperty("max-height", "0");
		}), this.#n = window.setTimeout(() => {
			this.#n = 0, this.$button && a(this.$button, !1);
		}, this.transitionDuration), o(this.el), this.isOpen = !1, !0);
	}
	toggle() {
		return !this.isDeselectable && this.open ? !1 : this.open ? this.close() : this.openPanel();
	}
	focus() {
		this.$button?.focus();
	}
	destroy() {
		this.#r(), this.#e?.abort(), this.#e = null, this.$body && (this.$body.style.removeProperty("max-height"), this.$body.style.removeProperty("overflow")), o(this.el), this.$body = null, this.$button = null, this.$inner = null;
	}
	#r() {
		this.#t &&= (cancelAnimationFrame(this.#t), 0), this.#n &&= (clearTimeout(this.#n), 0);
	}
	#i = () => {
		this.toggle();
	};
	#a = () => {
		this.$button?.classList.add("focus");
	};
	#o = () => {
		this.$button?.classList.remove("focus");
	};
	#s = () => {
		if (!this.$body) return;
		let e = parseFloat(getComputedStyle(this.$body).transitionDuration);
		this.transitionDuration = Number.isNaN(e) ? 0 : e * 1e3, this.$body.style.setProperty("overflow", "hidden"), !this.$body.hidden && (this.height = this.$inner?.offsetHeight || this.$body.scrollHeight || 0, this.open && this.$body.style.removeProperty("max-height"));
	};
	get #c() {
		return {
			el: this.el,
			index: this.index
		};
	}
}, u = {
	multiselectable: !1,
	hash: !0
}, d = class extends HTMLElement {
	panels = [];
	current = 0;
	options = { ...u };
	#e = null;
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy();
	}
	init() {
		this.options = {
			multiselectable: i(this.getAttribute("data-multiselectable")),
			hash: i(this.getAttribute("data-hash"), u.hash)
		}, this.panels = [...this.querySelectorAll("[data-panel]")].filter((e) => e.closest("cinq-accordion") === this).map((e, t) => {
			let n = new l(e, t);
			return n.init(), n;
		}), this.#e = new AbortController();
		let { signal: t } = this.#e;
		this.addEventListener(e.ACCORDION_OPEN, this.#t, { signal: t }), this.addEventListener("keydown", this.#r, { signal: t }), this.options.hash && (window.addEventListener("hashchange", this.#n, { signal: t }), this.#n());
	}
	closeAll() {
		this.panels.forEach((e) => e.close(!1));
	}
	destroy() {
		this.#e?.abort(), this.#e = null, this.panels.forEach((e) => e.destroy()), this.panels = [];
	}
	#t = (e) => {
		let { el: t, index: n } = e.detail;
		t.closest("cinq-accordion") === this && (this.current = n, !this.options.multiselectable && this.panels.forEach((e, t) => {
			t !== n && e.close(!1);
		}));
	};
	#n = () => {
		let e = c();
		e && this.panels.forEach((t, n) => {
			t.$body && t.$body.id === e && (this.current = n, this.panels.forEach((e, t) => {
				t !== n && e.close(!1);
			}), t.openPanel(!1));
		});
	};
	#r = (e) => {
		let t = e.target, n = this.panels.flatMap(({ $button: e }) => e ? [e] : []), i = n.findIndex((e) => e.contains(t));
		i < 0 || (this.current = r(e, n, i) ?? i);
	};
};
customElements.get("cinq-accordion") || customElements.define("cinq-accordion", d);
//#endregion
export { d as Accordion, l as Panel };
