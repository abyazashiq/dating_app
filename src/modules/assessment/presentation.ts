/** Presentation-only copy: published question definitions stay immutable. */
export function questionSupportingCopy(context: string) {
  return context
    .replace("Your stated answer is private. It is not a personality label. You can change it later.", "")
    .replace("State only what you know. Leaving this unanswered means unknown, not unlimited or a midpoint. Your answer does not imply partner acceptance or willingness to change.", "")
    .replace("A hypothetical moment, not a label. ", "")
    .replace(" This is conversation context, not a partner requirement or an importance score.", "")
    .trim();
}
