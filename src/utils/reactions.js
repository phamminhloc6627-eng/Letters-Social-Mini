export const REACTIONS = [
  { key: "like", emoji: "👍", label: "Thích", tone: "reaction-like" },
  { key: "love", emoji: "❤️", label: "Yêu thích", tone: "reaction-love" },
  { key: "haha", emoji: "😂", label: "Haha", tone: "reaction-haha" },
  { key: "wow", emoji: "😮", label: "Wow", tone: "reaction-wow" },
  { key: "sad", emoji: "😢", label: "Buồn", tone: "reaction-sad" },
  { key: "angry", emoji: "😡", label: "Phẫn nộ", tone: "reaction-angry" },
];

export const REACTION_MAP = Object.fromEntries(
  REACTIONS.map((item) => [item.key, item])
);

export function getTopReactions(reactionsObj, maxCount = 3) {
  if (!reactionsObj || typeof reactionsObj !== "object") return [];
  return REACTIONS.filter((r) => (reactionsObj[r.key] || 0) > 0)
    .sort((a, b) => (reactionsObj[b.key] || 0) - (reactionsObj[a.key] || 0))
    .slice(0, maxCount);
}
