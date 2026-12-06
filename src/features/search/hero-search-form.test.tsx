import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { HeroSearchForm } from "@/features/search/hero-search-form";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

beforeEach(() => {
  push.mockClear();
});

describe("HeroSearchForm", () => {
  test("miasto → URL z city", async () => {
    const user = userEvent.setup();
    render(<HeroSearchForm />);

    await user.type(screen.getByRole("textbox", { name: "Dokąd jedziesz?" }), "Rzeszów");
    await user.click(screen.getByRole("button", { name: "Szukaj" }));

    expect(push).toHaveBeenCalledWith("/search?city=Rzesz%C3%B3w");
  });
  test("pusty formularz → /search", async () => {
    const user = userEvent.setup();
    render(<HeroSearchForm />);

    await user.click(screen.getByRole("button", { name: "Szukaj" }));

    expect(push).toHaveBeenCalledWith("/search");
  });
});
