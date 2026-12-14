<template>
    <UApp>
        <div class="min-h-screen bg-slate-50 text-slate-900">
            <header class="border-b border-slate-200 bg-white">
                <div
                    class="mx-auto flex min-h-16 max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6"
                >
                    <RouterLink
                        class="inline-flex items-center gap-2 rounded-md font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        to="/"
                    >
                        <span
                            class="grid size-9 place-items-center rounded-lg bg-blue-700 text-white"
                        >
                            <BookOpen :size="19" aria-hidden="true" />
                        </span>
                        <span>Learning Tracker</span>
                    </RouterLink>

                    <nav
                        class="flex items-center gap-1"
                        aria-label="Основная навигация"
                    >
                        <UButton
                            to="/"
                            exact
                            color="neutral"
                            variant="ghost"
                            active-color="primary"
                            active-variant="soft"
                        >
                            <Route :size="17" aria-hidden="true" />
                            Маршрут
                        </UButton>

                        <UButton
                            to="/tasks"
                            exact
                            color="neutral"
                            variant="ghost"
                            active-color="primary"
                            active-variant="soft"
                        >
                            <ListTodo :size="17" aria-hidden="true" />
                            Задачи
                        </UButton>
                    </nav>
                </div>
            </header>

            <main class="mx-auto max-w-5xl px-4 pt-6 pb-12 sm:px-6 sm:pt-10">
                <RouterView />
            </main>
        </div>
    </UApp>
</template>

<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'

import { BookOpen, ListTodo, Route } from '@lucide/vue'
</script>
