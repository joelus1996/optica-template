import Image, { type ImageProps } from "next/image";

/** next/image que sirve sin optimizar las URLs externas (solo se optimizan las imágenes locales). */
export function SmartImage(props: ImageProps) {
  const external = typeof props.src === "string" && !props.src.startsWith("/");
  return <Image {...props} unoptimized={props.unoptimized || external} alt={props.alt} />;
}
