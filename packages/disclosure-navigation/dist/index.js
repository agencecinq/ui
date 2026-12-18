import { bindLightDismiss as e, bindUntilFound as t, focusByKey as n, setExpanded as r } from "@agencecinq/utils";
// src/utils.ts
var i = (e) => e === "open" ? "closed" : "open", a = /* @__PURE__ */ new WeakMap(), o = (e, t, n) => {
	let r = new ToggleEvent("beforetoggle", {
		cancelable: t === "open",
		oldState: i(t),
		newState: t,
		source: n
	});
	return e.dispatchEvent(r);
}, s = (e, t, n) => {
	let r = a.get(e), o = r?.oldState ?? i(t);
	clearTimeout(r?.timeout);
	let s = setTimeout(() => {
		let r = new ToggleEvent("toggle", {
			oldState: o,
			newState: t,
			source: n
		});
		a.delete(e), e.dispatchEvent(r);
	});
	a.set(e, {
		oldState: o,
		timeout: s
	});
}, c = "button[aria-expanded][aria-controls]", l = `a[href], ${c}`, u = "a[href], button:enabled, [tabindex]:not([tabindex^=\"-\"])", d = 300, f = (e) => e.ariaExpanded === "true", p = (e) => e.ariaControlsElements ?? [], m = (e, t) => p(e).some((e) => e.contains(t)), h = (e, t) => p(e).every((n) => o(n, t, e)), g = class extends HTMLElement {
	#e = null;
	#t = null;
	#n = /* @__PURE__ */ new Map();
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy();
	}
	init() {
		this.#e = new AbortController();
		let { signal: n } = this.#e;
		this.addEventListener("click", this.#m, { signal: n }), this.addEventListener("keydown", this.#v, { signal: n }), this.addEventListener("pointerover", this.#h, { signal: n }), this.addEventListener("pointerout", this.#g, { signal: n }), document.addEventListener("keydown", this.#_, { signal: n }), e(this, {
			signal: n,
			dismiss: () => this.close()
		}), this.#r.forEach((e) => t(e, {
			signal: n,
			reveal: () => this.open(e)
		}));
	}
	destroy() {
		this.#e?.abort(), this.#t = null, this.#n.forEach(clearTimeout), this.#n.clear();
	}
	open(e) {
		if (f(e) || !h(e, "open")) return;
		let t = this.#i.filter((t) => !m(t, e) && !m(e, t));
		this.#d(t), this.#f(e, !0);
	}
	close(e) {
		let t = e ? this.#i.filter((t) => t === e || m(e, t)) : this.#i;
		this.#d(t);
	}
	toggle(e) {
		return f(e) ? this.close(e) : this.open(e);
	}
	get #r() {
		return [...this.querySelectorAll(c)];
	}
	get #i() {
		return this.#r.filter(f);
	}
	#a(e, t, n = this.#r) {
		let r = n.flatMap(p).filter((t) => e.some((e) => e !== t && e.contains(t)));
		return e.flatMap((e) => [...e.querySelectorAll(t)]).filter((e) => !r.some((t) => t.contains(e)));
	}
	#o(e) {
		let t = this.#r.filter((e) => !f(e));
		return this.#a(p(e), u, t);
	}
	#s(e) {
		let t = e.closest("li");
		return t && this.contains(t) ? t : e;
	}
	#c(e, t) {
		return t !== null && (this.#s(e).contains(t) || m(e, t));
	}
	#l(e) {
		if (this.#n.has(e)) return;
		let t = Number(this.dataset.hoverDelay ?? d), n = setTimeout(() => this.close(e), t);
		this.#n.set(e, n);
	}
	#u(e) {
		clearTimeout(this.#n.get(e)), this.#n.delete(e);
	}
	#d(e) {
		e.toReversed().forEach((e) => {
			h(e, "closed"), this.#f(e, !1);
		});
	}
	#f(e, t) {
		let n = t ? "open" : "closed";
		t || this.#u(e), !t && e === this.#t && (this.#t = null), p(e).forEach((t) => s(t, n, e)), r(e, t);
	}
	#p(e) {
		return e.pointerType === "mouse" && this.hasAttribute("data-hover");
	}
	#m = (e) => {
		let t = e.target.closest(c);
		if (!t || !this.contains(t)) return;
		let n = t === this.#t;
		this.#t = null, n || this.toggle(t);
	};
	#h = (e) => {
		if (!this.#p(e)) return;
		let t = e.target, n = e.relatedTarget;
		this.#i.filter((e) => this.#c(e, t)).forEach((e) => this.#u(e));
		let r = this.#r.findLast((e) => this.#c(e, t));
		!r || f(r) || this.#c(r, n) || (this.open(r), f(r) && (this.#t = r));
	};
	#g = (e) => {
		if (!this.#p(e)) return;
		let t = e.target, n = e.relatedTarget;
		this.#i.filter((e) => this.#c(e, t) && !this.#c(e, n)).forEach((e) => this.#l(e));
	};
	#_ = (e) => {
		if (e.key !== "Escape" || e.defaultPrevented || !this.#i.length) return;
		let t = e.target;
		return this.contains(t) ? (e.preventDefault(), this.close(this.#i.findLast((e) => m(e, t)))) : this.close();
	};
	#v = (e) => {
		if (this.dataset.arrowKeys === "false") return;
		let t = e.target, r = this.#i.filter((e) => m(e, t)), i = r.find((e) => !r.some((t) => m(t, e))), a = i ? this.#o(i) : this.#a([this], l), o = a.indexOf(t);
		if (o !== -1) {
			if (!i && e.key === "ArrowDown" && t instanceof HTMLButtonElement && f(t)) return e.preventDefault(), this.#o(t)[0]?.focus();
			n(e, a, o);
		}
	};
};
customElements.get("cinq-disclosure-navigation") || customElements.define("cinq-disclosure-navigation", g);
export { g as DisclosureNavigation };
