// @ts-check
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://docs.openctfp.uk",
  integrations: [
    starlight({
      title: "OpenCTFP",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.openctfp.uk",
        },
        {
          icon: "discord",
          label: "Discord",
          href: "https://discord.openctfp.uk",
        },
      ],
      editLink: {
        baseUrl: "https://github.com/Proteus-Systems/OpenCTFP/edit/main/docs/",
      },
      sidebar: [
        {
          label: "Getting started",
          items: [{ autogenerate: { directory: "getting-started" } }],
        },
      ],
      components: {
        SiteTitle: "@/components/Logo.astro",
      },
      customCss: ["@fontsource-variable/space-grotesk"],
    }),
  ],
});
