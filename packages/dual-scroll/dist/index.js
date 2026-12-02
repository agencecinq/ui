import { clamp as e, parseNumber as t } from "@agencecinq/utils";
//#region src/types.ts
var n = .01, r = 1, i = .1, a = "[data-scroll-column=\"left\"]", o = "[data-scroll-column=\"right\"]", s = class extends HTMLElement {
	static observedAttributes = ["spring"];
	#e = null;
	#t = null;
	#n = null;
	#r = null;
	#i = 0;
	#a = !1;
	#o = !1;
	#s = !1;
	#c = 0;
	#l = 0;
	#u = 0;
	#d = 0;
	#f = (e) => {
		this.#b(e.clientX, e.clientY) && (e.preventDefault(), this.#y(e.deltaY));
	};
	#p = (e) => {
		if (e.touches.length !== 1) return;
		let t = e.touches[0];
		this.#b(t.clientX, t.clientY) && (this.#o = !0, this.#c = t.clientY, e.preventDefault());
	};
	#m = (e) => {
		if (!this.#o || e.touches.length !== 1) return;
		let t = this.#c - e.touches[0].clientY;
		this.#c = e.touches[0].clientY, e.preventDefault(), this.#y(t);
	};
	#h = () => {
		this.#o = !1;
	};
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy(), this.#e = null, this.#t = null;
	}
	attributeChangedCallback(e, t, n) {
		e === "spring" && this.#n && this.sync();
	}
	init() {
		if (this.#n) return;
		if (this.#e = this.querySelector(a), this.#t = this.querySelector(o), !this.#e || !this.#t) throw Error("DualScroll requires [data-scroll-column=\"left\"] and [data-scroll-column=\"right\"]");
		this.#a = !0, this.#r = new AbortController();
		let { signal: e } = this.#r;
		window.addEventListener("wheel", this.#f, {
			passive: !1,
			signal: e
		}), this.addEventListener("touchstart", this.#p, {
			passive: !1,
			signal: e
		}), document.addEventListener("touchmove", this.#m, {
			passive: !1,
			capture: !0,
			signal: e
		}), document.addEventListener("touchend", this.#h, {
			passive: !0,
			capture: !0,
			signal: e
		}), document.addEventListener("touchcancel", this.#h, {
			passive: !0,
			capture: !0,
			signal: e
		}), this.#n = new ResizeObserver(() => this.sync()), this.#n.observe(this), this.sync(), this.#i = requestAnimationFrame(this.#g);
	}
	destroy() {
		this.#n &&= (this.#a = !1, this.#o = !1, this.#s = !1, this.#i &&= (cancelAnimationFrame(this.#i), 0), this.#r?.abort(), this.#r = null, this.#n.disconnect(), null);
	}
	sync() {
		let t = this.clientHeight;
		if (t === 0) return;
		this.style.setProperty("--dual-scroll-pane-height", `${t}px`);
		let n = Math.max(this.#e?.children.length ?? 0, this.#t?.children.length ?? 0);
		this.#d = t + t * n, this.#u = e(this.#u, 0, this.#d), this.#s ||= (this.#u = t, this.#l = t, !0), this.#_();
	}
	#g = () => {
		if (!this.#a) return;
		let t = this.#v();
		this.#l += (this.#u - this.#l) * t, this.#l = Math.round(e(this.#l, -1, this.#d + 1)), this.#_(), this.#i = requestAnimationFrame(this.#g);
	};
	#_() {
		this.#t && (this.#t.style.transform = `translate3d(0, ${this.#l}px, 0)`), this.#e && (this.#e.style.transform = `translate3d(0, ${-this.#l}px, 0)`);
	}
	#v() {
		return e(t(this.getAttribute("spring"), i), n, 1);
	}
	#y(t) {
		t !== 0 && this.#d !== 0 && (this.#u = Math.round(e(this.#u + t * -1, 0, this.#d)));
	}
	#b(e, t) {
		let n = this.getBoundingClientRect();
		return e >= n.left && e <= n.right && t >= n.top && t <= n.bottom;
	}
};
customElements.get("cinq-dual-scroll") || customElements.define("cinq-dual-scroll", s);
//#endregion
export { s as DualScroll, i as SPRING_DEFAULT, r as SPRING_MAX, n as SPRING_MIN };
