/**
 * Which of `names` belong to two or more separate parts of a glTF node list. A group and a node
 * inside it may share a name (a kit names its merged mesh after its group): moving the group moves
 * both.
 */
export function sharedPartNames(nodes, names) {
  const parents = new Map();
  nodes.forEach((node, i) => {
    for (const child of node.children ?? []) parents.set(child, i);
  });
  const within = (i, top) => {
    for (let at = i; at !== undefined; at = parents.get(at)) if (at === top) return true;
    return false;
  };
  return [...new Set(names)].filter((name) => {
    const all = nodes.flatMap((node, i) => (node.name === name ? [i] : []));
    return all.length > 1 && !all.some((top) => all.every((i) => within(i, top)));
  });
}
