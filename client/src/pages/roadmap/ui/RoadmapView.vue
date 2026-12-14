<template>
    <section class="roadmap-intro" aria-labelledby="roadmap-title">
        <div>
            <h1 id="roadmap-title">Маршрут обучения</h1>
            <p>
                От первого HTTP-сервера на Node.js до API на Go. Практикуемся на
                одном проекте — трекере учебных задач.
            </p>
        </div>
        <RouterLink class="button button--light" to="/tasks">
            К задачам
            <ArrowRight :size="17" aria-hidden="true" />
        </RouterLink>
    </section>

    <section class="chapter-section" aria-labelledby="chapter-title">
        <h2 id="chapter-title">Главы</h2>

        <ol class="chapter-list" role="list">
            <li
                v-for="(chapter, index) in chapters"
                :key="chapter.title"
                class="chapter"
                :class="{ 'chapter--current': index === 0 }"
                :aria-current="index === 0 ? 'step' : undefined"
            >
                <span class="chapter__number">{{ index + 1 }}</span>
                <component
                    :is="chapter.icon"
                    class="chapter__icon"
                    :size="22"
                    aria-hidden="true"
                />
                <div class="chapter__text">
                    <h3>{{ chapter.title }}</h3>
                    <p>{{ chapter.description }}</p>
                </div>
                <span v-if="index === 0" class="chapter__status">В работе</span>
            </li>
        </ol>
    </section>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'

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

<style scoped>
.roadmap-intro {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    padding: clamp(24px, 4vw, 42px) clamp(24px, 5vw, 52px);
    border-radius: 20px;
    background: #1d3875;
    color: #fff;
}

.roadmap-intro p {
    max-width: 49ch;
    margin-top: 14px;
    color: #e2ebff;
}

.chapter-section {
    margin-top: 32px;
}

.chapter-list {
    display: grid;
    gap: 8px;
    padding: 0;
    list-style: none;
}

.chapter {
    display: grid;
    grid-template-columns: 28px 28px minmax(0, 1fr) auto;
    align-items: center;
    gap: 14px;
    padding: 13px 16px;
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--surface);
}

.chapter--current {
    border-color: #b6cdfa;
    background: #eaf1ff;
}

.chapter__number {
    color: var(--muted);
    font-variant-numeric: tabular-nums;
}

.chapter__icon,
.chapter__status {
    color: var(--accent);
}

.chapter__text p {
    margin-top: 3px;
    color: var(--muted);
    font-size: 0.925rem;
}

.chapter__status {
    padding: 3px 10px;
    border-radius: 20px;
    background: #fff;
    font-size: 0.8rem;
    font-weight: 650;
    white-space: nowrap;
}

@media (max-width: 560px) {
    .roadmap-intro {
        flex-direction: column;
        align-items: flex-start;
    }

    .chapter {
        grid-template-columns: 18px 22px minmax(0, 1fr);
        gap: 8px 10px;
    }

    .chapter__status {
        grid-column: 3;
        justify-self: start;
    }
}
</style>
