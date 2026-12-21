# 3. Framework Migrations

_Reference example for the `01-3-framework-migrations` section. Loaded on demand from the main file._

```javascript
class ReactToVueMigrator {
    migrateComponent(reactComponent) {
        // Parse React component
        const ast = parseReactComponent(reactComponent);
        
        // Extract component structure
        const componentInfo = {
            name: this.extractComponentName(ast),
            props: this.extractProps(ast),
            state: this.extractState(ast),
            methods: this.extractMethods(ast),
            lifecycle: this.extractLifecycle(ast),
            render: this.extractRender(ast)
        };
        
        // Generate Vue component
        return this.generateVueComponent(componentInfo);
    }
    
    generateVueComponent(info) {
        return `
<template>
${this.convertJSXToTemplate(info.render)}
</template>

<script>
export default {
    name: '${info.name}',
    props: ${this.convertProps(info.props)},
    data() {
        return ${this.convertState(info.state)}
    },
    methods: ${this.convertMethods(info.methods)},
    ${this.convertLifecycle(info.lifecycle)}
}
</script>

<style scoped>
/* Component styles */
</style>
`;
    }
    
    convertJSXToTemplate(jsx) {
        // Convert JSX to Vue template syntax
        let template = jsx;
        
        // Convert className to class
        template = template.replace(/className=/g, 'class=');
        
        // Convert onClick to @click
        template = template.replace(/onClick={/g, '@click="');
        template = template.replace(/on(\w+)={this\.(\w+)}/g, '@$1="$2"');
        
        // Convert conditional rendering
        template = template.replace(/{(\w+) && (.+?)}/g, '<template v-if="$1">$2</template>');
        template = template.replace(/{(\w+) \? (.+?) : (.+?)}/g, 
            '<template v-if="$1">$2</template><template v-else>$3</template>');
        
        // Convert map iterations
        template = template.replace(
            /{(\w+)\.map\(\((\w+), (\w+)\) => (.+?)\)}/g,
            '<template v-for="($2, $3) in $1" :key="$3">$4</template>'
        );
        
        return template;
    }
    
    convertLifecycle(lifecycle) {
        const vueLifecycle = {
            'componentDidMount': 'mounted',
            'componentDidUpdate': 'updated',
            'componentWillUnmount': 'beforeDestroy',
            'getDerivedStateFromProps': 'computed'
        };
        
        let result = '';
        for (const [reactHook, vueHook] of Object.entries(vueLifecycle)) {
            if (lifecycle[reactHook]) {
                result += `${vueHook}() ${lifecycle[reactHook].body},\n`;
            }
        }
        
        return result;
    }
}
```
