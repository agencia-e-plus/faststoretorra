import Logo, { Props as LogoProps } from "../ui/Logo";
import Section, { SectionProps } from "../ui/Section";
import AlertCarousel, { AlertCarouselProps } from "./alert-carousel";
import { TopLinkProps, TopLinkSchema } from "./top-links";
import { DesktopLinks } from "./top-links/desktop";
import { MenuProps, MenuSchema } from "./menu";
import { DesktopMenu } from "./menu/desktop";
import { MENU_MOCK } from "./menu/menu.mock";

export interface Props {
  sectionProps: SectionProps;
  logo: LogoProps;
  alertCarousel: AlertCarouselProps;
  links: TopLinkProps[];
  menu: MenuProps;
}

const Header: SchemaDrivenComponent<Props> = ({
  logo,
  sectionProps,
  alertCarousel,
  links,
  menu,
}) => {
  return (
    <Section {...sectionProps}>
      <header id="header" className="fixed z-50 w-full bg-white">
        {/* Top - Mobile & Desktop */}
        <div className="bg-secondary-700 flex justify-center px-4 py-1">
          <div className="container-center flex w-full justify-between">
            {/* Alerts */}
            <AlertCarousel {...alertCarousel} />

            <DesktopLinks links={links} />
          </div>
        </div>

        {/* Menu, Logo & buttons - Mobile */}
        <div>
          <Logo {...logo} />
        </div>

        {/* Search - Mobile */}

        {/* Menu - Desktop */}
        {/* TODO use prop 'menu' from CMS */}
        <DesktopMenu items={MENU_MOCK} />
      </header>
    </Section>
  );
};

Header.schema = {
  type: "object",
  title: "Header",
  properties: {
    sectionProps: Section.schema,
    logo: Logo.schema,
    alertCarousel: AlertCarousel.schema,
    links: {
      type: "array",
      title: "Links do header",
      items: TopLinkSchema,
    },
    menu: MenuSchema,
  },
};

export default Header;
