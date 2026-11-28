export default function KaWatchLogo({
  variant = "mark",
  className = "h-10 w-10 rounded-xl",
  alt = "KaWatch official logo",
}) {
  const src =
    variant === "full"
      ? "/images/kawatch-logo.png"
      : "/images/kawatch-mark.png";

  return (
    <img
      src={src}
      alt={alt}
      className={`object-cover select-none ${className}`}
      draggable={false}
    />
  );
}
