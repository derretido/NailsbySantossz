// Carrossel embutido: compilado de coverflow-carousel.jsx com o mesmo Babel
// que o runtime usaria. Fica aqui para a pagina abrir direto do arquivo, sem
// servidor e sem baixar o Babel por CDN.
// Se editar o .jsx, este arquivo precisa ser gerado de novo.
(function () {
  function definirCarrossel() {
    if (!window.React) { setTimeout(definirCarrossel, 30); return; }
  const R = window.React;
  function CoverflowCarousel({
    slides = [],
    rotate = 44,
    depth = 0.6,
    perspective = 3,
    falloff = 0.56,
    fade = 0.1,
    cardWidth = "clamp(210px, 55vw, 300px)",
    gap = 0.05,
    loop = true,
    showCaption = true,
    showPagination = true,
    showNavigation = true,
    label = "Galeria de inspiração"
  }) {
    const count = slides.length;
    const frameRef = R.useRef(null);
    const cardRefs = R.useRef([]);
    const posRef = R.useRef(0);
    const targetRef = R.useRef(0);
    const widthRef = R.useRef(0);
    const rafRef = R.useRef(null);
    const dragRef = R.useRef(null);
    const [selected, setSelected] = R.useState(0);
    const indexAt = R.useCallback(pos => (Math.round(pos) % count + count) % count, [count]);
    const paint = R.useCallback(() => {
      const width = widthRef.current;
      if (!width) return;
      const pitch = width * (1 + gap);
      const pos = posRef.current;
      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        let offset = index - pos;
        if (loop) {
          offset = (offset % count + count) % count;
          if (offset > count / 2) offset -= count;
        }
        const distance = Math.abs(offset);
        const ramp = Math.pow(distance, falloff);
        const tilt = Math.min(rotate * ramp, 82) * Math.sign(offset);
        card.style.transform = `translateX(calc(-50% + ${offset * pitch}px)) translateZ(${-depth * width * ramp}px) rotateY(${-tilt}deg)`;
        const edge = loop ? Math.min(1, Math.max(0, count / 2 - distance)) : 1;
        card.style.opacity = String(Math.max(0, 1 - fade * distance) * edge);
        card.style.zIndex = String(100 - Math.round(distance));
      });
    }, [count, depth, fade, falloff, gap, loop, rotate]);
    const settle = R.useCallback(target => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      targetRef.current = target;
      setSelected(indexAt(target));
      const step = () => {
        const remaining = target - posRef.current;
        if (Math.abs(remaining) < 0.0004) {
          posRef.current = target;
          paint();
          rafRef.current = null;
          return;
        }
        posRef.current += remaining * 0.16;
        paint();
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    }, [indexAt, paint]);
    const clamp = R.useCallback(pos => loop ? pos : Math.max(0, Math.min(count - 1, pos)), [count, loop]);
    const goTo = R.useCallback(index => {
      const target = loop ? index + Math.round((targetRef.current - index) / count) * count : index;
      settle(clamp(target));
    }, [clamp, count, loop, settle]);
    const nudge = R.useCallback(by => settle(clamp(Math.round(targetRef.current) + by)), [clamp, settle]);
    const onPointerDown = event => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      event.currentTarget.setPointerCapture(event.pointerId);
      targetRef.current = posRef.current;
      dragRef.current = {
        id: event.pointerId,
        x: event.clientX,
        pos: posRef.current,
        v: 0,
        t: performance.now()
      };
    };
    const onPointerMove = event => {
      const drag = dragRef.current;
      if (!drag || drag.id !== event.pointerId) return;
      const pitch = widthRef.current * (1 + gap);
      if (!pitch) return;
      const now = performance.now();
      const previous = posRef.current;
      posRef.current = clamp(drag.pos - (event.clientX - drag.x) / pitch);
      drag.v = (posRef.current - previous) / Math.max(now - drag.t, 1) * 1000;
      drag.t = now;
      const index = indexAt(posRef.current);
      if (index !== selected) setSelected(index);
      paint();
    };
    const endDrag = event => {
      const drag = dragRef.current;
      if (!drag || drag.id !== event.pointerId) return;
      dragRef.current = null;
      const carried = Math.max(-2, Math.min(2, drag.v * 0.18));
      settle(clamp(Math.round(posRef.current + carried)));
    };
    R.useLayoutEffect(() => {
      const frame = frameRef.current;
      if (!frame) return;
      const measure = () => {
        const card = cardRefs.current[0];
        if (!card) return;
        widthRef.current = card.offsetWidth;
        paint();
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(frame);
      return () => observer.disconnect();
    }, [paint]);
    R.useEffect(() => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    }, []);
    const active = slides[selected] || {};
    const navBtn = {
      position: "absolute",
      top: "50%",
      zIndex: 200,
      transform: "translateY(-50%)",
      width: 44,
      height: 44,
      borderRadius: 999,
      border: "1px solid var(--line)",
      background: "rgba(251,250,249,0.92)",
      color: "var(--ink)",
      fontSize: 18,
      cursor: "pointer",
      backdropFilter: "blur(6px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        width: "100%",
        ["--cf-card"]: cardWidth
      },
      role: "region",
      "aria-label": label
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: "relative"
      }
    }, /*#__PURE__*/React.createElement("div", {
      ref: frameRef,
      tabIndex: 0,
      onPointerDown: onPointerDown,
      onPointerMove: onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onKeyDown: event => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          nudge(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          nudge(1);
        }
      },
      style: {
        cursor: "grab",
        overflow: "hidden",
        padding: "40px 0",
        outline: "none",
        perspective: `calc(var(--cf-card) * ${perspective})`,
        touchAction: "pan-y"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: "relative",
        userSelect: "none",
        height: "calc(var(--cf-card) * 1.28)",
        transformStyle: "preserve-3d"
      }
    }, slides.map((slide, index) => /*#__PURE__*/React.createElement("div", {
      key: index,
      ref: node => {
        cardRefs.current[index] = node;
      },
      role: "group",
      "aria-label": `${index + 1} de ${count}`,
      style: {
        position: "absolute",
        left: "50%",
        top: 0,
        width: "var(--cf-card)",
        height: "calc(var(--cf-card) * 1.28)",
        overflow: "hidden",
        borderRadius: 20,
        background: slide.src ? "#ECE9E7" : `repeating-linear-gradient(135deg, ${slide.tone || "#ECE9E7"} 0 12px, #FBFAF9 12px 24px)`,
        boxShadow: "0 24px 48px rgba(20,18,16,0.16)",
        willChange: "transform",
        display: "flex",
        alignItems: "flex-end",
        padding: slide.src ? 0 : 14,
        boxSizing: "border-box"
      }
    }, slide.src ? /*#__PURE__*/React.createElement("img", {
      src: slide.src,
      alt: slide.alt || "",
      loading: "lazy",
      decoding: "async",
      draggable: false,
      style: {
        height: "100%",
        width: "100%",
        objectFit: "cover",
        userSelect: "none"
      }
    }) : /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 11,
        color: "var(--ink-3)",
        background: "var(--surface)",
        padding: "6px 10px",
        borderRadius: 6
      }
    }, slide.placeholder || "foto de unha"))))), showNavigation && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": "Anterior",
      onClick: () => nudge(-1),
      style: {
        ...navBtn,
        left: 12
      }
    }, "‹"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-label": "Pr\xF3xima",
      onClick: () => nudge(1),
      style: {
        ...navBtn,
        right: 12
      }
    }, "›"))), showCaption && active.title && /*#__PURE__*/React.createElement("div", {
      key: selected,
      style: {
        marginTop: 8,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        textAlign: "center"
      }
    }, /*#__PURE__*/React.createElement("p", {
      style: {
        margin: 0,
        fontSize: 20,
        fontWeight: 800,
        letterSpacing: "-0.02em",
        color: "var(--ink)"
      }
    }, active.title), active.subtitle && /*#__PURE__*/React.createElement("p", {
      style: {
        margin: 0,
        fontSize: 15,
        color: "var(--ink-2)"
      }
    }, active.subtitle)), showPagination && /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 14,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 2
      }
    }, slides.map((_, index) => /*#__PURE__*/React.createElement("button", {
      key: index,
      type: "button",
      "aria-label": `Ir para ${index + 1}`,
      "aria-current": index === selected ? "true" : undefined,
      onClick: () => goTo(index),
      style: {
        width: 26,
        height: 34,
        padding: 0,
        border: "none",
        background: "transparent",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        display: "block",
        width: index === selected ? 22 : 8,
        height: 8,
        borderRadius: 999,
        background: index === selected ? "var(--brand)" : "var(--ink)",
        opacity: index === selected ? 1 : 0.28,
        transition: "width var(--dur-base) var(--ease-soft), opacity var(--dur-base) var(--ease-soft)"
      }
    })))));
  }
  window.CoverflowCarousel = CoverflowCarousel;
  }
  definirCarrossel();
})();
