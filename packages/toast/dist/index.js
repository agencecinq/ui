import { EVENTS as e, dispatchEvent as t } from "@agencecinq/utils";
//#region src/toast.ts
var n = class extends HTMLElement {
	static observedAttributes = ["open"];
	$content = null;
	$dismiss = null;
	#e = "";
	#t = 0;
	#n = 0;
	#r = null;
	#i = 0;
	#a = 0;
	#o = !1;
	#s = 0;
	connectedCallback() {
		this.init();
	}
	disconnectedCallback() {
		this.destroy(), this.$content = null, this.$dismiss = null;
	}
	init() {
		this.$content = this.querySelector("[data-content]"), this.$dismiss = this.querySelector("button[data-dismiss], [data-dismiss]"), this.#r = new AbortController(), this.$dismiss?.addEventListener("click", this.#d, { signal: this.#r.signal }), this.open && this.#f();
	}
	destroy() {
		this.#p(), window.clearTimeout(this.#n), this.#n = 0, this.removeEventListener("transitionend", this.#u), this.#r?.abort(), this.#r = null;
	}
	attributeChangedCallback(e, t, n) {
		e === "open" && (n === null ? this.#l() : this.#c());
	}
	get open() {
		return this.hasAttribute("open");
	}
	get message() {
		return this.#e;
	}
	set message(e) {
		this.#e = e, this.$content && (this.$content.textContent = e);
	}
	get duration() {
		let e = this.getAttribute("data-duration");
		if (e == null || e === "") return 0;
		let t = Number(e);
		return Number.isFinite(t) && t > 0 ? t : 0;
	}
	get paused() {
		return this.#o;
	}
	show(e) {
		return !this.open && (typeof e == "string" && (this.message = e), this.setAttribute("open", ""), !0);
	}
	close() {
		return this.open ? (this.removeAttribute("open"), !0) : !1;
	}
	toggle(e) {
		return this.open ? this.close() : this.show(e);
	}
	pause() {
		this.#o = !0;
	}
	resume() {
		this.#o = !1;
	}
	#c() {
		window.clearTimeout(this.#n), this.#n = 0, this.removeEventListener("transitionend", this.#u), this.$content && this.#e && (this.$content.textContent = this.#e), this.#o = !1, this.#s = this.duration, this.style.setProperty("--toast-progress", "0%"), this.#f(), t(this, e.TOAST_OPEN, this.#h, { cancelable: !1 });
	}
	#l() {
		this.#p(), this.#o = !1, this.contains(document.activeElement) && document.activeElement.blur(), window.clearTimeout(this.#n), this.removeEventListener("transitionend", this.#u), this.addEventListener("transitionend", this.#u, { once: !0 }), this.#n = window.setTimeout(() => this.#u(), 400), t(this, e.TOAST_CLOSE, this.#h, { cancelable: !1 });
	}
	#u = () => {
		window.clearTimeout(this.#n), this.#n = 0, this.removeEventListener("transitionend", this.#u), !this.open && (this.$content && (this.$content.textContent = ""), this.#e = "", this.style.setProperty("--toast-progress", "0%"));
	};
	#d = (e) => {
		e.preventDefault(), this.close();
	};
	#f() {
		this.#p(), !(this.#s <= 0) && (this.#i = performance.now(), this.#a = 0, this.#t = requestAnimationFrame(this.#m));
	}
	#p() {
		cancelAnimationFrame(this.#t), this.#t = 0;
	}
	#m = (e) => {
		if (this.#o) {
			this.#a ||= e, this.#t = requestAnimationFrame(this.#m);
			return;
		}
		this.#a &&= (this.#i += e - this.#a, 0);
		let t = e - this.#i, n = Math.min(100, t / this.#s * 100);
		this.style.setProperty("--toast-progress", `${n}%`), n >= 100 ? this.close() : this.#t = requestAnimationFrame(this.#m);
	};
	get #h() {
		return {
			el: this,
			message: this.#e
		};
	}
};
customElements.get("cinq-toast") || customElements.define("cinq-toast", n);
//#endregion
export { n as Toast };
