import { NAV_CURRENT } from "./utils/nav"

export default defineAppConfig({
  ui: {
    // Monochrome: the brand colour is the ink itself (main.css picks its shades).
    colors: { primary: "neutral", neutral: "neutral" },
    button: {
      // A hovered or pressed solid button goes a shade towards the page, its label still readable.
      compoundVariants: [
        {
          color: "primary",
          variant: "solid",
          class:
            "hover:bg-(--ui-color-primary-700) active:bg-(--ui-color-primary-700) dark:hover:bg-(--ui-color-primary-200) dark:active:bg-(--ui-color-primary-200)",
        },
      ],
    },
    // The header's links: the current one, and the one pointed at, tinted
    // rather than painted, so the page blurred under the header shows through.
    navigationMenu: {
      compoundVariants: [
        { variant: "pill", active: true, highlight: false, class: { link: NAV_CURRENT } },
        {
          variant: "pill",
          active: false,
          disabled: false,
          class: { link: "hover:before:bg-black/5 dark:hover:before:bg-white/8" },
        },
      ],
    },
    // A small, quiet chevron between the crumbs: it separates, the links speak.
    breadcrumb: { slots: { separatorIcon: "size-4 text-dimmed" } },
    // Placeholders and checkbox edges that can be seen (Nuxt UI's are under 3:1).
    input: { slots: { base: "placeholder:text-muted" } },
    textarea: { slots: { base: "placeholder:text-muted" } },
    // A disabled checkbox (a filter's choice with no home left) recedes further than Nuxt UI's 75%.
    checkbox: {
      slots: { base: "ring-(--ui-color-neutral-500)" },
      variants: { disabled: { true: { root: "opacity-50" } } },
    },
    radioGroup: {
      slots: { base: "ring-(--ui-color-neutral-500)" },
      variants: { disabled: { true: { item: "opacity-50" } } },
    },
    // The close button centred on a two-line header, its icon on the header's
    // side padding; a long title or description wraps before it.
    modal: { slots: { close: "top-6 end-2.5 sm:end-4.5", wrapper: "pe-8" } },
    // Menus float on a soft shadow with a faint edge.
    popover: {
      slots: {
        content:
          "bg-white dark:bg-(--ui-color-neutral-900) ring-black/5 dark:ring-white/10 shadow-xl shadow-black/8",
      },
    },
  },
})
