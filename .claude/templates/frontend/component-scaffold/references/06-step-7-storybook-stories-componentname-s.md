# Step 7: Storybook Stories — <ComponentName>.stories.{{FE_EXT}}x

_Reference example for the `06-step-7-storybook-stories-componentname-s` section. Loaded on demand from the main file._

```{{FE_LANGUAGE}}x
// Storybook stories for <ComponentName>
import type { Meta, StoryObj } from '@storybook/{{FE_FRAMEWORK}}';
import { <ComponentName> } from './<ComponentName>';

const meta: Meta<typeof <ComponentName>> = {
  title: 'Components/<ComponentType>/<ComponentName>',
  component: <ComponentName>,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: '<Description from Step 1>',
      },
    },
  },
  argTypes: {
    id: { control: 'text', description: 'Unique DOM id' },
    label: { control: 'text', description: 'Accessible label' },
    className: { control: 'text', description: 'CSS override class' },
    // Add domain-specific argTypes with appropriate controls
  },
};

export default meta;
type Story = StoryObj<typeof <ComponentName>>;

/** Default state with all required props */
export const Default: Story = {
  args: {
    id: 'demo',
    label: '<ComponentName> Demo',
  },
};

/** Demonstrates responsive behavior at small viewport */
export const Mobile: Story = {
  args: { ...Default.args },
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
};

/** Demonstrates loading / skeleton state */
export const Loading: Story = {
  args: {
    ...Default.args,
    // loading: true,
  },
};

/** Demonstrates error state */
export const Error: Story = {
  args: {
    ...Default.args,
    // error: new Error('Something went wrong'),
  },
};

/** Demonstrates empty data state */
export const Empty: Story = {
  args: {
    ...Default.args,
    // data: [],
  },
};

/** Interactive playground — all controls enabled */
export const Playground: Story = {
  args: { ...Default.args },
};
```
