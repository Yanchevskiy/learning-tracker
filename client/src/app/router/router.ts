import { createRouter, createWebHistory } from 'vue-router'

import { RoadmapView } from '@/pages/roadmap'
import { TasksView } from '@/pages/tasks'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'roadmap',
            component: RoadmapView,
        },
        {
            path: '/tasks',
            name: 'tasks',
            component: TasksView,
        },
        {
            path: '/about',
            redirect: { name: 'tasks' },
        },
    ],
})

export default router
