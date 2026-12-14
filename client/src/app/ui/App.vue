<template>
    <header class="site-header">
        <div class="site-header__inner">
            <RouterLink class="brand" to="/">
                <span class="brand__mark"
                    ><BookOpen :size="19" aria-hidden="true"
                /></span>
                <span>Learning Tracker</span>
            </RouterLink>

            <nav class="site-nav" aria-label="Основная навигация">
                <RouterLink to="/">
                    <Route :size="17" aria-hidden="true" />
                    Маршрут
                </RouterLink>
                <RouterLink to="/tasks">
                    <ListTodo :size="17" aria-hidden="true" />
                    Задачи
                </RouterLink>
            </nav>
        </div>
    </header>

    <main class="page">
        <RouterView />
    </main>
</template>

<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'

import { BookOpen, ListTodo, Route } from '@lucide/vue'
</script>
