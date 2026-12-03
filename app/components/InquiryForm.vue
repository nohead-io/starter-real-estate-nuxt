<script setup lang="ts">
import type { InquiryField, InquiryResult } from "#shared/types/listing"

// A message about a listing, for its agent. The server creates it as an
// unpublished record in Nohead (server/api/inquiries.post.ts).
const props = defineProps<{ listing: string; agent?: string }>()

const values = reactive<Record<InquiryField, string>>({ name: "", email: "", phone: "", message: "" })
const website = ref("") // people never see it; bots fill it in
const turnstile = ref("")
const turnstileWidget = useTemplateRef<{ reset: () => void }>("turnstileWidget")
const checksBrowser = Boolean(useRuntimeConfig().public.turnstile?.siteKey)

const sending = ref(false)
const result = ref<InquiryResult>()
const form = useTemplateRef<HTMLFormElement>("form")
const thanks = useTemplateRef<HTMLElement>("thanks")

/** A field's error from the API ("is required"), as a sentence beside it: "Email is required". */
const LABELS: Record<InquiryField, string> = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  message: "Message",
}
const errorOf = (field: InquiryField) => {
  const error = result.value?.errors?.[field]
  return error ? `${LABELS[field]} ${error}` : undefined
}

async function send() {
  sending.value = true
  try {
    result.value = await $fetch("/api/inquiries", {
      method: "POST",
      body: { listing: props.listing, ...values, website: website.value, turnstile: turnstile.value },
    })
  } catch {
    result.value = {
      sent: false,
      error: "Your message couldn’t be sent. Check your connection and try again.",
    }
  } finally {
    sending.value = false
    // A Turnstile token works once.
    if (!result.value?.sent) turnstileWidget.value?.reset()
  }
  // Focus goes to what changed: the thanks, the first field with a problem, or the form's error.
  await nextTick()
  if (result.value?.sent) thanks.value?.focus()
  else
    (
      form.value?.querySelector<HTMLElement>('[aria-invalid="true"]') ??
      form.value?.querySelector<HTMLElement>('[role="alert"]')
    )?.focus()
}
</script>

<template>
  <div
    v-if="result?.sent"
    ref="thanks"
    tabindex="-1"
    role="status"
    class="rounded-md bg-elevated p-4 text-sm focus:outline-none"
  >
    <p class="font-medium text-highlighted">Thanks, your message is on its way.</p>
    <p class="mt-1 text-toned">
      It’s with {{ agent ?? "the agent" }}. On this demo nobody will reply: messages are deleted regularly.
    </p>
  </div>
  <form v-else ref="form" class="space-y-4" @submit.prevent="send">
    <!-- For the demo only: delete it for your own site, and "On this demo…" above. -->
    <UAlert
      icon="i-lucide-info"
      color="neutral"
      variant="subtle"
      title="This is a demo"
      description="Messages go to its Nohead project and are deleted regularly, so don’t send your real details."
    />
    <UFormField label="Name" name="name" :error="errorOf('name')" required>
      <UInput v-model="values.name" autocomplete="name" required maxlength="120" class="w-full" />
    </UFormField>
    <UFormField label="Email" name="email" :error="errorOf('email')" required>
      <UInput v-model="values.email" type="email" autocomplete="email" required class="w-full" />
    </UFormField>
    <UFormField label="Phone" name="phone" hint="Optional" :error="errorOf('phone')">
      <UInput v-model="values.phone" type="tel" autocomplete="tel" maxlength="30" class="w-full" />
    </UFormField>
    <UFormField label="Message" name="message" :error="errorOf('message')" required>
      <UTextarea
        v-model="values.message"
        :rows="4"
        required
        maxlength="2000"
        :ui="{ base: 'leading-6 md:leading-5' }"
        placeholder="When could I see it?"
        class="w-full"
      />
    </UFormField>
    <!-- For bots: hidden from people and from screen readers. -->
    <input
      v-model="website"
      name="website"
      type="text"
      tabindex="-1"
      autocomplete="off"
      aria-hidden="true"
      class="absolute -left-[9999px] size-px opacity-0"
    />
    <NuxtTurnstile v-if="checksBrowser" ref="turnstileWidget" v-model="turnstile" />
    <p v-if="result?.error" role="alert" tabindex="-1" class="text-sm text-error focus:outline-none">
      {{ result.error }}
    </p>
    <UButton type="submit" label="Send" :loading="sending" block />
  </form>
</template>
