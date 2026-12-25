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
        {
          label: "Self-hosting",
          items: [{ autogenerate: { directory: "self-hosting" } }],
        },
        {
          label: "Running events",
          items: [{ autogenerate: { directory: "running-events" } }],
        },
        {
          label: "Playing",
          items: [{ autogenerate: { directory: "playing" } }],
        },
        {
          label: "Writing challenges",
          items: [{ autogenerate: { directory: "writing-challenges" } }],
        },
        {
          label: "Contributing",
          items: [{ autogenerate: { directory: "contributing" } }],
        },
        {
          label: "Reference",
          items: [{ autogenerate: { directory: "reference" } }],
        },
      ],
      components: {
        SiteTitle: "@/components/Logo.astro",
      },
      customCss: ["@fontsource-variable/space-grotesk"],
    }),
  ],
});
