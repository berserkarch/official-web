/**
 * Turns `:::note`, `:::tip`, `:::caution` and `:::danger` blocks into callouts,
 * with the same markup as <Aside> in MDX (styled by .aside in global.css).
 *
 *   :::tip[Optional title]
 *   Body text.
 *   :::
 *
 * remark-directive also parses `:name` / `::name` anywhere in text, so any
 * directive this plugin doesn't handle is turned back into the text it came from
 * (otherwise prose like "Time:now" would lose words).
 */
const TYPES = { note: "Note", tip: "Tip", caution: "Caution", danger: "Danger" };

const textOf = (node) =>
  node.type === "text" || node.type === "inlineCode"
    ? node.value
    : (node.children || []).map(textOf).join("");

function restore(node) {
  const marker = node.type === "textDirective" ? ":" : node.type === "leafDirective" ? "::" : ":::";
  const label = node.children?.length ? `[${textOf(node)}]` : "";
  return { type: "text", value: `${marker}${node.name}${label}` };
}

function walk(node) {
  if (!node.children) return;
  node.children = node.children.map((child) => {
    if (child.type === "containerDirective" && TYPES[child.name]) {
      let title = TYPES[child.name];
      const first = child.children[0];
      if (first?.data?.directiveLabel) {
        title = textOf(first);
        child.children.shift();
      }
      child.data = {
        hName: "aside",
        hProperties: { className: ["aside", `aside-${child.name}`], "aria-label": title },
      };
      child.children.unshift({
        type: "paragraph",
        data: { hName: "p", hProperties: { className: ["aside-title"] } },
        children: [{ type: "text", value: title }],
      });
      child.children.forEach(walk);
      return child;
    }
    if (child.type === "textDirective" || child.type === "leafDirective") {
      return child.type === "leafDirective"
        ? { type: "paragraph", children: [restore(child)] }
        : restore(child);
    }
    if (child.type === "containerDirective") {
      // Unknown container: keep its content, drop the fence
      walk(child);
      return { type: "blockquote", children: child.children };
    }
    walk(child);
    return child;
  });
}

export default function remarkAsides() {
  return (tree) => walk(tree);
}
