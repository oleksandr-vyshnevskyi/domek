import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { SortSelect } from "@/features/search/sort-select";
import { parseSearchParams } from "@/features/search/search-params";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

beforeEach(() => {
  push.mockClear();
});

describe("SortSelect", () => {
  test("zmiana sortowania → przejście na nowy URL", async () => {
    const user = userEvent.setup();
    render(<SortSelect filters={parseSearchParams({})} />);

    await user.selectOptions(screen.getByRole("combobox", { name: "Sortuj" }), "price_asc");

    expect(push).toHaveBeenCalledWith("/search?sort=price_asc");
  });
});
