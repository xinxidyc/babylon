import { createRouter, createWebHistory } from 'vue-router'
import VueCookies from "vue-cookies";
import Home from '../views/Home.vue'
import HomeOne from '../views/Homeone.vue'
import HomeTwo from '../views/Hometwo.vue'
import HomeThree from '../views/Homethree.vue'
import test from '../views/test.vue'
import xssview from '../views/xssview.vue'
import Login from '../views/Login.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/1',
      name: 'homeone',
      component: HomeOne,
      meta: { requiresAuth: true }
    },
    {
      path: '/',
      name: 'home',
      component: xssview, //Home
      meta: { requiresAuth: true }
    },
    {
      path: '/2',
      name: 'hometwo',
      component: HomeTwo,
      meta: { requiresAuth: true }
    },
    {
      path: '/3',
      name: 'homethree',
      component: HomeThree,
      meta: { requiresAuth: true }
    },
    {
      path: '/test',
      name: 'test',
      component: test,
      meta: { requiresAuth: true }
    },
    {
      path: '/login',
      name: 'login',
      component: Login
    },
  ]
})


router.beforeEach((to, from, next) => {
  if (to.matched.some(record => record.meta.requiresAuth)) {
    const token = VueCookies.get('tgc') 
    if (!token) {
      next({
        path: '/login',
        query: { redirect: to.fullPath }
      })
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router

