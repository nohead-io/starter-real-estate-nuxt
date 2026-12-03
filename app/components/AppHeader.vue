<script setup lang="ts">
const route = useRoute()
// A home's page belongs to the list it's in (app/middleware/listing-deal.ts).
const listingDeal = useState<"Sale" | "Rent" | undefined>("listing-deal")
const section = computed(() => {
  if (route.path === "/") return "sale"
  if (route.path === "/rent") return "rent"
  if (route.path.startsWith("/listings/")) {
    return listingDeal.value === "Rent" ? "rent" : listingDeal.value === "Sale" ? "sale" : undefined
  }
  if (route.path.startsWith("/neighbourhoods")) return "neighbourhoods"
  if (route.path === "/about") return "about"
  return undefined
})
/**
 * A section's link. On the section's own page it's the current page (active,
 * with aria-current); on a page within it (a home, a neighbourhood) it looks
 * the same, as Nuxt UI draws an active link, without claiming to be the page.
 */
function link(label: string, to: string, key: string, page: boolean) {
  const here = section.value === key
  return {
    label,
    to,
    active: here && page,
    class: here && !page ? `text-primary ${NAV_CURRENT}` : undefined,
  }
}
const links = computed(() => [
  link("For sale", "/", "sale", route.path === "/"),
  link("To rent", "/rent", "rent", route.path === "/rent"),
  link("Neighbourhoods", "/neighbourhoods", "neighbourhoods", route.path === "/neighbourhoods"),
])
const about = computed(() => link("About", "/about", "about", true))
</script>

<template>
  <UHeader title="Sash & Brick" to="/" :ui="{ container: 'max-w-none' }">
    <UNavigationMenu :items="links" />
    <template #right>
      <UNavigationMenu :items="[about]" class="hidden lg:flex" />
    </template>
    <template #body>
      <!--
        The phone menu has the screen: larger links, easier to tap, dropping in
        one after another as it opens (menu-links, app/assets/css/main.css).
      -->
      <UNavigationMenu
        :items="[...links, about]"
        orientation="vertical"
        class="-mx-2.5"
        :ui="{ list: 'menu-links', link: 'px-3 py-3 text-xl font-semibold' }"
      />
    </template>
  </UHeader>
</template>
