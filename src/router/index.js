import Vue from "vue"
import VueRouter from "vue-router"
import UserLogin from "@/views/UserLogin.vue"
import UserRegister from "@/views/UserRegister.vue"
import TodoDashboard from "@/views/TodoDashboard.vue"

Vue.use(VueRouter);

const routes = [
  {
    path: "/login",
    name: "Login",
    component: UserLogin,
  },
  {
    path: "/register",
    name: "Register",
    component: UserRegister,
  },
  {
    path: "/",
    name: "Dashboard",
    meta: {
        requiresAuth: true
    },
    component: TodoDashboard,
  },
  {
    path: "*",
    redirect: "/"
  }
];

const router = new VueRouter({
    mode: "history",
    routes
})


// 路由守卫
router.beforeEach((to, from, next) => {
    const isLoggedIn = !!localStorage.getItem("authToken")
    if (to.meta.requiresAuth && !isLoggedIn) {
        next('/login')
    } else {
        next()    }
})


export default router