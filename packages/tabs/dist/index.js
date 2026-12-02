import { EVENTS as e, dispatchEvent as t, focusByKey as n, parseBoolean as r, parseNumber as i } from "@agencecinq/utils";
//#region src/tabs.ts
var a = (e) => (e.ariaControlsElements ?? [])[0], o = (e) => e.ariaSelected === "true", s = class extends HTMLElement {
	$tabList = null;
	#e = null;
	#t;
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy();
	}
	get $tabs() {
		return [...this.$tabList?.querySelectorAll("[role=\"tab\"]") ?? []];
	}
	get #n() {
		return r(this.getAttribute("data-hash"));
	}
	get #r() {
		return i(this.getAttribute("data-delay"), 0);
	}
	init() {
		if (this.$tabList = this.querySelector("[role=\"tablist\"]"), !this.$tabList) return;
		let { $tabs: e } = this, t = location.hash.slice(1), n = (this.#n && t ? e.find((e) => e.id === t) : void 0) ?? e.find(o) ?? e[0];
		n && this.#i(n), this.#e = new AbortController();
		let { signal: r } = this.#e;
		this.$tabList.addEventListener("click", this.#o, { signal: r }), this.$tabList.addEventListener("keydown", this.#s, { signal: r });
	}
	destroy() {
		this.#e?.abort(), this.#e = null, clearTimeout(this.#t);
	}
	activate(n) {
		let { $tabs: r } = this, i = r.indexOf(n), s = {
			controls: a(n)?.id ?? "",
			element: n
		};
		return i === -1 || o(n) || !t(n, e.TABS_BEFORE_ACTIVATE, {
			...s,
			index: i
		}) ? !1 : (this.#i(n), this.#n && (location.hash = n.id), t(n, e.TABS_ACTIVATE, s, { cancelable: !1 }), !0);
	}
	#i(e) {
		this.$tabs.forEach((t) => {
			let n = t === e, r = a(t);
			t.ariaSelected = n.toString(), t.tabIndex = n ? 0 : -1, r && (r.hidden = !n);
		});
	}
	#a(n) {
		let { $tabs: r } = this, i = r.indexOf(n), o = a(n), s = r[i === 0 ? 1 : i - 1];
		t(n, e.TABS_DELETE, {
			controls: o?.id ?? "",
			element: n
		}, { cancelable: !1 }), n.remove(), o?.remove(), s && (s.tabIndex = 0, s.focus(), this.activate(s));
	}
	#o = (e) => {
		let t = e.target.closest("[role=\"tab\"]");
		t && this.$tabs.includes(t) && (t.focus(), this.activate(t));
	};
	#s = (e) => {
		let { $tabs: t } = this, r = e.target, i = t.indexOf(r);
		if (i === -1) return;
		if (e.key === "Delete" || e.key === "Backspace") {
			o(r) && r.hasAttribute("data-deletable") && this.#a(r);
			return;
		}
		let a = n(e, t, i), s = this.#r;
		a !== void 0 && s && (clearTimeout(this.#t), this.#t = setTimeout(() => this.activate(t[a]), s));
	};
};
customElements.get("cinq-tabs") || customElements.define("cinq-tabs", s);
//#endregion
export { s as Tabs };
