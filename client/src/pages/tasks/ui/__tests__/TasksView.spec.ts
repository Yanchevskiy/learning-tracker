import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'

import TasksView from '../TasksView.vue'

afterEach(() => {
    vi.unstubAllGlobals()
})

describe('TasksView', () => {
    it('loads and displays the tasks from the API', async () => {
        const fetchTasks = vi
            .fn()
            .mockResolvedValue(
                Response.json([{ id: 1, title: 'Изучить HTTP', done: true }]),
            )
        vi.stubGlobal('fetch', fetchTasks)

        const wrapper = mount(TasksView)
        await flushPromises()

        expect(fetchTasks).toHaveBeenCalledWith('/api/tasks')
        expect(wrapper.get('li').text()).toContain('Изучить HTTP')
        expect(wrapper.get('li').text()).toContain('Выполнена')
    })

    it('shows the empty list and lets the user retry after an error', async () => {
        const fetchTasks = vi
            .fn()
            .mockResolvedValueOnce(new Response(null, { status: 503 }))
            .mockResolvedValueOnce(Response.json([]))
        vi.stubGlobal('fetch', fetchTasks)

        const wrapper = mount(TasksView)
        await flushPromises()
        expect(wrapper.get('[role="alert"]').text()).toContain(
            'Не удалось загрузить задачи',
        )

        await wrapper.get('button').trigger('click')
        await flushPromises()

        expect(wrapper.get('[role="status"]').text()).toContain(
            'Задач пока нет',
        )
    })
})
