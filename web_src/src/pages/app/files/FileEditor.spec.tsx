import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FileEditor } from "./FileEditor";

vi.mock("mermaid", () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn(async () => ({ svg: "<svg></svg>" })),
  },
}));

vi.mock("./FileMonacoEditor", () => ({
  FileMonacoEditor: ({ content, readOnly }: { content: string; readOnly: boolean }) => (
    <textarea data-testid="file-monaco-editor" readOnly={readOnly} value={content} />
  ),
}));

const baseProps = {
  path: "README.md",
  content: "# Title\n\n| A | B |\n| --- | --- |\n| 1 | 2 |",
  deleted: false,
  language: "markdown",
  loading: false,
  disabled: false,
  onChange: vi.fn(),
};

describe("FileEditor markdown modes", () => {
  it("renders markdown files as a preview in read-only view mode", () => {
    render(<FileEditor {...baseProps} disabled />);

    const preview = screen.getByTestId("file-markdown-preview");
    expect(preview.querySelector("h1")?.textContent).toBe("Title");
    expect(preview.querySelector("table")).not.toBeNull();
    expect(screen.queryByTestId("file-monaco-editor")).toBeNull();
  });

  it("keeps markdown files raw in edit mode", async () => {
    render(<FileEditor {...baseProps} />);

    expect(await screen.findByTestId("file-monaco-editor")).toBeTruthy();
    expect(screen.queryByTestId("file-markdown-preview")).toBeNull();
  });
});
