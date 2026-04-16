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
    <div className="hidden items-center divide-x-2 divide-white text-white lg:flex">
      {links?.map(({ url, openInNewTab, icon, text, width, height }) => (
        <a
          href={url}
          target={openInNewTab ? "_blank" : undefined}
          className="hover:text-primary-700 flex items-center gap-2 pr-4 pl-4 whitespace-nowrap text-white hover:underline xl:last:pr-0"
        >
          {icon && <Icon id={icon} height={height} width={width} />}
          <span className="font-lato text-xs font-bold">{text}</span>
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
