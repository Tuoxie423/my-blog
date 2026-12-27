import {defineStore} from 'pinia';
import {ref, watch} from 'vue';

export interface Tag {
    title: string;
    name: string;
}

const defaultTags = (): Tag[] => [{title: "主页", name: "home"}]

function initState() {
    const savedTags = localStorage.getItem('tags');
    const initialTags = savedTags ? JSON.parse(savedTags) : defaultTags()

    return {
        tags: initialTags as Tag[]
    }
}

export const useTagStore = defineStore('tag', () => {
    const state = ref(initState());

    // 监视 tags 的变化并更新 localStorage
    watch(() => state.value.tags, (newTags) => {
        localStorage.setItem('tags', JSON.stringify(newTags));
    }, {deep: true});

    function add({name, title}: Tag) {
        const tags = state.value.tags
        if (!tags.some(tag => tag.name === name)) tags.push({name, title})
    }

    const reset = () => {
        state.value.tags = defaultTags()
    }

    return {state, add, reset};
});
