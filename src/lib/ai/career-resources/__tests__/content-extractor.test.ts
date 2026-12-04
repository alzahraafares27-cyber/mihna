import { describe, expect, test } from "bun:test";

import { extractHtmlResourceContent } from "../content-extractor";

describe("extractHtmlResourceContent", () => {
  test("extracts page title and meta description", () => {
    const html = `
      <html>
        <head>
          <title>TypeScript Handbook</title>
          <meta name="description" content="Learn TypeScript step by step">
        </head>
        <body>
          <main><p>TypeScript documentation</p></main>
        </body>
      </html>
    `;

    const result = extractHtmlResourceContent(html);

    expect(result.title).toBe("TypeScript Handbook");
    expect(result.description).toBe("Learn TypeScript step by step");
  });

  test("extracts headings without duplicates", () => {
    const html = `
      <h1>Getting Started</h1>
      <h2>Installation</h2>
      <h2>Installation</h2>
      <h3>Configuration</h3>
    `;

    const result = extractHtmlResourceContent(html);

    expect(result.headings).toEqual([
      "Getting Started",
      "Installation",
      "Configuration",
    ]);
  });

  test("removes scripts, styles, navigation and footer content", () => {
    const html = `
      <nav>Navigation content</nav>
      <main>
        <h1>React Guide</h1>
        <p>Learn how React components work.</p>
        <script>secretScriptContent()</script>
        <style>.hidden { display: none }</style>
      </main>
      <footer>Footer content</footer>
    `;

    const result = extractHtmlResourceContent(html);

    expect(result.text).toContain("React Guide");
    expect(result.text).toContain("Learn how React components work.");
    expect(result.text).not.toContain("Navigation content");
    expect(result.text).not.toContain("Footer content");
    expect(result.text).not.toContain("secretScriptContent");
  });

  test("decodes common HTML entities", () => {
    const html = `
      <title>HTML &amp; CSS</title>
      <p>Learn &lt;div&gt; elements &nbsp; safely.</p>
    `;

    const result = extractHtmlResourceContent(html);

    expect(result.title).toBe("HTML & CSS");
    expect(result.text).toContain("Learn <div> elements safely.");
  });

  test("supports Arabic content", () => {
    const html = `
      <title>تعلم البرمجة</title>
      <meta name="description" content="دليل لتعلم تطوير الويب">
      <main>
        <h1>مقدمة في تطوير الويب</h1>
        <p>تعلم HTML و CSS و JavaScript.</p>
      </main>
    `;

    const result = extractHtmlResourceContent(html);

    expect(result.title).toBe("تعلم البرمجة");
    expect(result.description).toBe("دليل لتعلم تطوير الويب");
    expect(result.headings).toContain("مقدمة في تطوير الويب");
    expect(result.text).toContain("تعلم HTML و CSS و JavaScript.");
  });

  test("limits extracted text length", () => {
    const longContent = "A".repeat(120_000);
    const result = extractHtmlResourceContent(
      `<main><p>${longContent}</p></main>`
    );

    expect(result.text.length).toBe(100_000);
  });

  test("handles empty and malformed HTML safely", () => {
    const result = extractHtmlResourceContent(
      "<main><h1>Incomplete page"
    );

    expect(result.title).toBeNull();
    expect(result.description).toBeNull();
    expect(result.headings).toEqual([]);
    expect(typeof result.text).toBe("string");
  });
});