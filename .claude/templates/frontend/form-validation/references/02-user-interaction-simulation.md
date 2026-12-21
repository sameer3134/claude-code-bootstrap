# User Interaction Simulation

_Reference example for the `02-user-interaction-simulation` section. Loaded on demand from the main file._

```{{FE_LANGUAGE}}
// {{FE_PATH_TESTS}}/forms/UserProfileForm.test.{{FE_EXT}}
describe("UserProfileForm", () => {
  it("shows validation error when email is invalid", async () => {
    render(<UserProfileForm />);
    const emailInput = screen.getByLabelText(/email/i);
    await userEvent.type(emailInput, "not-an-email");
    await userEvent.tab(); // trigger blur validation
    expect(screen.getByRole("alert")).toHaveTextContent(/valid email/i);
  });

  it("submits successfully with valid data", async () => {
    const onSubmit = vi.fn();
    render(<UserProfileForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText(/name/i), "Jane Doe");
    await userEvent.type(screen.getByLabelText(/email/i), "jane@example.com");
    await userEvent.click(screen.getByRole("button", { name: /submit/i }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ displayName: "Jane Doe", email: "jane@example.com" })
    );
  });

  it("prevents double submission", async () => {
    const onSubmit = vi.fn(() => new Promise((r) => setTimeout(r, 1000)));
    render(<UserProfileForm onSubmit={onSubmit} />);
    // Fill required fields...
    const submitBtn = screen.getByRole("button", { name: /submit/i });
    await userEvent.click(submitBtn);
    await userEvent.click(submitBtn);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
```
