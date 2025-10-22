import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import VueCookies from "vue-cookies";
import 'ant-design-vue/dist/reset.css';

const app = createApp(App)
app.use(router)
app.use(VueCookies);
app.mount('#app')
