// @ts-check
import withNuxt from "./.nuxt/eslint.config.mjs"

export default withNuxt({
  rules: {
    // Prettier formats the templates, void elements as <input />.
    "vue/html-self-closing": "off",
  },
})
