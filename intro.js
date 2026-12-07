(() => {
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const destination = document.querySelector(".mast .wordmark");
  const word = document.querySelector(".intro-word");
  const logoLink = destination.closest("a");
  const name = destination.textContent.trim();
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  let controller;

  function letterNodes() {
    return Array.from(name, character => {
      const letter = document.createElement("span");
      letter.className = "word-letter";
      letter.textContent = character;
      return letter;
    });
  }
  destination.replaceChildren(...letterNodes());
  destination.setAttribute("aria-hidden", "true");
  word.replaceChildren(...letterNodes());

  async function playOpening() {
    if (controller) return;
    clearTimeout(window.amatoIntroTimeout);
    if (reduced.matches || !word.animate || window.scrollY > 3) {
      delete root.dataset.intro;
      return;
    }
    const run = new AbortController();
    controller = run;
    const animations = [];
    const initialWidth = innerWidth;
    const initialHeight = innerHeight;
    function finish() {
      if (run.signal.aborted) return;
      run.abort();
      delete root.dataset.intro;
      delete root.dataset.sceneReady;
      word.style.removeProperty("font-family");
      destination.style.removeProperty("font-family");
      animations.forEach(animation => animation.cancel());
      controller = undefined;
    }
    const on = (target, type, handler) => target.addEventListener(type, handler, {passive:true,signal:run.signal});
    on(window, "scroll", () => { if (scrollY > 3) finish(); });
    on(window, "resize", () => { if (innerWidth !== initialWidth || Math.abs(innerHeight - initialHeight) > 64) finish(); });
    on(window, "pagehide", finish);
    on(window, "hashchange", finish);
    on(window, "pointerdown", finish);
    on(window, "keydown", finish);
    on(document, "visibilitychange", () => { if (document.hidden) finish(); });
    on(reduced, "change", finish);
    const watchdog = setTimeout(finish, 5000);
    root.dataset.intro = "pending";
    try {
      const photograph = document.querySelector(".landing-photo");
      const photoReady = photograph.decode().catch(() => {});
      // A bounded font wait keeps the landing position consistent on a first visit.
      await Promise.race([document.fonts.load('800 52px "Bricolage Grotesque"', name), delay(750)]);
      if (run.signal.aborted) return;
      if (!document.fonts.check('800 52px "Bricolage Grotesque"', name)) {
        word.style.fontFamily = destination.style.fontFamily = "Arial, sans-serif";
      }
      const target = destination.getBoundingClientRect();
      const width = Math.min(innerWidth * .84, 1040);
      const enlargement = Math.min(width / target.width, innerHeight * .38 / target.height);
      word.style.transform = "none";
      word.style.fontSize = parseFloat(getComputedStyle(destination).fontSize) * enlargement + "px";
      const large = word.getBoundingClientRect();
      const x = (innerWidth - large.width) / 2;
      const y = (innerHeight - large.height) / 2;
      const centered = 'translate(' + x + 'px,' + y + 'px)';
      word.style.transform = centered;

      // Each glyph finds its baseline before the assembled name travels as one piece.
      const tilt = [-13, 10, -9, 12, -8];
      word.querySelectorAll(".word-letter").forEach((letter, index) => {
        const rotation = tilt[index % tilt.length];
        animations.push(letter.animate([
          {opacity:0, color:"#efb5bc", transform:'translateY(.48em) rotate(' + rotation + 'deg) scale(.64,.78)'},
          {opacity:1, offset:.67, transform:'translateY(-.035em) rotate(' + (-rotation * .13) + 'deg) scale(1.025,1.035)'},
          {opacity:1, color:"#f8f5e9", transform:"translateY(0) rotate(0deg) scale(1)"}
        ], {duration:540, delay:55 + index * 110, easing:"cubic-bezier(.17,.73,.28,1)", fill:"backwards"}));
      });
      root.dataset.intro = "letters";
      await delay(1360);
      if (run.signal.aborted) return;

      const landing = destination.getBoundingClientRect();
      const docked = 'translate(' + landing.left + 'px,' + landing.top + 'px) scale(' +
        landing.width / large.width + ',' + landing.height / large.height + ')';
      root.dataset.intro = "docking";
      // Let the outline reach the rim before the photograph rises through it.
      const sceneFinished = Promise.all([photoReady, delay(1000)]).then(async () => {
        if (run.signal.aborted) return;
        root.dataset.sceneReady = "";
        await delay(1150);
      });
      const dock = word.animate([{transform:centered,color:getComputedStyle(word).color},
        {transform:docked,color:getComputedStyle(destination).color}], {
        duration:760, easing:"cubic-bezier(.67,.01,.20,1)", fill:"forwards"
      });
      animations.push(dock);
      await dock.finished;
      if (run.signal.aborted) return;
      // Exchange the animated letters for the live masthead at the same position.
      root.dataset.intro = "reveal";
      await Promise.all([sceneFinished, delay(850)]);
    } catch (error) {
      if (error.name !== "AbortError") console.warn("Opening animation skipped.");
    } finally {
      clearTimeout(watchdog);
      finish();
    }
  }

  if (root.dataset.intro === "pending") playOpening();
  logoLink.title = "Amatō home";
  logoLink.addEventListener("click", event => {
    if (window.scrollY > 3 || reduced.matches || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    playOpening();
  });

  // The menu and weekly hours each get one entrance as the visitor reaches them.
  if (!reduced.matches && "IntersectionObserver" in window && word.animate) {
    const observer = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach(({target}) => {
        observer.unobserve(target);
        if (reduced.matches || root.dataset.intro || window.scrollY < 3) return;
        target.animate([
          {opacity:.4, transform:"translateY(20px)"},
          {opacity:1, transform:"translateY(0)"}
        ], {duration:520, easing:"cubic-bezier(.17,.75,.23,1)"});
      });
    }, {threshold:.12});
    document.querySelectorAll(".section-top, .menu-grid, .visit-copy, .schedule-sheet").forEach(element => observer.observe(element));
  }
})();
