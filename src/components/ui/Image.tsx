import NextImage from "next/image";
import type { ImageProps } from "next/image";

export type Props = ImageProps;

const Image: SchemaDrivenComponent<Props> = ({
  src,
  alt = "Imagem - Lojas Torra",
  width,
  height,
  ...props
}) => {
  if (!src) throw new Error("Image src is required");

  return (
    <NextImage
      src={src}
      alt={alt}
      width={width ?? 100}
      height={height ?? 100}
      {...props}
    />
  );
};

Image.schema = {
  type: "object",
  title: "Imagem",
  required: ["src", "alt"],
  properties: {
    src: {
      type: "string",
      title: "Imagem",
      widget: {
        "ui:widget": "media-gallery",
      },
    },
    alt: {
      type: "string",
      title: "Texto alternativo",
      description: "Texto alternativo da imagem",
    },
    width: {
      type: "number",
      title: "Largura (opcional)",
      description: "Largura da imagem",
    },
    height: {
      type: "number",
      title: "Altura (opcional)",
      description: "Altura da imagem",
    },
  },
};

export default Image;
