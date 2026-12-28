<template>
    <section aria-labelledby="tasks-title" :aria-busy="isLoading">
        <h1
            id="tasks-title"
            class="text-3xl font-bold tracking-tight sm:text-5xl"
        >
            Задачи
        </h1>

        <UCard v-if="!isLoading && !loadErrorText" class="mt-6">
            <form
                class="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
                @submit.prevent="createTask"
            >
                <UFormField
                    label="Новая задача"
                    name="title"
                    required
                    :error="createErrorText || undefined"
                >
                    <UInput
                        class="w-full"
                        v-model="newTaskTitle"
                        placeholder="Например, проверить ответ API"
                        @update:model-value="createErrorText = ''"
                    />
                </UFormField>

                <UButton
                    class="justify-center"
                    type="submit"
                    label="Добавить"
                    :disabled="isLoading"
                    :loading="isCreating"
                >
                    <template #leading>
                        <Plus :size="17" aria-hidden="true" />
                    </template>
                </UButton>
            </form>
        </UCard>

        <UAlert
            v-if="loadErrorText"
            class="mt-6"
            color="error"
            variant="soft"
            role="alert"
            :description="loadErrorText"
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
                class="grid gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4"
            >
                <div>
                    <UCheckbox
                        :model-value="task.done"
                        :label="task.title"
                        :ui="{ label: 'font-semibold wrap-anywhere' }"
                        :disabled="updatingStatusTaskIds.has(task.id)"
                        @update:model-value="toggleTaskStatus(task)"
                    />

                    <p
                        v-if="statusErrorByTaskId.has(task.id)"
                        class="mt-1 ml-6 text-sm text-error"
                        role="alert"
                    >
                        {{ statusErrorByTaskId.get(task.id) }}
                    </p>
                </div>

                <UBadge
                    :color="task.done ? 'success' : 'neutral'"
                    variant="soft"
                    class="ml-6 justify-self-start sm:ml-0"
                >
                    {{ task.done ? 'Выполнена' : 'К выполнению' }}
                </UBadge>
            </li>
        </ul>
    </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { ListTodo, Plus } from '@lucide/vue'

type Task = {
    id: number
    title: string
    done: boolean
}

const isLoading = ref(true)
const tasks = ref<Task[]>([])
const loadErrorText = ref('')

const isCreating = ref(false)
const newTaskTitle = ref('')
const createErrorText = ref('')

const updatingStatusTaskIds = ref(new Set<number>())
const statusErrorByTaskId = ref(new Map<number, string>())

async function readApiError(response: Response, fallbackMessage: string) {
    try {
        const parsedBody = (await response.json()) as { error?: unknown }

        if (typeof parsedBody?.error === 'string' && parsedBody.error.trim()) {
            return parsedBody.error
        }
    } catch {
        // Тело ответа не является JSON — вернём запасное сообщение
    }

    return fallbackMessage
}

async function createTask() {
    if (isCreating.value) {
        return
    }

    isCreating.value = true
    createErrorText.value = ''

    try {
        const response = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: newTaskTitle.value }),
        })

        if (response.status === 400) {
            createErrorText.value = await readApiError(
                response,
                'Проверь название задачи.',
            )

            return
        }

        if (response.status !== 201) {
            throw new Error(`HTTP ${response.status}`)
        }

        const createdTask: Task = await response.json()

        tasks.value.push(createdTask)
        newTaskTitle.value = ''
    } catch {
        createErrorText.value = 'Не удалось добавить задачу. Попробуй ещё раз.'
    } finally {
        isCreating.value = false
    }
}

async function toggleTaskStatus(task: Task) {
    if (updatingStatusTaskIds.value.has(task.id)) {
        return
    }

    updatingStatusTaskIds.value.add(task.id)
    statusErrorByTaskId.value.delete(task.id)

    try {
        const response = await fetch(`/api/tasks/${task.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ done: !task.done }),
        })

        if (response.status === 400 || response.status === 404) {
            const errorMessage = await readApiError(
                response,
                'Не удалось обновить статус задачи.',
            )
            statusErrorByTaskId.value.set(task.id, errorMessage)

            return
        }

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`)
        }

        const updatedTask: Task = await response.json()

        Object.assign(task, updatedTask)
    } catch {
        statusErrorByTaskId.value.set(
            task.id,
            'Не удалось обновить статус задачи. Попробуй ещё раз.',
        )
    } finally {
        updatingStatusTaskIds.value.delete(task.id)
    }
}

async function loadTasks() {
    isLoading.value = true
    loadErrorText.value = ''

    try {
        const response = await fetch('/api/tasks')

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`)
        }

        tasks.value = await response.json()
    } catch {
        loadErrorText.value = 'Не удалось загрузить задачи. Проверь, запущен ли сервер.'
    } finally {
        isLoading.value = false
    }
}

onMounted(loadTasks)
</script>
