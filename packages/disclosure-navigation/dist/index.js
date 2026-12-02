import { bindLightDismiss as e, bindUntilFound as t, focusByKey as n, setExpanded as r } from "@agencecinq/utils";
//#region src/utils.ts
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
}, c = "button[aria-expanded][aria-controls]", l = `a[href], ${c}`, u = "a[href], button:enabled, [tabindex]:not([tabindex^=\"-\"])", d = (e) => e.ariaExpanded === "true", f = (e) => e.ariaControlsElements ?? [], p = (e, t) => f(e).some((e) => e.contains(t)), m = (e, t) => t !== null && (e.contains(t) || p(e, t)), h = (e, t) => f(e).every((n) => o(n, t, e)), g = class extends HTMLElement {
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
		let { signal: n } = this.#e;
		this.addEventListener("click", this.#l, { signal: n }), this.addEventListener("keydown", this.#p, { signal: n }), this.addEventListener("pointerover", this.#u, { signal: n }), this.addEventListener("pointerout", this.#d, { signal: n }), document.addEventListener("keydown", this.#f, { signal: n }), e(this, {
			signal: n,
			dismiss: () => this.close()
		}), this.#n.forEach((e) => t(e, {
			signal: n,
			reveal: () => this.open(e)
		}));
	}
	destroy() {
		this.#e?.abort(), this.#t = null;
	}
	open(e) {
		if (d(e) || !h(e, "open")) return;
		let t = this.#r.filter((t) => !p(t, e) && !p(e, t));
		this.#o(t), this.#s(e, !0);
	}
	close(e) {
		let t = e ? this.#r.filter((t) => t === e || p(e, t)) : this.#r;
		this.#o(t);
	}
	toggle(e) {
		return d(e) ? this.close(e) : this.open(e);
	}
	get #n() {
		return [...this.querySelectorAll(c)];
	}
	get #r() {
		return this.#n.filter(d);
	}
	#i(e, t, n = this.#n) {
		let r = n.flatMap(f).filter((t) => e.some((e) => e !== t && e.contains(t)));
		return e.flatMap((e) => [...e.querySelectorAll(t)]).filter((e) => !r.some((t) => t.contains(e)));
	}
	#a(e) {
		let t = this.#n.filter((e) => !d(e));
		return this.#i(f(e), u, t);
	}
	#o(e) {
		e.toReversed().forEach((e) => {
			h(e, "closed"), this.#s(e, !1);
		});
	}
	#s(e, t) {
		let n = t ? "open" : "closed";
		!t && e === this.#t && (this.#t = null), f(e).forEach((t) => s(t, n, e)), r(e, t);
	}
	#c(e) {
		return e.pointerType === "mouse" && this.hasAttribute("data-hover");
	}
	#l = (e) => {
		let t = e.target.closest(c);
		if (!t || !this.contains(t)) return;
		let n = t === this.#t;
		this.#t = null, n || this.toggle(t);
	};
	#u = (e) => {
		let t = e.target.closest(c), n = e.relatedTarget;
		this.#c(e) && t && this.contains(t) && !d(t) && !m(t, n) && (this.open(t), d(t) && (this.#t = t));
	};
	#d = (e) => {
		if (!this.#c(e)) return;
		let t = e.target, n = e.relatedTarget;
		this.#r.filter((e) => m(e, t) && !m(e, n)).forEach((e) => this.close(e));
	};
	#f = (e) => {
		if (e.key !== "Escape" || e.defaultPrevented || !this.#r.length) return;
		let t = e.target;
		return this.contains(t) ? (e.preventDefault(), this.close(this.#r.findLast((e) => p(e, t)))) : this.close();
	};
	#p = (e) => {
		if (this.dataset.arrowKeys === "false") return;
		let t = e.target, r = this.#r.filter((e) => p(e, t)), i = r.find((e) => !r.some((t) => p(t, e))), a = i ? this.#a(i) : this.#i([this], l), o = a.indexOf(t);
		if (o !== -1) {
			if (!i && e.key === "ArrowDown" && t instanceof HTMLButtonElement && d(t)) return e.preventDefault(), this.#a(t)[0]?.focus();
			n(e, a, o);
		}
	};
};
customElements.get("cinq-disclosure-navigation") || customElements.define("cinq-disclosure-navigation", g);
//#endregion
export { g as DisclosureNavigation };
