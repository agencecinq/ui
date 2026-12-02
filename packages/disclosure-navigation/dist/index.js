import { bindUntilFound as e, focusByKey as t, setExpanded as n } from "@agencecinq/utils";
//#region src/utils.ts
var r = (e) => e === "open" ? "closed" : "open", i = /* @__PURE__ */ new WeakMap(), a = (e, t, n) => {
	let i = new ToggleEvent("beforetoggle", {
		cancelable: t === "open",
		oldState: r(t),
		newState: t,
		source: n
	});
	return e.dispatchEvent(i);
}, o = (e, t, n) => {
	let a = i.get(e), o = a?.oldState ?? r(t);
	clearTimeout(a?.timeout);
	let s = setTimeout(() => {
		let r = new ToggleEvent("toggle", {
			oldState: o,
			newState: t,
			source: n
		});
		i.delete(e), e.dispatchEvent(r);
	});
	i.set(e, {
		oldState: o,
		timeout: s
	});
}, s = "button[aria-expanded][aria-controls]", c = `a[href], ${s}`, l = "a[href], button:enabled, [tabindex]:not([tabindex^=\"-\"])", u = (e) => e.ariaExpanded === "true", d = (e) => e.ariaControlsElements ?? [], f = (e, t) => d(e).some((e) => e.contains(t)), p = (e, t) => t !== null && (e.contains(t) || f(e, t)), m = (e, t) => d(e).every((n) => a(n, t, e)), h = class extends HTMLElement {
	#e = null;
	#t = null;
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy();
	}
	init() {
		this.#e = new AbortController();
		let { signal: t } = this.#e;
		this.addEventListener("click", this.#l, { signal: t }), this.addEventListener("keydown", this.#m, { signal: t }), this.addEventListener("focusout", this.#f, { signal: t }), this.addEventListener("pointerover", this.#u, { signal: t }), this.addEventListener("pointerout", this.#d, { signal: t }), document.addEventListener("keydown", this.#p, { signal: t }), this.#n.forEach((n) => e(n, {
			signal: t,
			reveal: () => this.open(n)
		}));
	}
	destroy() {
		this.#e?.abort(), this.#t = null;
	}
	open(e) {
		if (u(e) || !m(e, "open")) return;
		let t = this.#r.filter((t) => !f(t, e) && !f(e, t));
		this.#o(t), this.#s(e, !0);
	}
	close(e) {
		let t = e ? this.#r.filter((t) => t === e || f(e, t)) : this.#r;
		this.#o(t);
	}
	toggle(e) {
		return u(e) ? this.close(e) : this.open(e);
	}
	get #n() {
		return [...this.querySelectorAll(s)];
	}
	get #r() {
		return this.#n.filter(u);
	}
	#i(e, t, n = this.#n) {
		let r = n.flatMap(d).filter((t) => e.some((e) => e !== t && e.contains(t)));
		return e.flatMap((e) => [...e.querySelectorAll(t)]).filter((e) => !r.some((t) => t.contains(e)));
	}
	#a(e) {
		let t = this.#n.filter((e) => !u(e));
		return this.#i(d(e), l, t);
	}
	#o(e) {
		e.toReversed().forEach((e) => {
			m(e, "closed"), this.#s(e, !1);
		});
	}
	#s(e, t) {
		let r = t ? "open" : "closed";
		!t && e === this.#t && (this.#t = null), d(e).forEach((t) => o(t, r, e)), n(e, t);
	}
	#c(e) {
		return e.pointerType === "mouse" && this.hasAttribute("data-hover");
	}
	#l = (e) => {
		let t = e.target.closest(s);
		if (!t || !this.contains(t)) return;
		let n = t === this.#t;
		this.#t = null, n || this.toggle(t);
	};
	#u = (e) => {
		let t = e.target.closest(s), n = e.relatedTarget;
		this.#c(e) && t && this.contains(t) && !u(t) && !p(t, n) && (this.open(t), u(t) && (this.#t = t));
	};
	#d = (e) => {
		if (!this.#c(e)) return;
		let t = e.target, n = e.relatedTarget;
		this.#r.filter((e) => p(e, t) && !p(e, n)).forEach((e) => this.close(e));
	};
	#f = (e) => {
		this.contains(e.relatedTarget) || this.matches(":active") || this.close();
	};
	#p = (e) => {
		if (e.key !== "Escape" || e.defaultPrevented || !this.#r.length) return;
		let t = e.target;
		return this.contains(t) ? (e.preventDefault(), this.close(this.#r.findLast((e) => f(e, t)))) : this.close();
	};
	#m = (e) => {
		if (this.dataset.arrowKeys === "false") return;
		let n = e.target, r = this.#r.filter((e) => f(e, n)), i = r.find((e) => !r.some((t) => f(t, e))), a = i ? this.#a(i) : this.#i([this], c), o = a.indexOf(n);
		if (o !== -1) {
			if (!i && e.key === "ArrowDown" && n instanceof HTMLButtonElement && u(n)) return e.preventDefault(), this.#a(n)[0]?.focus();
			t(e, a, o);
		}
	};
};
customElements.get("cinq-disclosure-navigation") || customElements.define("cinq-disclosure-navigation", h);
//#endregion
export { h as DisclosureNavigation };
