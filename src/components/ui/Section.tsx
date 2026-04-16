import React, { CSSProperties, HTMLAttributes } from "react";

export interface SectionProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * @title Margens mobile
   * @default { marginTop: 0px, marginBottom: 0px }
   */
  mobile?: Pick<CSSProperties, "marginTop" | "marginBottom">;

  /**
   * @title Margens desktop
   * @default { marginTop: 0px, marginBottom: 0px }
   */
  desktop?: Pick<CSSProperties, "marginTop" | "marginBottom">;
}

const DEFAULT_MOBILE_MARGIN_TOP = "16px";
const DEFAULT_MOBILE_MARGIN_BOTTOM = "0px";

const DEFAULT_DESKTOP_MARGIN_TOP = "32px";
const DEFAULT_DESKTOP_MARGIN_BOTTOM = "0px";

const Section: SchemaDrivenComponent<SectionProps> = ({
  mobile,
  desktop,
  ...htmlAttributes
}) => {
  const isMobile = true; // TODO: get viewport on server side

  const marginTop = isMobile
    ? (mobile?.marginTop ?? DEFAULT_MOBILE_MARGIN_TOP)
    : (desktop?.marginTop ?? DEFAULT_DESKTOP_MARGIN_TOP);

  const marginBottom = isMobile
    ? (mobile?.marginBottom ?? DEFAULT_MOBILE_MARGIN_BOTTOM)
    : (desktop?.marginBottom ?? DEFAULT_DESKTOP_MARGIN_BOTTOM);

  return <section style={{ marginTop, marginBottom }} {...htmlAttributes} />;
};

Section.schema = {
  type: "object",
  title: "Propriedades da seção",
  properties: {
    mobile: {
      type: "object",
      title: "Margens mobile",
      description: "Margens da seção para dispositivos móveis",
      properties: {
        marginTop: {
          type: "string",
          title: "Margem superior",
          default: DEFAULT_MOBILE_MARGIN_TOP,
        },
        marginBottom: {
          type: "string",
          title: "Margem inferior",
          default: DEFAULT_MOBILE_MARGIN_BOTTOM,
        },
      },
    },
    desktop: {
      type: "object",
      title: "Margens desktop",
      description: "Margens da seção para dispositivos desktop",
      properties: {
        marginTop: {
          type: "string",
          title: "Margem superior",
          default: DEFAULT_DESKTOP_MARGIN_TOP,
        },
        marginBottom: {
          type: "string",
          title: "Margem inferior",
          default: DEFAULT_DESKTOP_MARGIN_BOTTOM,
        },
      },
    },
  },
};

export default Section;
