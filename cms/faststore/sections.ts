/**
 * @fileoverview Sections file for generating the sections.json file
 * @description This file is used to generate the sections.json file
 * @usage Run `bun run gens` (or `npm run gens` etc), which runs `scripts/gens.ts`, to generate `sections.json`. Components must follow the `SchemaDrivenComponent` interface.
 * @author alanvncs
 */

import Header from "../../src/components/header";

type Section = {
  name: string;
  component: SchemaDrivenComponent<any>;
};

const sections: Section[] = [
  {
    name: "Header",
    component: Header,
  },
];

export default sections;
