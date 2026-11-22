// Error messages from JSON.parse quote the input; keep them on one line and
// make an invisible byte order mark visible.
export function oneLine(message) {
  return message.replace(/﻿/g, "\\uFEFF").replace(/\s+/g, " ").trim();
}
