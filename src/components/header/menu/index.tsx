export interface LabelProps {
  text: string;
  url?: string;
  highlightType?: "regular" | "new" | "outlet";
}

export interface ItemProps {
  label?: LabelProps;
  children?: ItemProps[];
}

export interface MenuProps {
  gaEvent?: GAEvent;
  items: ItemProps[];
}

// Schema
const LabelSchema: SchemaObject<LabelProps> = {
  type: "object",
  properties: {
    text: {
      type: "string",
      title: "Nome/Título",
      description: "Nome do item / Título do submenu",
    },
    url: {
      type: "string",
      title: "URL",
    },
    highlightType: {
      type: "string",
      title: "Tipo de destaque",
      enum: ["regular", "new", "outlet"],
      enumNames: ["Padrão", "Novidade", "Outlet"],
      default: "regular",
      widget: {
        "ui:widget": "radio",
      },
    },
  },
};

const buildSchema = (
  depth: number,
  currentLevel: number = 0,
): SchemaObject<ItemProps> => {
  return {
    type: "object",
    title: `Nível ${currentLevel} / Item`,
    properties: {
      label: LabelSchema,
      children:
        currentLevel === depth
          ? undefined
          : { type: "array", items: buildSchema(depth, currentLevel + 1) },
    },
  };
};

export const MenuSchema: SchemaObject<MenuProps> = {
  type: "object",
  title: "Configuração do menu (navbar)",
  properties: {
    items: {
      type: "array",
      items: buildSchema(2),
    },
  },
};
