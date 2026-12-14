import './styles/main.css'

import { createApp } from 'vue'

import router from './router/router'
import App from './ui/App.vue'

const app = createApp(App)

app.use(router)

app.mount('#app')
