// @ts-check
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import headingBadges from "starlight-heading-badges";
import imageZoom from "starlight-image-zoom";
import linkValidator from "starlight-links-validator";
import scrollToTop from "starlight-scroll-to-top";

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
          label: "Accounts and users",
          items: [{ autogenerate: { directory: "accounts" } }],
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
          label: "Reference",
          items: [{ autogenerate: { directory: "reference" } }],
        },
        {
          label: "Contributing",
          items: [{ autogenerate: { directory: "contributing" } }],
        },
      ],
      components: {
        SiteTitle: "@/components/Logo.astro",
      },
      customCss: ["@/styles/custom.css"],
      plugins: [headingBadges(), imageZoom(), linkValidator(), scrollToTop()],
    }),
  ],
});
