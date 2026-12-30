/**
 * Scroll and load effects driven by data attributes:
 *   data-text-effect="word | character | line"  splits the text and reveals it token by token
 *   data-appear                                 fades and lifts the element in
 *   data-trigger="mount"                        runs on load instead of when scrolled into view
 *   data-parallax="88"                          scroll speed in percent, where 100 is normal
 */
const allowsMotion = document.documentElement.classList.contains("motion")

function wrapTokens(root: Element, pattern: RegExp): HTMLElement[] {
    const tokens: HTMLElement[] = []
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const nodes: Text[] = []
    while (walker.nextNode()) nodes.push(walker.currentNode as Text)
    for (const node of nodes) {
        const parts = node.data.match(pattern)
        if (!parts) continue
        node.replaceWith(
            ...parts.map((part) => {
                if (!part.trim()) return document.createTextNode(part)
                const token = document.createElement("span")
                token.className = "token"
                token.textContent = part
                tokens.push(token)
                return token
            })
        )
    }
    return tokens
}

function splitText(el: HTMLElement): void {
    const mode = el.dataset.textEffect
    if (mode === "character") {
        // Screen readers would spell out single letters, so they get the plain text instead.
        const label = document.createElement("span")
        label.className = "sr-only"
        label.textContent = el.textContent
        const visual = document.createElement("span")
        visual.ariaHidden = "true"
        visual.append(...el.childNodes)
        el.append(label, visual)
        // Each word stays in one unbreakable box, so lines only wrap between words.
        for (const word of wrapTokens(visual, /\s+|[^\s]+/gu)) {
            word.className = "word"
        }
        wrapTokens(visual, /\s+|[^\s]/gu).forEach((token, i) => token.style.setProperty("--i", String(i)))
    } else {
        const tokens = wrapTokens(el, /\s+|[^\s]+/gu)
        let line = -1
        let top = NaN
        tokens.forEach((token, i) => {
            if (token.offsetTop !== top) {
                top = token.offsetTop
                line++
            }
            token.style.setProperty("--i", String(mode === "line" ? line : i))
        })
    }
    el.classList.add("is-split")
}

const enter = (el: Element) => {
    // Commit the starting styles first, so the change to `is-in` transitions.
    void (el as HTMLElement).offsetWidth
    el.classList.add("is-in")
}

if (allowsMotion) {
    const observers = new Map<number, IntersectionObserver>()
    const observe = (el: Element, threshold: number) => {
        let observer = observers.get(threshold)
        if (!observer) {
            observer = new IntersectionObserver(
                (entries, self) => {
                    for (const entry of entries) {
                        if (!entry.isIntersecting) continue
                        self.unobserve(entry.target)
                        enter(entry.target)
                    }
                },
                { threshold }
            )
            observers.set(threshold, observer)
        }
        observer.observe(el)
    }

    document.querySelectorAll<HTMLElement>("[data-text-effect]").forEach(splitText)
    document.querySelectorAll<HTMLElement>("[data-text-effect], [data-appear]").forEach((el) => {
        if (el.dataset.trigger === "mount") enter(el)
        else observe(el, Number(el.dataset.threshold ?? 0))
    })

    const layers = [...document.querySelectorAll<HTMLElement>("[data-parallax]")].map((el) => ({
        el,
        rate: 1 - Number(el.dataset.parallax) / 100,
        section: el.closest<HTMLElement>("section, footer"),
    }))
    if (layers.length) {
        let frame = 0
        const update = () => {
            frame = 0
            for (const { el, rate, section } of layers) {
                // Layers below the fold are measured from the point where their section is fully scrolled in,
                // so they settle exactly in place instead of drifting out of the section.
                const { offsetTop = 0, offsetHeight = 0 } = section ?? {}
                const travel = offsetTop > innerHeight ? Math.max(-offsetHeight, scrollY - (offsetTop + offsetHeight - innerHeight)) : scrollY
                el.style.transform = `translateY(${travel * rate}px)`
            }
        }
        addEventListener("scroll", () => (frame ||= requestAnimationFrame(update)), { passive: true })
        addEventListener("resize", () => (frame ||= requestAnimationFrame(update)))
        update()
    }
}
