<template>
    <section
        class="flex flex-col items-start justify-between gap-6 rounded-2xl bg-blue-950 p-6 text-white sm:flex-row sm:items-end sm:p-10"
        aria-labelledby="roadmap-title"
    >
        <div>
            <h1
                id="roadmap-title"
                class="text-3xl font-bold tracking-tight sm:text-5xl"
            >
                Маршрут обучения
            </h1>

            <p class="mt-3 max-w-lg text-blue-100">
                От первого HTTP-сервера на Node.js до API на Go. Практикуемся на
                одном проекте — трекере учебных задач.
            </p>
        </div>

        <UButton
            to="/tasks"
            color="neutral"
            variant="solid"
            class="shrink-0 bg-white text-blue-950 hover:bg-blue-100"
        >
            К задачам
            <ArrowRight :size="17" aria-hidden="true" />
        </UButton>
    </section>

    <section class="mt-8" aria-labelledby="chapter-title">
        <h2 id="chapter-title" class="mb-3 text-xl font-semibold">Главы</h2>

        <ol class="grid gap-2" role="list">
            <li
                v-for="(chapter, index) in chapters"
                :key="chapter.title"
                class="grid grid-cols-[1.25rem_1.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-xl border px-4 py-3 sm:grid-cols-[1.5rem_1.75rem_minmax(0,1fr)_auto]"
                :class="
                    index === 0
                        ? 'border-blue-200 bg-blue-50'
                        : 'border-slate-200 bg-white'
                "
                :aria-current="index === 0 ? 'step' : undefined"
            >
                <span class="text-sm text-slate-600 tabular-nums">
                    {{ index + 1 }}
                </span>

                <component
                    :is="chapter.icon"
                    class="text-primary"
                    :size="22"
                    aria-hidden="true"
                />

                <div>
                    <h3 class="font-semibold">
                        {{ chapter.title }}
                    </h3>

                    <p class="mt-0.5 text-sm text-slate-600">
                        {{ chapter.description }}
                    </p>
                </div>

                <UBadge
                    v-if="index === 0"
                    variant="soft"
                    class="col-start-3 justify-self-start sm:col-start-4"
                >
                    В работе
                </UBadge>
            </li>
        </ol>
    </section>
</template>

<script setup lang="ts">
import {
    ArrowRight,
    Database,
    Gauge,
    Globe,
    Network,
    Rocket,
    Terminal,
} from '@lucide/vue'

const chapters = [
    {
        title: 'HTTP и Node.js',
        description: 'Пишем HTTP API на node:http и подключаем Vue.',
        icon: Globe,
    },
    {
        title: 'Fastify',
        description: 'Переносим API на Fastify и проверяем данные по схемам.',
        icon: Gauge,
    },
    {
        title: 'SQL и PostgreSQL',
        description: 'Сохраняем задачи, добавляем направления и фильтры.',
        icon: Database,
    },
    {
        title: 'NestJS',
        description:
            'Организуем сервер по модулям и добавляем вход и права доступа.',
        icon: Network,
    },
    {
        title: 'Тесты и деплой',
        description:
            'Проверяем сценарии, настраиваем Docker и CI, разворачиваем приложение.',
        icon: Rocket,
    },
    {
        title: 'Go',
        description: 'Реализуем знакомое API на Go для того же Vue-клиента.',
        icon: Terminal,
    },
]
</script>
