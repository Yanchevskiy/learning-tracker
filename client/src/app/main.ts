import './styles/main.css'

import { createApp } from 'vue'

import ui from '@nuxt/ui/vue-plugin'

import router from './router/router'
import App from './ui/App.vue'

const app = createApp(App)

app.use(router)
app.use(ui)

app.mount('#app')
