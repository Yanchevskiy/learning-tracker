import { withVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import vue from 'eslint-plugin-vue'

export default withVueTs(
    { rootDir: import.meta.dirname },
    { ignores: ['dist/**', 'dist-ssr/**', 'coverage/**'] },
    vue.configs['flat/essential'],
    vueTsConfigs.recommended,
    eslintConfigPrettier,
    {
        files: ['**/*.vue'],
        rules: {
            'vue/block-order': [
                'error',
                { order: ['template', 'script', 'style'] },
            ],
        },
    },
)
