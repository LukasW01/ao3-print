/**
 * @jest-environment jsdom
 */
import { toPrintable } from "@/print/printable";

const doc = (head: string, body: string) =>
  `<!DOCTYPE html><html><head>${head}</head><body>${body}</body></html>`;

describe("toPrintable", () => {
  it("should return the title and body", () => {
    const result = toPrintable(doc("<title>My Work</title>", "<p>Text</p>"));
    expect(result).toEqual({ title: "My Work", html: "<p>Text</p>" });
  });

  it("should escape the title", () => {
    const result = toPrintable(
      doc(`<title>A &amp; "B" &lt;C&gt; 'D'</title>`, ""),
    );
    expect(result.title).toBe("A &#38; &#34;B&#34; &#60;C&#62; &#39;D&#39;");
  });

  it("should keep head styles before the body", () => {
    const result = toPrintable(
      doc("<style>p{color:red}</style><title>T</title>", "<p>x</p>"),
    );
    expect(result.html).toBe("<style>p{color:red}</style><p>x</p>");
  });

  it.each(["script", "noscript", "iframe", "object", "embed"])(
    "should remove <%s> elements",
    (tag) => {
      const result = toPrintable(doc("", `<p>a</p><${tag}></${tag}><p>b</p>`));
      expect(result.html).toBe("<p>a</p><p>b</p>");
    },
  );

  it("should drop links, meta and base from the head", () => {
    const result = toPrintable(
      doc(
        '<link rel="stylesheet" href="x.css"><meta charset="utf-8"><base href="/">',
        "",
      ),
    );
    expect(result.html).toBe("");
  });

  it("should strip event handler attributes", () => {
    const result = toPrintable(
      doc(
        "",
        '<img src="a.png" onerror="alert(1)" ONLOAD="x()"><p onclick="y()">t</p>',
      ),
    );
    expect(result.html).toBe('<img src="a.png"><p>t</p>');
  });

  it("should strip javascript: and vbscript: URLs", () => {
    const result = toPrintable(
      doc(
        "",
        '<a href=" JavaScript:alert(1)">a</a><a href="vbscript:x">b</a><a href="https://ok">c</a>',
      ),
    );
    expect(result.html).toBe('<a>a</a><a>b</a><a href="https://ok">c</a>');
  });
});
