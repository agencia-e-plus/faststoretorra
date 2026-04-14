import { useId } from "react";
import Banner, { BannerProps } from "../../ui/Banner";
import { Slider, PrevButton, NextButton, SliderItem } from "../../slider";
import SliderJS from "../../slider/SliderJS";

import { produce } from "immer";
import { Icon } from "../../ui/Icon";
import { useDevice } from "../../../hooks/useDevice";

// import type { ImageWidget } from "apps/admin/widgets.ts";
// import Image from "apps/website/components/Image.tsx";
// import Icon, { AvailableIcons } from "site/components/ui/Icon.tsx";

interface BannersConfig {
  width: number;
  height: number;
  items?: BannerProps[];
}

export interface AlertCarouselProps {
  carouselInterval?: number;
  mobile: BannersConfig;
  desktop: BannersConfig;
}

const AlertCarousel: SchemaDrivenComponent<AlertCarouselProps> = ({
  carouselInterval = 5,
  mobile,
  desktop,
}: AlertCarouselProps) => {
  const { isMobile } = useDevice();
  const id = useId();

  const { items = [], width, height } = isMobile ? mobile : desktop;

  const showArrows = items.length > 1;

  return (
    <div id={id} className="mx-auto flex justify-center lg:justify-between ">
      <div className="w-full max-w-[737px] flex relative gap-4">
        {/* ArrowLeft */}
        {showArrows && (
          <PrevButton className="data-disabled:opacity-50">
            <Icon id="ArrowLeft" width={8} height={17} className="text-white" />
          </PrevButton>
        )}

        {/* Slider */}
        <Slider className="carousel carousel-center gap-6">
          {items.map(({ image, link }, index) => (
            <SliderItem
              index={index}
              className="carousel-item items-center justify-center w-full"
            >
              <Banner image={{ ...image, width, height }} link={link} />
            </SliderItem>
          ))}
        </Slider>

        {/* ArrowRight */}
        {showArrows && (
          <NextButton className="data-disabled:opacity-50">
            <Icon
              id="ArrowRight"
              width={8}
              height={17}
              className="text-white"
            />
          </NextButton>
        )}
      </div>

      {/* Slider */}
      <SliderJS rootId={id} interval={carouselInterval * 1e3} />
    </div>
  );
};

// Reconstrói o schema do Banner para remover as propriedades de width e height
const BannerSchema = produce(Banner.schema, (draft) => {
  delete draft.properties.image?.properties?.width;
  delete draft.properties.image?.properties?.height;
});

AlertCarousel.schema = {
  title: "Alertas",
  type: "object",
  properties: {
    mobile: {
      type: "object",
      title: "Configuração de banners - Mobile",
      properties: {
        width: {
          type: "number",
          title: "Largura",
        },
        height: {
          type: "number",
          title: "Altura",
        },
        items: {
          type: "array",
          title: "Banners",
          items: BannerSchema,
        },
      },
    },
    desktop: {
      type: "object",
      title: "Configuração de banners - Desktop",
      properties: {
        width: {
          type: "number",
          title: "Largura",
        },
        height: {
          type: "number",
          title: "Altura",
        },
        items: {
          type: "array",
          title: "Banners",
          items: BannerSchema,
        },
      },
    },
  },
};

export default AlertCarousel;
