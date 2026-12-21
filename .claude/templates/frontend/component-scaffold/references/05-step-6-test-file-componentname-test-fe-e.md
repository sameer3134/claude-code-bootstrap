# Step 6: Test File — <ComponentName>.test.{{FE_EXT}}x

_Reference example for the `05-step-6-test-file-componentname-test-fe-e` section. Loaded on demand from the main file._

```{{FE_LANGUAGE}}x
// {{FE_TEST_FRAMEWORK}} tests for <ComponentName>
import { render, screen, within } from '{{FE_TEST_FRAMEWORK}}/utils';
import userEvent from '{{FE_TEST_FRAMEWORK}}/user-event';
import { axe, toHaveNoViolations } from '{{FE_A11Y_TOOL}}';
import { <ComponentName> } from './<ComponentName>';

// Extend expect with accessibility matchers
expect.extend(toHaveNoViolations);

// --- Factory for default props ---
function createProps(overrides: Partial<<ComponentName>Props> = {}): <ComponentName>Props {
  return {
    id: 'test-component',
    label: 'Test Label',
    testId: 'test-component',
    ...overrides,
  };
}

describe('<ComponentName>', () => {
  // ============================================================
  // Rendering
  // ============================================================
  describe('rendering', () => {
    it('renders without crashing with required props', () => {
      render(<<ComponentName> {...createProps()} />);
      expect(screen.getByTestId('test-component')).toBeInTheDocument();
    });

    it('applies custom className when provided', () => {
      render(<<ComponentName> {...createProps({ className: 'custom' })} />);
      expect(screen.getByTestId('test-component')).toHaveClass('custom');
    });

    it('renders correct content based on props', () => {
      // Test that domain-specific props produce the expected DOM
    });
  });

  // ============================================================
  // Interaction
  // ============================================================
  describe('interaction', () => {
    it('calls onChange when the user interacts with the component', async () => {
      const onChange = vi.fn(); // or jest.fn() depending on {{FE_TEST_FRAMEWORK}}
      render(<<ComponentName> {...createProps({ onChange })} />);

      // Simulate user interaction
      // await userEvent.click(screen.getByRole('button'));
      // expect(onChange).toHaveBeenCalledWith(expectedValue);
    });

    it('handles keyboard navigation correctly', async () => {
      render(<<ComponentName> {...createProps()} />);
      const element = screen.getByTestId('test-component');

      await userEvent.tab();
      expect(element).toHaveFocus();

      // Test arrow keys, Enter, Escape as relevant
    });
  });

  // ============================================================
  // Accessibility
  // ============================================================
  describe('accessibility', () => {
    it('has no axe violations', async () => {
      const { container } = render(<<ComponentName> {...createProps()} />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('has correct ARIA attributes', () => {
      render(<<ComponentName> {...createProps()} />);
      const element = screen.getByTestId('test-component');

      expect(element).toHaveAttribute('role', 'region');
      expect(element).toHaveAttribute('aria-label', 'Test Label');
    });

    it('manages focus correctly on mount and unmount', () => {
      // Test that focus is placed and restored appropriately
      // Especially critical for modal and form types
    });
  });

  // ============================================================
  // Edge Cases
  // ============================================================
  describe('edge cases', () => {
    it('handles empty or missing optional props gracefully', () => {
      render(<<ComponentName> {...createProps({ className: undefined })} />);
      expect(screen.getByTestId('test-component')).toBeInTheDocument();
    });

    it('handles rapid re-renders without errors', () => {
      const { rerender } = render(<<ComponentName> {...createProps()} />);
      for (let i = 0; i < 10; i++) {
        rerender(<<ComponentName> {...createProps({ label: `Label ${i}` })} />);
      }
      expect(screen.getByTestId('test-component')).toBeInTheDocument();
    });
  });
});
```
