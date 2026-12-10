import { SanityImg, type Img } from "./ui";
import { HalftonePortrait } from "./HalftonePortrait";

// Dots fly in on load, then the clear cut-out fades in over them (.hero-intro-* in globals.css).
export function HeroPhoto({ image, cutout, name }: { image: Img; cutout: boolean; name: string }) {
  return (
    <div className="hero-photo relative isolate aspect-[4/5]">
      <span aria-hidden className="absolute inset-x-[6%] bottom-[4%] top-[14%] -z-10 rounded-full bg-accent-soft" />
      <span aria-hidden className="hero-dots absolute inset-0 -z-20" />
      <span aria-hidden className="hero-ring absolute inset-x-[1%] bottom-[-1%] top-[9%] -z-10 rounded-full border-2 border-dashed border-peach/60" />
      <span aria-hidden className="absolute right-[8%] top-[18%] h-3 w-3 rounded-full bg-peach" />
      <span aria-hidden className="absolute bottom-[22%] left-[3%] h-2 w-2 rounded-full bg-accent" />
      {cutout && image?.url && (
        <div aria-hidden className="hero-intro-dots pointer-events-none absolute inset-x-0 bottom-0">
          <HalftonePortrait src={image.url} alt="" cutout once />
        </div>
      )}
      <SanityImg
        image={{ ...image, alt: image?.alt || `Portrait of ${name}` }}
        priority
        sizes="(min-width: 1024px) 384px, 320px"
        className={`photo-grade hero-intro-photo absolute inset-0 h-full w-full object-contain object-bottom ${
          cutout ? "[mask-image:linear-gradient(to_bottom,black_82%,transparent)]" : "rounded-full object-cover object-top"
        }`}
      />
    </div>
  );
}
