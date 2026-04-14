import type { JSX } from "react";
import { twMerge } from "tailwind-merge";

export type DotProps = {
  index: number;
} & JSX.IntrinsicElements["div"];

export type CounterProps = {
  index: number;
  totalImages: number;
} & JSX.IntrinsicElements["div"];

export function Dot({ index, ...props }: DotProps) {
  return <div data-dot={index} {...props} />;
}

export type ButtonProps = JSX.IntrinsicElements["button"];

export function NextButton(props: ButtonProps) {
  return (
    <button data-slide="next" aria-label="Next item" rel="prev" {...props} />
  );
}

export function PrevButton(props: ButtonProps) {
  return (
    <button
      data-slide="prev"
      aria-label="Previous item"
      rel="next"
      {...props}
    />
  );
}

export type ItemProps = {
  index: number;
} & JSX.IntrinsicElements["li"];

export function SliderItem({ index, ...props }: ItemProps) {
  return <li data-slider-item={index} {...props} />;
}

export type SliderProps = JSX.IntrinsicElements["ul"];
export function Slider(props: SliderProps) {
  return <ul data-slider {...props} />;
}

export function Step({
  currentIndex = 1,
  className: _className,
  ...props
}: { currentIndex?: number } & JSX.IntrinsicElements["span"]) {
  return (
    <span
      data-step
      className={twMerge("carousel-step", _className?.toString())}
      {...props}
    >
      {currentIndex}
    </span>
  );
}
