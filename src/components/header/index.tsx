import Logo, { Props as LogoProps } from "../ui/Logo";
import Section, { SectionProps } from "../ui/Section";
import AlertCarousel, { AlertCarouselProps } from "./alert-carousel";
import { TopLinkProps, TopLinkSchema } from "./top-links";
import { DesktopLinks } from "./top-links/desktop";

export interface Props {
  sectionProps: SectionProps;
  logo: LogoProps;
  alertCarousel: AlertCarouselProps;
  links: TopLinkProps[];
}

const Header: SchemaDrivenComponent<Props> = ({
  logo,
  sectionProps,
  alertCarousel,
  links,
}) => {
  return (
    <Section {...sectionProps}>
      <header id="header" className="bg-white fixed w-full z-50">
        {/* Top - Mobile & Desktop */}
        <div className="flex justify-center bg-secondary-700 px-4 py-1">
          <div className="flex justify-between w-full container-center">
            {/* Alerts */}
            <AlertCarousel {...alertCarousel} />

            <DesktopLinks links={links} />
          </div>
        </div>

        {/* Middle - Mobile */}

        {/* Bottom - Mobile */}
        <Logo {...logo} />

        {/* <Logo {...logo} /> */}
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
  },
};

export default Header;
