import { createApp } from 'vue'

import App from './App.vue'
import router from './router'
import './styles/global.css'
import { initEventTiming } from './performance/event-timing'

// 尽早挂上 Event Timing 观察器，保证首个交互也能被记录。
initEventTiming()

const app = createApp(App)
app.use(router)
app.mount('#app')
