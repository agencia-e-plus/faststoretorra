import { icons, type AvailableIcons } from "../../ui/IconTypes";

export interface TopLinkProps {
  url: string;
  icon: AvailableIcons;
  text: string;
  width: number;
  height: number;
  openInNewTab: boolean;
}

export const TopLinkSchema: SchemaObject<TopLinkProps> = {
  type: "object",
  title: "Item",
  required: ["url", "text", "icon"],
  properties: {
    url: { type: "string", title: "URL" },
    text: { type: "string", title: "Texto" },
    icon: { type: "string", title: "Ícone", enum: icons },
    width: { type: "number", title: "Largura" },
    height: { type: "number", title: "Altura" },
    openInNewTab: { type: "boolean", title: "Abrir em nova aba?" },
  },
};
