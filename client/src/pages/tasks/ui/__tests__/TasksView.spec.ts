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

    it('updates task status via PATCH and uses the task from server response', async () => {
        const fetchTasks = vi
            .fn()
            .mockResolvedValueOnce(
                Response.json([
                    { id: 1, title: 'Поднять сервер', done: false },
                ]),
            )
            .mockResolvedValueOnce(
                Response.json({ id: 1, title: 'Поднять сервер', done: true }),
            )
        vi.stubGlobal('fetch', fetchTasks)

        const wrapper = mount(TasksView)
        await flushPromises()

        await wrapper.get('li [role="checkbox"]').trigger('click')
        await flushPromises()

        expect(fetchTasks).toHaveBeenLastCalledWith('/api/tasks/1', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ done: true }),
        })
        expect(wrapper.get('li').text()).toContain('Выполнена')
    })

    it('displays API error next to the task when PATCH fails with 404', async () => {
        const fetchTasks = vi
            .fn()
            .mockResolvedValueOnce(
                Response.json([
                    { id: 7, title: 'Проверить статус', done: false },
                ]),
            )
            .mockResolvedValueOnce(
                Response.json({ error: 'Задача не найдена' }, { status: 404 }),
            )
        vi.stubGlobal('fetch', fetchTasks)

        const wrapper = mount(TasksView)
        await flushPromises()

        await wrapper.get('li [role="checkbox"]').trigger('click')
        await flushPromises()

        expect(wrapper.get('li [role="alert"]').text()).toContain(
            'Задача не найдена',
        )
        expect(wrapper.get('li').text()).toContain('К выполнению')
    })
})
