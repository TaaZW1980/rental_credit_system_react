import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders marketing home for guests", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: /rental credit tracking/i })).toBeInTheDocument();
  expect(screen.getAllByRole("link", { name: /log in/i }).length).toBeGreaterThanOrEqual(1);
});
