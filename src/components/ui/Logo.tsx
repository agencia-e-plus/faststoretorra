import Link from "next/link";
import Image from "./Image";

import type { Props as ImageProps } from "./Image";

export interface Props {
  image: ImageProps;
  goToHome?: boolean;
}

const Logo: SchemaDrivenComponent<Props> = ({ image, goToHome = true }) => {
  return (
    <Link href={goToHome ? "/" : "#"} title={image.alt}>
      <Image {...image} />
    </Link>
  );
};

Logo.schema = {
  type: "object",
  properties: {
    image: Image.schema,
    goToHome: {
      type: "boolean",
      title: "Ir para home ao clicar",
      description: "Se marcado, o logo redireciona para a home ao ser clicado",
      widget: {
        "ui:widget": "radio",
      },
    },
  },
};

export default Logo;
