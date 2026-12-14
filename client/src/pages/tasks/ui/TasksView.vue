<template>
    <section aria-labelledby="tasks-title" :aria-busy="isLoading">
        <h1
            id="tasks-title"
            class="text-3xl font-bold tracking-tight sm:text-5xl"
        >
            Задачи
        </h1>

        <UAlert
            v-if="loadError"
            class="mt-6"
            color="error"
            variant="soft"
            role="alert"
            :description="loadError"
        >
            <template #actions>
                <UButton type="button" @click="loadTasks">Повторить</UButton>
            </template>
        </UAlert>

        <UCard v-else-if="isLoading || tasks.length === 0" class="mt-6">
            <div
                class="grid min-h-24 place-content-center justify-items-center gap-3 text-center"
                role="status"
            >
                <template v-if="isLoading">Загружаем задачи…</template>
                <template v-else>
                    <ListTodo
                        class="text-primary"
                        :size="27"
                        aria-hidden="true"
                    />
                    <p>Задач пока нет</p>
                </template>
            </div>
        </UCard>

        <ul
            v-else
            class="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white"
            role="list"
        >
            <li
                v-for="task in tasks"
                :key="task.id"
                class="grid grid-cols-[1.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 px-4 py-3 sm:grid-cols-[1.5rem_minmax(0,1fr)_auto]"
            >
                <CircleCheck
                    v-if="task.done"
                    class="text-success"
                    :size="21"
                    aria-hidden="true"
                />
                <Circle
                    v-else
                    class="text-slate-500"
                    :size="21"
                    aria-hidden="true"
                />

                <span class="font-semibold wrap-anywhere">{{
                    task.title
                }}</span>

                <UBadge
                    :color="task.done ? 'success' : 'neutral'"
                    variant="soft"
                    class="col-start-2 justify-self-start sm:col-start-3"
                >
                    {{ task.done ? 'Выполнена' : 'К выполнению' }}
                </UBadge>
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
