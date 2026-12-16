export const bookSpan = { y: 70, x: 36 } as const;

export const bookRest: readonly [x: number, y: number] = [5, 28];

export const bookTilt = (nx: number, ny: number) => ({ rx: -(ny - 0.5) * bookSpan.x, ry: (nx - 0.5) * bookSpan.y });

export const bookPose = (
  live: { rx: number; ry: number } | null,
  turned: boolean,
  rest: readonly [number, number] = bookRest,
) => {
  const tilt = live ? live.ry : rest[1];
  return {
    x: live ? live.rx : rest[0],
    y: tilt + (turned ? 180 : 0),
    shadowX: tilt * 0.4,
    shadowScale: 1 - Math.abs(tilt) / 180,
  };
};

export function mountBooks(root: ParentNode = document) {
  const stops: (() => void)[] = [];
  for (const host of root.querySelectorAll<HTMLElement>("[data-book]")) {
    const cube = host.querySelector<HTMLElement>("[data-book-cube]");
    const shadow = host.querySelector<HTMLElement>("[data-book-shadow]");
    if (!cube) continue;
    const [rx, ry] = (host.dataset.rest ?? "").split(",").map(Number);
    const resting: [number, number] =
      rx !== undefined && ry !== undefined && Number.isFinite(rx) && Number.isFinite(ry)
        ? [rx, ry]
        : [bookRest[0], bookRest[1]];
    const apply = () => {
      const pose = bookPose(null, host.getAttribute("aria-pressed") === "true", resting);
      cube.style.transform = `rotateX(${pose.x}deg) rotateY(${pose.y}deg)`;
      if (shadow) shadow.style.transform = `translateX(${pose.shadowX}%) scaleX(${pose.shadowScale})`;
    };
    const flip = () => {
      host.setAttribute("aria-pressed", String(host.getAttribute("aria-pressed") !== "true"));
      apply();
    };
    host.addEventListener("click", flip);
    new MutationObserver(apply).observe(host, { attributes: true, attributeFilter: ["aria-pressed"] });
    apply();
    stops.push(() => {
      host.removeEventListener("click", flip);
    });
  }
  return () => stops.forEach((stop) => stop());
}
