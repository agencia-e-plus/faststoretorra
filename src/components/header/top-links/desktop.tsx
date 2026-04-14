import { HTMLAttributes } from "react";
import { TopLinkProps, TopLinkSchema } from ".";
import { Icon } from "../../ui/Icon";

export interface DesktopLinksProps {
  links: TopLinkProps[];
}

export const DesktopLinks: SchemaDrivenComponent<
  DesktopLinksProps & HTMLAttributes<HTMLDivElement>
> = ({ links, className }) => {
  return (
    <div className="hidden lg:flex items-center text-white divide-x-2 divide-white">
      {links?.map(({ url, openInNewTab, icon, text, width, height }) => (
        <a
          href={url}
          target={openInNewTab ? "_blank" : undefined}
          className="text-white flex items-center pl-4 pr-4 xl:last:pr-0 gap-2 hover:text-primary-700 hover:underline whitespace-nowrap"
        >
          {icon && <Icon id={icon} height={height} width={width} />}
          <span className="text-xs font-lato font-bold">{text}</span>
        </a>
      ))}
    </div>
  );
};

DesktopLinks.schema = {
  type: "object",
  title: "Desktop Links",
  properties: {
    links: {
      type: "array",
      title: "Links",
      items: TopLinkSchema,
    },
  },
};
