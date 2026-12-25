const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const TRAIL_LIFETIME_MS = 4800;
const TRAIL_FADE_DELAY_MS = 420;
const TRAIL_FADE_DURATION_MS = 2100;

/** Owns the plane path, its exhaust trail, scroll progress, and map landing. */
export function initFlight() {
  const plane = document.querySelector('#plane');
  const stage = document.querySelector('#islandStage');
  const trailSvg = document.querySelector('#contrailSvg');
  const trailGroup = document.querySelector('#contrailSegments');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sections = ['intro', 'about', 'personality', 'projects', 'awards', 'map']
    .map((id) => document.getElementById(id));
  const anchors = [...document.querySelectorAll('.progress-rail a')];
  const trailPoints = [];

  let flightStarted = false;
  let queued = false;
  let flightAngle = -18;
  let fadeTimer = 0;
  let clearTimer = 0;

  function curvedPath(points) {
    if (points.length < 2) return '';

    let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let index = 0; index < points.length - 1; index += 1) {
      const p0 = points[Math.max(0, index - 1)];
      const p1 = points[index];
      const p2 = points[index + 1];
      const p3 = points[Math.min(points.length - 1, index + 2)];
      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;
      path += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}`
        + ` ${c2x.toFixed(1)} ${c2y.toFixed(1)}`
        + ` ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return path;
  }

  function offsetPoints(points, side) {
    return points.map((point, index) => {
      const previous = points[Math.max(0, index - 1)];
      const next = points[Math.min(points.length - 1, index + 1)];
      const dx = next.x - previous.x;
      const dy = next.y - previous.y;
      const length = Math.max(1, Math.hypot(dx, dy));
      const drift = Math.sin(index * 1.73 + point.at * 0.0018) * 2.8
        + Math.cos(index * 0.83 + point.at * 0.0011) * 1.2;
      const offset = side * (5.5 + Math.sin(index * 0.71 + point.at * 0.001) * 2) + drift;
      return {
        x: point.x - (dy / length) * offset,
        y: point.y + (dx / length) * offset,
        at: point.at,
      };
    });
  }

  function createTrailPath(className, data, width, opacity, filter) {
    const path = document.createElementNS(SVG_NAMESPACE, 'path');
    path.setAttribute('class', className);
    path.setAttribute('d', data);
    path.setAttribute('stroke-width', width.toFixed(2));
    path.setAttribute('opacity', opacity.toFixed(3));
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    if (filter) path.setAttribute('filter', filter);
    return path;
  }

  function drawContrail(scrollTop, viewportWidth) {
    if (trailPoints.length < 2) return;

    const now = performance.now();
    const points = trailPoints.map((point, index) => {
      const previous = trailPoints[Math.max(0, index - 1)];
      const next = trailPoints[Math.min(trailPoints.length - 1, index + 1)];
      const x = point.x * viewportWidth;
      const y = point.docY - scrollTop;
      const dx = (next.x - previous.x) * viewportWidth;
      const dy = next.docY - previous.docY;
      const length = Math.max(1, Math.hypot(dx, dy));
      const sway = Math.sin(index * 1.9 + point.at * 0.002) * 2.4;
      return {
        x: x - (dy / length) * sway,
        y: y + (dx / length) * sway,
        at: point.at,
        speed: point.speed,
      };
    });

    const strokes = [];
    for (let index = 0; index < points.length - 1; index += 2) {
      const end = Math.min(points.length, index + 4);
      const slice = points.slice(Math.max(0, index - 1), end);
      const path = curvedPath(slice);
      if (!path) continue;

      const middle = points[Math.min(points.length - 1, index + 1)];
      const nearPlane = (index + 1) / (points.length - 1);
      const age = Math.max(0, now - middle.at);
      const strength = Math.pow(Math.max(0, 1 - age / 3600), 1.2);
      const wakeAge = 1 - nearPlane;
      const speed = middle.speed ?? 0;
      strokes.push(createTrailPath(
        'contrail-haze', path, 7 + 21 * wakeAge,
        (0.12 + 0.13 * speed + 0.16 * wakeAge) * strength, 'url(#airflowTexture)',
      ));
      strokes.push(createTrailPath(
        'contrail-body', path, 2.2 + 8 * wakeAge,
        (0.15 + 0.18 * speed + 0.09 * wakeAge) * strength, 'url(#airflowTexture)',
      ));
      strokes.push(createTrailPath(
        'contrail-core', path, 1.4 + 1.8 * speed,
        (0.2 + 0.52 * speed) * strength * nearPlane, 'url(#trailBlur)',
      ));

      if (index % 4 === 0) {
        const wisp = curvedPath(slice.map((point, sliceIndex) => ({
          ...point,
          x: point.x + Math.sin((sliceIndex + index) * 1.4) * 2.6,
          y: point.y + Math.cos((sliceIndex + index) * 1.1) * 1.8,
        })));
        if (wisp) strokes.push(createTrailPath(
          'contrail-wisp', wisp, 1.4 + 1.8 * wakeAge,
          (0.07 + 0.11 * wakeAge) * strength, 'url(#trailBlur)',
        ));
      }
    }

    strokes.push(createTrailPath(
      'contrail-wisp', curvedPath(offsetPoints(points, 1)), 2.2, 0.08, 'url(#trailBlur)',
    ));
    strokes.push(createTrailPath(
      'contrail-wisp', curvedPath(offsetPoints(points, -1)), 1.7, 0.06, 'url(#trailBlur)',
    ));
    trailGroup.replaceChildren(...strokes);
    trailSvg.classList.add('visible');
  }

  function recordContrail(x, y, viewportWidth, scrollTop) {
    const width = viewportWidth <= 760 ? 68 : 116;
    const height = viewportWidth <= 760 ? 66 : 108;
    const heading = (flightAngle + 38) * Math.PI / 180;
    const point = {
      x: (x + width * 0.5 - Math.cos(heading) * width * 0.31) / viewportWidth,
      docY: scrollTop + y + height * 0.5 - Math.sin(heading) * height * 0.31,
      at: performance.now(),
      speed: 0,
    };
    const previous = trailPoints.at(-1);

    if (!previous) {
      trailPoints.push(point);
    } else {
      const dx = (point.x - previous.x) * viewportWidth;
      const dy = point.docY - previous.docY;
      const distance = Math.hypot(dx, dy);
      if (distance > 4.5) {
        point.speed = Math.min(1, distance * 0.035);
        let target = Math.atan2(dy, dx) * 180 / Math.PI - 38;
        while (target - flightAngle > 180) target -= 360;
        while (target - flightAngle < -180) target += 360;
        flightAngle += Math.max(-15, Math.min(15, (target - flightAngle) * 0.3));
        const adjustedHeading = (flightAngle + 38) * Math.PI / 180;
        point.x = (x + width * 0.5 - Math.cos(adjustedHeading) * width * 0.31)
          / viewportWidth;
        point.docY = scrollTop + y + height * 0.5
          - Math.sin(adjustedHeading) * height * 0.31;
        trailPoints.push(point);
      }
    }

    const now = performance.now();
    while (trailPoints.length > 2 && now - trailPoints[0].at > TRAIL_LIFETIME_MS) {
      trailPoints.shift();
    }
    if (trailPoints.length > 100) trailPoints.splice(0, trailPoints.length - 100);
    drawContrail(scrollTop, viewportWidth);
    return flightAngle;
  }

  function restoreContrail() {
    window.clearTimeout(fadeTimer);
    window.clearTimeout(clearTimer);
    trailSvg.classList.remove('fading');
    if (trailPoints.length > 1) trailSvg.classList.add('visible');
  }

  function fadeContrail() {
    if (trailPoints.length < 2) return;
    trailSvg.classList.add('fading');
    clearTimer = window.setTimeout(() => {
      trailPoints.length = 0;
      trailGroup.replaceChildren();
      trailSvg.classList.remove('visible', 'fading');
    }, TRAIL_FADE_DURATION_MS);
  }

  function updateFlight() {
    queued = false;
    if (reducedMotion || !flightStarted) return;

    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const progress = Math.min(1, scrollTop / maxScroll);
    const viewportWidth = innerWidth;
    const viewportHeight = innerHeight;
    let x;
    let y;
    let scale;
    let opacity = 1;

    if (progress < 0.18) {
      const t = progress / 0.18;
      x = viewportWidth * (0.72 - 0.23 * t);
      y = viewportHeight * (0.72 - 0.45 * t);
      scale = 1.16 - 0.18 * t;
    } else if (progress < 0.80) {
      const t = (progress - 0.18) / 0.62;
      x = viewportWidth * (0.49 + 0.22 * t + 0.045 * Math.sin(Math.PI * t));
      y = viewportHeight * (0.27 + 0.38 * t
        + 0.025 * Math.sin(Math.PI * 1.1 * t));
      scale = 0.98 - 0.08 * t;
      opacity = 0.91;
    } else {
      const t = Math.min(1, (progress - 0.80) / 0.20);
      x = viewportWidth * (0.71 + 0.21 * t);
      y = viewportHeight * (0.66 - 0.22 * t);
      scale = 0.90 - 0.52 * t;
      opacity = 1 - 0.42 * t;
    }

    // Interpolate broad, continuous S turns between chapter centers.
    const documentTop = (section) => section.getBoundingClientRect().top + scrollTop;
    const stops = sections.map((section, index) => ({
      at: index === 0 ? 0 : documentTop(section) - viewportHeight * 0.2,
      x: [0.78, 0.18, 0.82, 0.16, 0.84, 0.16][index],
    }));
    // Reach the left side before station 05, then approach the airport inside the map.
    stops[stops.length - 1].at = documentTop(sections.at(-1)) - viewportHeight * 0.65;
    let segment = 0;
    while (segment < stops.length - 2 && scrollTop > stops[segment + 1].at) segment += 1;
    const from = stops[segment];
    const to = stops[segment + 1];
    const t = Math.min(1, Math.max(0, (scrollTop - from.at) / Math.max(1, to.at - from.at)));
    const eased = (1 - Math.cos(t * Math.PI)) / 2;
    x = viewportWidth * (from.x + (to.x - from.x) * eased) - plane.offsetWidth * 0.5;
    y = viewportHeight * (0.43 + 0.10 * Math.sin(t * Math.PI));
    const mapArt = document.querySelector('#islandArt').getBoundingClientRect();
    const approach = Math.min(1, Math.max(0,
      (viewportHeight * 0.65 - mapArt.top) / (viewportHeight * 0.45)));
    const approachEase = approach * approach * (3 - 2 * approach);
    x += (mapArt.left + mapArt.width * 0.885 - plane.offsetWidth * 0.5 - x) * approachEase;
    y += (mapArt.top + mapArt.height * 0.245 - plane.offsetHeight * 0.5 - y) * approachEase;

    const direction = recordContrail(x, y, viewportWidth, scrollTop);
    plane.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
      + ` rotate(${direction}deg) scale(${scale})`;

    const mapTop = stage.getBoundingClientRect().top;
    const landingFade = Math.min(1, Math.max(0,
      (viewportHeight - mapTop) / (viewportHeight * 0.22)));
    plane.style.opacity = String(opacity * (1 - landingFade));
    trailGroup.style.opacity = String(1 - landingFade);
    stage.classList.toggle('plane-landed', landingFade === 1);
    stage.classList.toggle('arrived', mapTop < viewportHeight * 0.78);

    let activeSection = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top < viewportHeight * 0.54) activeSection = index;
    });
    anchors.forEach((anchor, index) => {
      anchor.classList.toggle('active', index === activeSection);
    });
  }

  function scheduleFlightUpdate() {
    restoreContrail();
    if (!queued) {
      queued = true;
      requestAnimationFrame(updateFlight);
    }
    window.clearTimeout(fadeTimer);
    fadeTimer = window.setTimeout(fadeContrail, TRAIL_FADE_DELAY_MS);
  }

  window.addEventListener('scroll', scheduleFlightUpdate, { passive: true });
  window.addEventListener('resize', scheduleFlightUpdate);
  requestAnimationFrame(updateFlight);

  return function startFlight() {
    if (flightStarted) return;
    flightStarted = true;
    requestAnimationFrame(updateFlight);
  };
}
