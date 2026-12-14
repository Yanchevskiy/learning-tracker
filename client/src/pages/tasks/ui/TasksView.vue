<template>
    <section class="tasks" aria-labelledby="tasks-title" :aria-busy="isLoading">
        <h1 id="tasks-title">Задачи</h1>

        <p v-if="isLoading" class="task-state" role="status">
            Загружаем задачи…
        </p>

        <div v-else-if="loadError" class="task-state">
            <p role="alert">{{ loadError }}</p>
            <button class="button" type="button" @click="loadTasks">
                Повторить
            </button>
        </div>

        <div v-else-if="tasks.length === 0" class="task-state" role="status">
            <ListTodo :size="27" aria-hidden="true" />
            <p>Задач пока нет</p>
        </div>

        <ul v-else class="task-list" role="list">
            <li v-for="task in tasks" :key="task.id" class="task">
                <CircleCheck
                    v-if="task.done"
                    class="task__done-icon"
                    :size="21"
                    aria-hidden="true"
                />
                <Circle v-else :size="21" aria-hidden="true" />
                <span class="task__title">{{ task.title }}</span>
                <span class="task__status">{{
                    task.done ? 'Выполнена' : 'К выполнению'
                }}</span>
            </li>
        </ul>
    </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { Circle, CircleCheck, ListTodo } from '@lucide/vue'

type Task = {
    id: number
    title: string
    done: boolean
}

const tasks = ref<Task[]>([])
const isLoading = ref(true)
const loadError = ref('')

async function loadTasks() {
    isLoading.value = true
    loadError.value = ''

    try {
        const response = await fetch('/api/tasks')

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`)
        }

        tasks.value = await response.json()
    } catch {
        loadError.value =
            'Не удалось загрузить задачи. Проверь, запущен ли сервер.'
    } finally {
        isLoading.value = false
    }
}

onMounted(loadTasks)
</script>

<style scoped>
.task-state,
.task-list {
    margin-top: 24px;
    border: 1px solid var(--border);
    border-radius: 14px;
    background: var(--surface);
}

.task-state {
    display: flex;
    min-height: 148px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 22px;
    text-align: center;
}

.task-state > svg {
    color: var(--accent);
}

.task-list {
    padding: 0;
    list-style: none;
}

.task {
    display: grid;
    grid-template-columns: 21px minmax(0, 1fr) auto;
    align-items: center;
    gap: 12px;
    padding: 16px 18px;
    color: var(--muted);
}

.task + .task {
    border-top: 1px solid var(--border);
}

.task__title {
    color: var(--text);
    font-weight: 600;
    overflow-wrap: anywhere;
}

.task__status {
    font-size: 0.875rem;
}

.task__done-icon {
    color: #167256;
}

@media (max-width: 460px) {
    .task {
        grid-template-columns: 21px minmax(0, 1fr);
        row-gap: 4px;
    }

    .task__status {
        grid-column: 2;
    }
}
</style>
