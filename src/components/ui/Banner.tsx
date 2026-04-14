import React, { HTMLAttributes } from "react";
import Link from "next/link";
import Image, { Props as ImageProps } from "./Image";

export interface BannerProps {
  image: ImageProps;
  link: { url: string; openInNewTab?: boolean };
}

const Banner: SchemaDrivenComponent<
  BannerProps & HTMLAttributes<HTMLAnchorElement>
> = ({ image, link, ...props }) => {
  return (
    <Link
      href={link.url}
      target={link.openInNewTab ? "_blank" : "_self"}
      {...props}
    >
      <Image {...image} />
    </Link>
  );
};

Banner.schema = {
  type: "object",
  title: "Banner",
  properties: {
    image: Image.schema,
    link: {
      type: "object",
      title: "Link",
      properties: {
        url: {
          type: "string",
          title: "URL",
          description: "URL de redirecionamento do banner",
        },
        openInNewTab: {
          type: "boolean",
          title: "Abrir em nova aba?",
          description:
            "Se marcado, o banner redireciona para a URL em uma nova aba",
          widget: {
            "ui:widget": "radio",
          },
        },
      },
    },
  },
};

export default Banner;
