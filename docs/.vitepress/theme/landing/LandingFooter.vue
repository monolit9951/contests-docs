<script setup lang="ts">
import { useData } from 'vitepress'
import { computed } from 'vue'
import type { DareBayThemeConfig } from '../../chrome'
import { footerRooms } from '../../links'
import { LANDING_COPY, localeOf } from './copy'

const { theme, lang } = useData<DareBayThemeConfig>()
const locale = computed(() => localeOf(lang.value))
const copy = computed(() => LANDING_COPY[locale.value])
const rooms = computed(() => footerRooms(locale.value))
const links = computed(() => (theme.value.nav ?? []).slice(0, -1) as { text: string; link: string }[])
</script>

<template>
  <footer class="lp-footer">
    <div class="lp-container lp-footer-in">
      <div>© DareBay · <a :href="theme.darebayCta.productUrl" target="_self">{{ copy.footerHome }}</a><template v-for="room in rooms" :key="room.url"> · <a :href="room.url" target="_blank" rel="noreferrer">{{ room.name }}</a></template></div>
      <nav :aria-label="theme.navLabel"><a v-for="l in links" :key="l.link" :href="l.link" style="margin-inline-start:16px">{{ l.text }}</a></nav>
    </div>
  </footer>
</template>
