import { EVENTS as e, bindLightDismiss as t, dispatchEvent as n, parseBoolean as r, parseNumber as i } from "@agencecinq/utils";
//#region src/keyboard.ts
var a = class {
	#e;
	constructor(e) {
		this.#e = e;
	}
	handle = (e) => {
		let { key: t, ctrlKey: n, shiftKey: r } = e;
		if (!(n || r)) switch (t) {
			case "Enter":
				this.#t(e);
				break;
			case "ArrowDown":
				this.#n(e);
				break;
			case "ArrowUp":
				this.#r(e);
				break;
			case "Escape":
				this.#i(e);
				break;
			case "Tab":
				this.#a();
				break;
			case "Home":
				this.#o(e);
				break;
			case "End":
				this.#s(e);
				break;
			case "ArrowLeft":
			case "ArrowRight": this.#e.blurOption();
		}
	};
	#t(e) {
		let t = this.#e;
		t.focused ? (e.preventDefault(), t.select()) : t.expanded && t.hide({
			force: !0,
			clear: !1
		});
	}
	async #n(e) {
		e.preventDefault();
		let t = this.#e;
		if (!await t.ensureOpen()) return;
		let { altKey: n } = e;
		if (n) {
			t.blurOption();
			return;
		}
		let { length: r } = t.options;
		t.index = t.focused ? t.index + 1 > r - 1 ? 0 : t.index + 1 : 0, t.refresh(t.index);
	}
	async #r(e) {
		e.preventDefault();
		let t = this.#e;
		if (!await t.ensureOpen()) return;
		let { altKey: n } = e;
		if (n) {
			t.blurOption();
			return;
		}
		let { length: r } = t.options;
		t.index = t.focused ? 0 > t.index - 1 ? r - 1 : t.index - 1 : r - 1, t.refresh(t.index);
	}
	#i(e) {
		e.preventDefault();
		let t = this.#e;
		t.expanded ? t.hide({ force: !0 }) : (t.write(t.input, ""), t.value = "");
	}
	#a() {
		let e = this.#e;
		e.focused ? e.select() : e.hide({ force: !0 });
	}
	#o(e) {
		let t = this.#e;
		t.focused && (e.preventDefault(), t.blurOption(), t.input.setSelectionRange(0, 0));
	}
	#s(e) {
		let t = this.#e;
		if (!t.focused) return;
		e.preventDefault(), t.blurOption();
		let { length: n } = t.input.value;
		t.input.setSelectionRange(n, n);
	}
}, o = (e, t) => {
	e.value = t;
};
function s(e, t, n, r) {
	return {
		id: `${n}-option-${e}`,
		index: e,
		size: r,
		selected: e === t
	};
}
function c({ id: e, index: t, size: n, selected: r }) {
	let i = r ? " aria-selected=\"true\"" : "";
	return ` id="${e}" role="option" aria-posinset="${t + 1}" aria-setsize="${n}"${i}`;
}
var l = (e, t) => `<li${c(t)}>${e}</li>`, u = [
	"data-mode",
	"data-select-mode",
	"data-debounce",
	"data-min-length",
	"data-open-on-empty",
	"data-autoselect"
], d = class extends HTMLElement {
	static observedAttributes = [
		"value",
		"disabled",
		"expanded",
		...u
	];
	$input = null;
	$listbox = null;
	index = -1;
	options = [];
	loading = !1;
	mode = "managed";
	selectMode = "value";
	autoselect = !1;
	autocomplete = "list";
	debounce = 0;
	minLength = 0;
	openOnEmpty = !1;
	write = o;
	onSelect = null;
	#e = "";
	#t = !1;
	#n = null;
	#r = l;
	#i = 0;
	#a = null;
	#o = null;
	#s = null;
	#c = null;
	#l = !1;
	#u = !1;
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy(), this.$input = null, this.$listbox = null;
	}
	attributeChangedCallback(e, t, n) {
		this.#u || t === n || (e === "value" ? this.setValue(n ?? "", { reflect: !1 }) : e === "disabled" ? this.#p() : e === "expanded" ? n === null ? this.hide({ force: !0 }) : this.ensureOpen().then((e) => {
			e && this.blurOption();
		}) : u.includes(e) && this.#f());
	}
	get value() {
		return this.#e;
	}
	set value(e) {
		this.setValue(e);
	}
	get expanded() {
		return this.#t;
	}
	get disabled() {
		return this.hasAttribute("disabled") || this.getAttribute("aria-disabled") === "true";
	}
	setValue(e, { reflect: t = !0 } = {}) {
		let n = e ?? "";
		this.#e = n, this.$input && this.$input.value !== n && this.write(this.$input, n), t && this.#F();
	}
	get search() {
		return this.#n;
	}
	set search(e) {
		this.#n = e, this.#l || this.init();
	}
	get render() {
		return this.#r;
	}
	set render(e) {
		this.#r = e;
	}
	get input() {
		if (!this.$input) throw Error("cinq-combobox: input is not ready");
		return this.$input;
	}
	get focused() {
		return -1 < this.index;
	}
	get #d() {
		if (!this.$listbox) throw Error("cinq-combobox: listbox is not ready");
		return this.$listbox;
	}
	show() {
		this.$input && this.$listbox && !this.disabled && (this.#d.removeAttribute("hidden"), this.#E(!0));
	}
	hide({ force: e = !1, clear: t = !0 } = {}) {
		if (!this.$input || !this.$listbox || !e && !this.#t) return;
		let n = this.options[this.index];
		if (this.autoselect && n && this.selectMode === "value") {
			let { value: e } = n;
			this.setValue(e);
		}
		this.index = -1, t ? this.#M() : this.options.forEach(({ element: e }) => {
			e.setAttribute("aria-selected", "false");
		}), this.$input?.removeAttribute("aria-activedescendant"), this.#d.setAttribute("hidden", ""), this.#E(!1);
	}
	select = () => {
		if (!this.$input || !this.$listbox || this.disabled) return;
		let t = this.options[this.index] ?? null, n = this.#D(t, this.index);
		if (t && this.selectMode === "value") {
			let { value: e } = t;
			this.setValue(e);
		}
		this.onSelect?.(n), this.#w(e.COMBOBOX_SUBMIT, n), this.hide({ force: !0 });
	};
	destroy() {
		this.#i += 1, this.#N(), this.#P(), this.#c?.abort(), this.#c = null, this.#s = null, this.#l = !1;
	}
	blurOption() {
		this.$input && this.$listbox && (this.focused ? (this.index = -1, this.refresh(this.index)) : this.$input?.removeAttribute("aria-activedescendant"));
	}
	refresh(t) {
		if (!this.$input || !this.$listbox) return;
		this.#S(t), this.#C(t);
		let { options: n, value: r } = this;
		this.#w(e.COMBOBOX_UPDATE, {
			options: n,
			index: t,
			value: r
		});
	}
	async ensureOpen() {
		if (!this.$input || !this.$listbox || this.disabled) return !1;
		if (this.#t && 0 < this.options.length) return !0;
		let { value: e } = this.input;
		return await this.#k(e, { openWhenEmpty: !0 }), this.#t && 0 < this.options.length;
	}
	init() {
		if (this.$input = this.querySelector("[role=\"combobox\"]") || this.querySelector("input"), this.$listbox = this.querySelector("[role=\"listbox\"]"), !this.isConnected || !this.$input || !this.$listbox || !this.#n) return;
		this.#f(), this.autocomplete = this.$input.getAttribute("aria-autocomplete") || "list";
		let e = this.getAttribute("value");
		e === null ? this.$input.value && this.setValue(this.$input.value) : this.setValue(e, { reflect: !1 }), this.#p(), this.#s = new a(this), this.#S(-1), this.hide({
			force: !0,
			clear: !1
		}), this.#m(), this.#l = !0;
	}
	#f() {
		let e = this.getAttribute("data-mode") ?? "managed", t = this.getAttribute("data-select-mode") ?? "value";
		this.mode = e === "external" ? "external" : "managed", this.selectMode = t === "custom" ? "custom" : "value", this.debounce = Math.max(0, i(this.getAttribute("data-debounce"), 0)), this.minLength = Math.max(0, i(this.getAttribute("data-min-length"), 0)), this.openOnEmpty = r(this.getAttribute("data-open-on-empty")), this.autoselect = r(this.getAttribute("data-autoselect"));
	}
	#p() {
		let e = this.disabled;
		this.$input && (this.$input.disabled = e, e ? this.$input.setAttribute("disabled", "") : this.$input.removeAttribute("disabled")), e && this.#t && this.hide({ force: !0 });
	}
	#m() {
		if (!this.$input || !this.$listbox || !this.#s) return;
		this.#c = new AbortController();
		let { signal: e } = this.#c;
		this.$input.addEventListener("input", this.#g, { signal: e }), this.$input.addEventListener("keydown", this.#s.handle, { signal: e }), this.$input.addEventListener("click", this.#_, { signal: e }), this.$input.addEventListener("focus", this.#y, { signal: e }), this.$listbox.addEventListener("mousedown", this.#h, { signal: e }), this.$listbox.addEventListener("click", this.#v, { signal: e }), t(this, {
			signal: e,
			dismiss: () => this.hide({ force: !0 })
		});
	}
	#h = (e) => {
		e.preventDefault();
	};
	#g = ({ target: e }) => {
		if (!(e instanceof HTMLInputElement) || this.disabled) return;
		let { value: t } = e;
		this.setValue(t), this.blurOption(), this.#O(t);
	};
	#_ = () => {
		this.disabled || this.#b();
	};
	#v = ({ target: e }) => {
		if (this.disabled || !(e instanceof Element) || !this.$listbox) return;
		let t = e.closest("[role=\"option\"]");
		if (!t || !this.$listbox.contains(t)) return;
		let n = this.options.findIndex(({ element: e }) => e === t);
		0 > n && (this.#S(-1), n = this.options.findIndex(({ element: e }) => e === t), 0 > n) || (this.index = n, this.select());
	};
	#y = ({ target: e }) => {
		if (!(e instanceof HTMLInputElement)) return;
		let { value: t } = e;
		this.setValue(t), this.blurOption();
	};
	async #b() {
		this.disabled || (this.#t ? this.hide({ force: !0 }) : await this.ensureOpen() && this.blurOption());
	}
	#x(e, t) {
		this.#d.innerHTML = "";
		let { length: n } = t, { id: r } = this.#d;
		t.forEach((t, i) => {
			let a = s(i, e, r, n);
			this.#d.insertAdjacentHTML("beforeend", this.#r(t, a));
		}), this.#S(e);
	}
	#S(e) {
		if (!this.$listbox) return;
		let t = [...this.$listbox.querySelectorAll("[role=\"option\"]")];
		this.options = t.map((t, n) => {
			t.setAttribute("aria-selected", n === e ? "true" : "false");
			let { id: r, textContent: i, dataset: a } = t, o = (i ?? "").trim();
			return {
				id: r,
				label: o,
				value: a.value ?? o,
				element: t
			};
		});
	}
	#C(e) {
		if (-1 < e && this.options[e]) {
			let { id: t, element: n } = this.options[e];
			if (t) {
				this.input.setAttribute("aria-activedescendant", t), n.scrollIntoView({ block: "nearest" });
				return;
			}
		}
		this.$input?.removeAttribute("aria-activedescendant");
	}
	#w(e, t) {
		n(this, e, t, { cancelable: !1 });
	}
	#T(e) {
		this.loading = e, e ? (this.$listbox?.setAttribute("aria-busy", "true"), this.#L(!0)) : (this.$listbox?.removeAttribute("aria-busy"), this.#L(!1));
	}
	#E(e) {
		this.#t = e, this.$input && this.$input.setAttribute("aria-expanded", e ? "true" : "false"), this.#I();
	}
	#D(e, t) {
		let { value: n = "" } = e ?? {};
		return {
			option: e,
			index: t,
			value: n
		};
	}
	#O(t) {
		this.disabled || (this.#N(), t.trim().length < this.minLength ? (this.#P(), this.#i += 1, this.#M(), this.#w(e.COMBOBOX_EMPTY, { value: t }), this.hide({ force: !0 })) : 0 < this.debounce ? this.#a = setTimeout(() => {
			this.#a = null, this.#k(t);
		}, this.debounce) : this.#k(t));
	}
	async #k(t, { openWhenEmpty: n = !1 } = {}) {
		if (!this.#n || this.disabled) return;
		this.#P(), this.#o = new AbortController();
		let r = ++this.#i, { signal: i } = this.#o;
		this.#w(e.COMBOBOX_LOADING), this.#T(!0);
		let a;
		try {
			a = await this.#n(t, { signal: i });
		} catch (e) {
			if (i.aborted || r !== this.#i) return;
			throw this.#T(!1), e;
		}
		if (r === this.#i) {
			if (this.#A(a), this.#w(e.COMBOBOX_LOADED), this.#T(!1), this.options.length === 0) {
				if (this.#w(e.COMBOBOX_EMPTY, { value: t }), this.openOnEmpty) {
					this.show();
					return;
				}
				this.hide({ force: !0 });
			} else !n && t.length === 0 && this.autocomplete === "list" ? (this.index = -1, this.refresh(this.index), this.hide({
				force: !0,
				clear: !1
			})) : (this.index = this.autoselect ? 0 : -1, this.refresh(this.index), this.show());
		}
	}
	#A(e) {
		if (Array.isArray(e)) {
			if (e.length === 0) {
				this.#M({ clearDom: this.mode === "managed" });
				return;
			}
			if (typeof e[0] == "string") {
				this.#x(-1, e);
				return;
			}
			this.#j(e);
			return;
		}
		let { html: t, options: n } = e;
		if (t != null && this.mode === "external") this.#d.innerHTML = t, this.#S(-1);
		else if (n) {
			if (n.length === 0) {
				this.#M({ clearDom: !0 });
				return;
			}
			if (typeof n[0] == "string") {
				this.#x(-1, n);
				return;
			}
			this.#j(n);
		} else this.mode === "external" ? this.#S(-1) : this.#M({ clearDom: !0 });
	}
	#j(e) {
		this.#d.innerHTML = "", e.forEach((e) => {
			this.#d.appendChild(e);
		}), this.#S(-1);
	}
	#M({ clearDom: e = !0 } = {}) {
		this.options = [], this.index = -1, e && this.$listbox && (this.$listbox.innerHTML = "");
	}
	#N() {
		this.#a &&= (clearTimeout(this.#a), null);
	}
	#P() {
		this.#o?.abort(), this.#o = null;
	}
	#F() {
		this.#u = !0, this.#e ? this.setAttribute("value", this.#e) : this.removeAttribute("value"), this.#u = !1;
	}
	#I() {
		this.#u = !0, this.#t ? this.setAttribute("expanded", "") : this.removeAttribute("expanded"), this.#u = !1;
	}
	#L(e) {
		this.#u = !0, e ? this.setAttribute("busy", "") : this.removeAttribute("busy"), this.#u = !1;
	}
};
customElements.get("cinq-combobox") || customElements.define("cinq-combobox", d);
//#endregion
export { d as Combobox, s as optionRenderProps, c as serializeOptionAttrs };
