/* @ds-bundle: {"format":4,"namespace":"InfinitaryDesignSystem_94f559","components":[{"name":"CardStack","sourcePath":"components/cards/CardStack.jsx"},{"name":"ResponseCard","sourcePath":"components/cards/ResponseCard.jsx"},{"name":"Badge","sourcePath":"components/core/Badge.jsx"},{"name":"Button","sourcePath":"components/core/Button.jsx"},{"name":"IconButton","sourcePath":"components/core/IconButton.jsx"},{"name":"Input","sourcePath":"components/core/Input.jsx"},{"name":"KeyCap","sourcePath":"components/core/KeyCap.jsx"},{"name":"Switch","sourcePath":"components/core/Switch.jsx"},{"name":"MachineRow","sourcePath":"components/machines/MachineRow.jsx"},{"name":"ActivityFeed","sourcePath":"components/mate/ActivityFeed.jsx"},{"name":"CrewStrip","sourcePath":"components/mate/CrewStrip.jsx"},{"name":"Crewmate","sourcePath":"components/mate/Crewmate.jsx"},{"name":"Firstmate","sourcePath":"components/mate/Firstmate.jsx"},{"name":"BucketBadge","sourcePath":"components/quota/SlotBadge.jsx"},{"name":"QuotaMeter","sourcePath":"components/quota/QuotaMeter.jsx"},{"name":"SubscriptionCard","sourcePath":"components/quota/SubscriptionCard.jsx"},{"name":"VoiceInput","sourcePath":"components/voice/VoiceInput.jsx"}],"sourceHashes":{"components/cards/CardStack.jsx":"727ee6d5d3e9","components/cards/ResponseCard.jsx":"b724ccbcf2d3","components/core/Badge.jsx":"94770091e424","components/core/Button.jsx":"f38e7435ddd5","components/core/IconButton.jsx":"ff6e8ae11d30","components/core/Input.jsx":"b5c30fb16a0f","components/core/KeyCap.jsx":"2feb5a4a7469","components/core/Switch.jsx":"46f714a47c9f","components/machines/MachineRow.jsx":"e4e936a9ae66","components/mate/ActivityFeed.jsx":"8c9d561c1e37","components/mate/CrewStrip.jsx":"8a08a70bc112","components/mate/Crewmate.jsx":"ecaebfe2a445","components/mate/Firstmate.jsx":"c72e6d239d83","components/quota/SlotBadge.jsx":"d523e6f2d1e2","components/quota/QuotaMeter.jsx":"4e8091644caa","components/quota/SubscriptionCard.jsx":"55d96204ab45","components/voice/VoiceInput.jsx":"cb756e541bb8","ui_kits/firstmate/AppShell.jsx":"ff7e376bfe0a","ui_kits/firstmate/SettingsScreen.jsx":"7eb235ce1808"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.InfinitaryDesignSystem_94f559 = window.InfinitaryDesignSystem_94f559 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/core/Badge.jsx
try { (() => {
const badgeTones = {
  neutral: {
    color: "var(--fg-2)",
    background: "var(--bg-3)",
    border: "transparent"
  },
  accent: {
    color: "var(--accent)",
    background: "var(--accent-dim)",
    border: "transparent"
  },
  ok: {
    color: "var(--ok)",
    background: "var(--ok-dim)",
    border: "transparent"
  },
  warn: {
    color: "var(--warn)",
    background: "var(--warn-dim)",
    border: "transparent"
  },
  danger: {
    color: "var(--danger)",
    background: "var(--danger-dim)",
    border: "transparent"
  },
  outline: {
    color: "var(--fg-2)",
    background: "transparent",
    border: "var(--line-1)"
  }
};
function Badge({
  tone = "neutral",
  mono,
  dot,
  children,
  style
}) {
  const t = badgeTones[tone];
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      fontFamily: mono ? "var(--font-mono)" : "var(--font-ui)",
      fontSize: "var(--text-xs)",
      fontWeight: 500,
      letterSpacing: "var(--tracking-label)",
      textTransform: "uppercase",
      color: t.color,
      background: t.background,
      border: "1px solid " + t.border,
      borderRadius: "var(--radius-s)",
      padding: "3px 8px",
      lineHeight: 1.4,
      ...style
    }
  }, dot && /*#__PURE__*/React.createElement("span", {
    style: {
      width: 5,
      height: 5,
      borderRadius: "50%",
      background: "currentColor"
    }
  }), children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Badge.jsx", error: String((e && e.message) || e) }); }

// components/cards/ResponseCard.jsx
try { (() => {
// The chip is DERIVED, never declared: a card with actions is a decision, one without a note,
// one the app itself raised (a provider needs sign in, Firstmate is down) an attention.
// `record` is a task's record (no card actions; its
// footer is the host's lifecycle toggles, TaskRecord.prompt.md).
const cardKinds = {
  decision: {
    label: "Decision",
    tone: "accent"
  },
  note: {
    label: "Note",
    tone: "neutral"
  },
  attention: {
    label: "Attention",
    tone: "danger"
  },
  record: {
    label: "Task",
    tone: "neutral"
  }
};
const minimizeIco = /*#__PURE__*/React.createElement("svg", {
  width: "16",
  height: "16",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "1.5",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true"
}, /*#__PURE__*/React.createElement("path", {
  d: "M5 12h14"
}));
function ResponseCard({
  kind = "note",
  title,
  meta,
  actions,
  onMinimize,
  children,
  width = 560,
  minHeight = 340,
  style
}) {
  const k = cardKinds[kind] || cardKinds.note;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width,
      minHeight,
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      background: "var(--acrylic-bg)",
      backdropFilter: "var(--acrylic-blur)",
      WebkitBackdropFilter: "var(--acrylic-blur)",
      border: "1px solid var(--acrylic-border)",
      borderRadius: "var(--radius-l)",
      boxShadow: "var(--acrylic-shadow)",
      overflow: "hidden",
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "14px 12px 0 20px"
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Badge, {
    tone: k.tone,
    dot: true,
    style: {
      flexShrink: 0
    }
  }, k.label), meta && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--text-xs)",
      color: "var(--fg-3)",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
      minWidth: 0,
      flex: 1
    }
  }, meta), /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
    label: kind === "record" ? "Hide" : "Put aside",
    onClick: onMinimize,
    style: {
      marginLeft: "auto",
      flexShrink: 0
    }
  }, minimizeIco)), title && /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "10px 20px 0",
      fontSize: "var(--text-lg)",
      fontWeight: 500,
      letterSpacing: "var(--tracking-display)",
      color: "var(--fg-1)",
      lineHeight: "var(--leading-tight)"
    }
  }, title), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      padding: "12px 20px 18px",
      fontSize: "var(--text-base)",
      color: "var(--fg-2)",
      lineHeight: "var(--leading-body)"
    }
  }, children), actions && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "flex-end",
      gap: "var(--space-2)",
      rowGap: "var(--space-2)",
      padding: "var(--space-3) 16px 16px"
    }
  }, actions));
}
Object.assign(__ds_scope, { ResponseCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/cards/ResponseCard.jsx", error: String((e && e.message) || e) }); }

// components/core/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const base = {
  fontFamily: "var(--font-ui)",
  fontSize: "var(--text-base)",
  fontWeight: 500,
  borderRadius: "var(--radius-m)",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  border: "1px solid transparent",
  transition: "background var(--dur-fast) var(--ease-out),border-color var(--dur-fast) var(--ease-out),opacity var(--dur-fast) var(--ease-out)",
  lineHeight: 1
};
const variants = {
  primary: {
    background: "var(--accent)",
    color: "#05070d",
    borderColor: "transparent"
  },
  secondary: {
    background: "transparent",
    color: "var(--fg-1)",
    borderColor: "var(--line-2)"
  },
  ghost: {
    background: "transparent",
    color: "var(--fg-2)",
    borderColor: "transparent"
  },
  danger: {
    background: "transparent",
    color: "var(--danger)",
    borderColor: "var(--danger)"
  }
};
const sizes = {
  sm: {
    padding: "6px 12px",
    fontSize: "var(--text-sm)"
  },
  md: {
    padding: "9px 16px"
  },
  lg: {
    padding: "12px 22px",
    fontSize: "var(--text-md)"
  }
};
function Button({
  variant = "primary",
  size = "md",
  disabled,
  icon,
  children,
  style,
  ...rest
}) {
  const [hover, setHover] = React.useState(false);
  const hoverStyle = hover && !disabled ? variant === "primary" ? {
    background: "var(--accent-strong)"
  } : variant === "danger" ? {
    background: "var(--danger-dim)"
  } : {
    background: "var(--bg-3)",
    color: "var(--fg-1)"
  } : {};
  return /*#__PURE__*/React.createElement("button", _extends({
    disabled: disabled,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      ...base,
      ...variants[variant],
      ...sizes[size],
      ...(disabled ? {
        opacity: 0.4,
        cursor: "default"
      } : {}),
      ...hoverStyle,
      ...style
    }
  }, rest), icon, children);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/core/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function IconButton({
  label,
  size = 32,
  tone = "neutral",
  disabled,
  children,
  style,
  ...rest
}) {
  const [hover, setHover] = React.useState(false);
  const tones = {
    neutral: {
      color: "var(--fg-2)"
    },
    accent: {
      color: "var(--accent)"
    },
    danger: {
      color: "var(--danger)"
    },
    ok: {
      color: "var(--ok)"
    }
  };
  return /*#__PURE__*/React.createElement("button", _extends({
    "aria-label": label,
    title: label,
    disabled: disabled,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      width: size,
      height: size,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "var(--radius-pill)",
      border: "1px solid transparent",
      background: hover && !disabled ? "var(--bg-3)" : "transparent",
      cursor: disabled ? "default" : "pointer",
      opacity: disabled ? 0.4 : 1,
      transition: "background var(--dur-fast) var(--ease-out)",
      ...tones[tone],
      ...style
    }
  }, rest), children);
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/cards/CardStack.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const csIcoS = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
function CardStack({
  index = 0,
  count = 1,
  onPrev,
  onNext,
  width = 560,
  children,
  peekStyle,
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative",
      width,
      ...style
    }
  }, count > 2 && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 14,
      right: 14,
      top: -14,
      height: 14,
      background: "var(--acrylic-bg)",
      backdropFilter: "var(--acrylic-blur)",
      WebkitBackdropFilter: "var(--acrylic-blur)",
      border: "1px solid var(--acrylic-border)",
      borderBottom: "none",
      borderRadius: "var(--radius-l) var(--radius-l) 0 0",
      ...peekStyle,
      opacity: 0.35
    }
  }), count > 1 && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 7,
      right: 7,
      top: -7,
      height: 14,
      background: "var(--acrylic-bg)",
      backdropFilter: "var(--acrylic-blur)",
      WebkitBackdropFilter: "var(--acrylic-blur)",
      border: "1px solid var(--acrylic-border)",
      borderBottom: "none",
      borderRadius: "var(--radius-l) var(--radius-l) 0 0",
      ...peekStyle,
      opacity: 0.65
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative"
    }
  }, children), count > 1 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      marginTop: 10
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
    label: "Previous card",
    size: 28,
    onClick: onPrev,
    disabled: index <= 0
  }, /*#__PURE__*/React.createElement("svg", _extends({
    width: "14",
    height: "14",
    viewBox: "0 0 24 24"
  }, csIcoS), /*#__PURE__*/React.createElement("path", {
    d: "m15 18-6-6 6-6"
  }))), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--text-xs)",
      color: "var(--fg-3)"
    }
  }, index + 1, " / ", count), /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
    label: "Next card",
    size: 28,
    onClick: onNext,
    disabled: index >= count - 1
  }, /*#__PURE__*/React.createElement("svg", _extends({
    width: "14",
    height: "14",
    viewBox: "0 0 24 24"
  }, csIcoS), /*#__PURE__*/React.createElement("path", {
    d: "m9 18 6-6-6-6"
  })))));
}
Object.assign(__ds_scope, { CardStack });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/cards/CardStack.jsx", error: String((e && e.message) || e) }); }

// components/core/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function Input({
  placeholder,
  value,
  onChange,
  mono,
  size = "md",
  style,
  ...rest
}) {
  const [focus, setFocus] = React.useState(false);
  const pad = size === "lg" ? "14px 20px" : "9px 14px";
  return /*#__PURE__*/React.createElement("input", _extends({
    placeholder: placeholder,
    value: value,
    onChange: onChange,
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false),
    style: {
      fontFamily: mono ? "var(--font-mono)" : "var(--font-ui)",
      fontSize: size === "lg" ? "var(--text-md)" : "var(--text-base)",
      color: "var(--fg-1)",
      background: "var(--surface-input)",
      border: "1px solid " + (focus ? "var(--line-2)" : "var(--line-1)"),
      borderRadius: "var(--radius-m)",
      padding: pad,
      outline: "none",
      boxShadow: focus ? "var(--focus-ring)" : "none",
      transition: "border-color var(--dur-fast) var(--ease-out),box-shadow var(--dur-fast) var(--ease-out)",
      width: "100%",
      boxSizing: "border-box",
      ...style
    }
  }, rest));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Input.jsx", error: String((e && e.message) || e) }); }

// components/core/KeyCap.jsx
try { (() => {
function KeyCap({
  children
}) {
  const kbd = {
    fontSize: "var(--text-sm)",
    padding: "2px 7px",
    minWidth: 18
  };
  return /*#__PURE__*/React.createElement("kbd", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "var(--font-mono)",
      fontWeight: 500,
      color: "var(--fg-2)",
      background: "var(--bg-3)",
      border: "1px solid var(--line-1)",
      borderBottomWidth: 2,
      borderRadius: "var(--radius-s)",
      lineHeight: 1.5,
      ...kbd
    }
  }, children);
}
Object.assign(__ds_scope, { KeyCap });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/KeyCap.jsx", error: String((e && e.message) || e) }); }

// components/core/Switch.jsx
try { (() => {
function Switch({
  checked,
  onChange,
  label,
  disabled
}) {
  return /*#__PURE__*/React.createElement("label", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      cursor: disabled ? "default" : "pointer",
      opacity: disabled ? 0.4 : 1
    }
  }, /*#__PURE__*/React.createElement("span", {
    onClick: () => !disabled && onChange && onChange(!checked),
    role: "switch",
    "aria-checked": checked,
    style: {
      width: 36,
      height: 20,
      borderRadius: "var(--radius-pill)",
      background: checked ? "var(--accent)" : "var(--bg-3)",
      border: "1px solid " + (checked ? "transparent" : "var(--line-1)"),
      position: "relative",
      transition: "background var(--dur-med) var(--ease-out)",
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      position: "absolute",
      top: 2,
      left: checked ? 17 : 2,
      width: 14,
      height: 14,
      borderRadius: "50%",
      background: checked ? "#05070d" : "var(--fg-2)",
      transition: "left var(--dur-med) var(--ease-out),background var(--dur-med) var(--ease-out)"
    }
  })), label && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--text-base)",
      color: "var(--fg-1)"
    }
  }, label));
}
Object.assign(__ds_scope, { Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Switch.jsx", error: String((e && e.message) || e) }); }

// components/machines/MachineRow.jsx
try { (() => {
const DOT = { ok: "var(--ok)", warn: "var(--warn)", idle: "var(--idle)" };
function MachineRow({ name, detail, summary, state, tone = "ok", busy = false, action, style }) {
  return /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", ...style } }, /* @__PURE__ */ React.createElement("span", { style: { width: 7, height: 7, borderRadius: "50%", flexShrink: 0, background: DOT[tone] || DOT.idle, boxShadow: tone === "ok" ? "0 0 8px var(--ok)" : "none" } }), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 1, minWidth: 0, flex: 1 } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: "var(--text-base)", fontWeight: 500, color: "var(--fg-1)" } }, name), detail && /* @__PURE__ */ React.createElement("span", { style: { fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", color: "var(--fg-3)" } }, detail), summary && /* @__PURE__ */ React.createElement("span", { style: { fontSize: "var(--text-sm)", color: "var(--fg-2)" } }, summary)), state && /* @__PURE__ */ React.createElement("span", { style: { fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", whiteSpace: "nowrap", color: tone === "warn" ? "var(--warn)" : busy ? "var(--accent)" : "var(--fg-3)" } }, state), action);
}
Object.assign(__ds_scope, { MachineRow });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/machines/MachineRow.jsx", error: String((e && e.message) || e) }); }

// components/mate/ActivityFeed.jsx
try { (() => {
// Quiet crewmate event log: chromeless thread — a 1px rail ties events together.
// Rows fade with age; LAST line is the most recent. Timestamps are hh:mm 24h local.
// Home sizes the column to 33vh; extra rows scroll. No default row cap.
// Overflow: thin left-edge thumb on the rail (scroller is mirrored) + top dissolve.
const feedDot = {
  spawn: "var(--accent)",
  report: "var(--fg-2)",
  done: "var(--idle)"
};
function fmtTime(d) {
  const t = d instanceof Date ? d : new Date(d);
  return String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0");
}
function ActivityFeed({
  events = [],
  max,
  style
}) {
  const shown = max == null ? events : events.slice(-max); // oldest first, newest last
  if (!shown.length) return null;
  return /*#__PURE__*/React.createElement("div", {
    "data-activity-feed": "",
    style: {
      position: "relative",
      display: "flex",
      flexDirection: "column",
      minHeight: 0,
      overflow: "hidden",
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    "data-activity-feed-scroller": "",
    style: {
      display: "flex",
      flexDirection: "column",
      overflowY: "auto",
      overflowX: "hidden",
      minHeight: 0,
      flex: 1,
      transform: "scaleX(-1)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "auto",
      display: "flex",
      flexDirection: "column",
      gap: 7,
      paddingLeft: 14,
      borderLeft: "1px solid var(--line-1)",
      marginLeft: 2,
      transform: "scaleX(-1)"
    }
  }, shown.map((e, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      opacity: 0.3 + 0.7 * (shown.length === 1 ? 1 : i / (shown.length - 1)),
      transition: "opacity 0.3s"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 5,
      height: 5,
      borderRadius: "50%",
      background: feedDot[e.kind] || "var(--fg-3)",
      flexShrink: 0
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--text-xs)",
      color: "var(--fg-3)",
      width: 38,
      flexShrink: 0
    }
  }, fmtTime(e.time)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--text-sm)",
      color: "var(--fg-2)",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis"
    }
  }, e.text))))));
}
Object.assign(__ds_scope, { ActivityFeed });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/mate/ActivityFeed.jsx", error: String((e && e.message) || e) }); }

// components/mate/Crewmate.jsx
try { (() => {
// A crewmate: a cub, the first mate's tiger redrawn for a small face and still: its outline with the brow closed between the ears, no nose, and its own eyes 1.55 times larger, cut out in the page color. Always the same face, so the crew is clearly the first mate's.
// The slot it runs on reads at a glance: each stronger slot is one step bigger and carries one more bar across the tiger's own brow mark (low 0.86, medium 1, high 1.14, premium 1.3 of the glyph, one to four bars from the top), the mark traced from the tiger's brushwork and cut out in the page color.
// Color says the same thing the now panel says: ember (--wire-hot) with its eyes half closed while working, ice cyan (--wire-accent) at 0.55 strength while idle. Idle recedes by strength, never by a second hue.
// A cub is ringed in the page color, so one passing in front of the first mate stays its own shape.
const CUB_FACE = "M460.1,220.5L458.7,228.5L455.2,241.2C454.7,243.2,455.6,244.7,457,245.8C458.4,246.9,460.3,247,462.2,246.2C469.3,243.2,476.7,241,484.4,241C492.2,241,490.5,241.5,493.2,242.9C495.9,244.3,496.9,244.7,498.4,246.2C501.3,248.9,502.4,252.9,502.3,256.7C502.3,260.5,502.3,262.3,501.6,265.2C501,267.7,500.4,270.2,499.4,272.5L495.6,281.3C494.1,284.8,487.6,296.4,485.3,299.4C483,302.4,482.9,302.6,481.7,304.3L479.8,307C479.1,308,478.3,309,477.5,309.9C476.7,310.8,475.7,311.2,475.2,312.2C474.4,313.6,473.2,314.7,472.1,315.9L466.1,322.6C465,323.8,464.1,324.8,462.8,325.9C460,328.3,457.9,331.3,455.3,334.1C452.7,336.9,449.6,339.5,452.4,343.6C455.2,347.7,457.4,347.1,460.4,348L465.8,349.5C473.8,351.7,486.2,352.8,492.9,362.4C494,363.9,494.4,365.7,495.1,367.4C498.5,376.2,497,384.9,491.6,392.7C486.2,400.5,488.9,395.8,487.5,397.4C482.9,402.7,478.4,407.9,473.1,412.6C467.8,417.3,466.2,417.7,463.6,419.5L456.9,424.2L451.2,427.7C442.7,432.9,427.8,434.6,417.9,435.9C414.6,436.3,411.6,436.2,408.2,436.4L395.8,436.7L388.7,437.4C384.3,437.8,380.1,438.3,375.8,438.8L371.4,439.4C367.7,439.9,364.1,440.3,360.2,440.5L344.9,441.5L334.8,442L324.3,442.4C322.2,442.4,320.3,442.5,318.1,442.6L299.9,442.9C298.7,442.9,297.5,442.3,296.4,442.5C294.4,442.8,292.5,442.4,290.5,442.4L276.9,442.4C271.9,442.3,267,442.7,261.9,442.9L256.9,443.1C249.6,443.4,242.4,443.8,235.1,444L227,444.2L208.6,444.2C203.8,444.3,199.1,444.2,194.3,443.9C189.5,443.6,186.5,442.9,182.5,442.5L173.7,441.5L167.9,440.8L162.9,440C151.5,438.2,144.3,438.5,131.9,433.5C125.4,430.9,119.3,427.9,113.7,423.6C108.5,419.7,106.5,417.1,103.5,411.3C100.5,405.5,98.1,397.7,96.7,390.4C95.3,383.1,96.7,387.7,96.7,386.5C96.5,382.4,97.4,378.8,98.8,375.1C101.7,367.1,107.5,360.8,115.6,357.9C123.7,355,123.8,355.4,128,354.4C132.2,353.4,133.2,353,136,352.6C140.6,351.9,143.6,353.9,145.7,351.8C147.8,349.7,146.9,349.6,146.8,348.1C146.5,343.2,141.7,344.8,136.5,339.6C134.2,337.3,132.1,335.1,130.3,332.4L125.7,325.3L123.3,321.2C120.9,317.1,116.2,308.1,114.5,303.8L112,297.2C109.2,289.9,107.3,282.9,109.8,275.2C110.3,273.5,111,271.6,112.7,270.7C116.3,268.9,120,267.4,123.9,266.5C127.8,265.6,130.9,265.9,134.4,266C137.9,266.1,139.8,265.8,142.4,266.2L154.4,268.2C156.8,268.6,159.1,269.3,161.3,270.2C162.1,269.7,163.5,269.3,164,268.4C166.2,264.3,163.7,260.9,161.8,257.7L155.5,247.1C154.6,245.7,154,244.2,153.1,242.9C151.5,240.6,150.5,238,149.6,235.4C148.7,232.8,148.2,232.3,147.6,230.5C144,218.5,143.2,213,143.1,200.3C143,187.6,144.1,183.8,147.3,176C150.5,168.2,149.2,172.3,150.8,171.4C152.4,170.5,155.6,169.6,158.1,169.6C171.8,169.6,185,171,196.7,178.2C208.5,185.4,200.8,180.7,202.9,182.3L214.5,191.3C216.9,193.1,219,194.9,221.4,196.6C223.8,198.3,227.7,202.3,230.1,204.1L236.7,209.2C238.1,210.3,240,210.8,241.3,212C242.6,213.2,242.9,213.6,244.2,212.8C248.4,210.5,256.2,203.2,261.1,199.9L265.2,197.1C268.3,195,271.5,193.1,274.8,191.3C278.1,189.5,284,186.5,285.9,187.6L333.7,185.6C338.9,188.3,344,191.2,348.5,195L352.9,198.7L359.4,204.9C360.7,206.1,361.5,207.8,362.7,209.2C366.7,214.2,368,219.5,371.6,225C372.6,226.4,373.9,226.9,375.5,227C377.1,227.1,379.1,226.7,379.6,224.9L380.6,221.8C380.9,220.7,389,211.3,390.2,209.6C395.4,203.1,400.8,197.2,406.9,191.4L410.8,187.7C414.5,184.2,419.4,181.1,423.9,178.6C428.4,176.1,430.4,175.7,434,175.5C437.6,175.3,436.5,175.1,437.9,175C444.1,174.9,449.9,177,455.2,179.8C457,180.8,458.6,181.8,459.6,183.7C461.2,187,461.8,190.8,461.7,194.5L461.7,198.4C461.5,206.5,461.1,212.5,459.7,220.8L460.2,220.8Z"; // CUB_FACE in the app's tiger/cub.ts
const CUB_EYE_RIGHT = "M416.1,345.1c-.5-3.7-2.1-7.3-3.9-10.6-1.8-3.3-6.7-6.5-10.4-7.2-4.2-.8-8.6-1.2-10.9,3s-1.8,1.1-2.7,2c-6.7,6.5-9.2,17.2-4.7,25.7,2.6,4.8,8.5,6.8,13.5,7.3,5,.5,3.8-.3,5.8-.4s4.7-1,6.9-2.4c6.7-4,7.4-10.2,6.3-17.4h0Z";
const CUB_EYE_LEFT = "M238.5,372.2c1.4-1.8,2.7-4.3,3-6.7,1.2-10.9-3.6-18.7-13.3-23.5-3.5-1.8-8-2-11.1.6s-2,1.9-3.3,2.8c-3.3,2.4-5.5,6.1-6.5,10.1-1.9,8.2-.9,16.8,7,21.2,7.8,4.4,18.5,2.9,24-4.4h0Z";
// tiger.svg is 446 units square. FACE is the face's own box; EYE_AT is where each eye sits.
const BOX = 446,
  FACE = {
    x: 96.08,
    y: 169.6,
    w: 406.225,
    h: 274.638
  };
const EYE_AT = {
  right: {
    x: 398.833,
    y: 346.126
  },
  left: {
    x: 224.076,
    y: 359.908
  }
};
const CUB_TIERS = {
  low: {
    size: 0.86,
    stripes: 1
  },
  medium: {
    size: 1,
    stripes: 2
  },
  high: {
    size: 1.14,
    stripes: 3
  },
  premium: {
    size: 1.3,
    stripes: 4
  }
};
// The brow mark in tiger.svg's units, traced from the tiger's own (CUB.mark in the app's tiger/cub.ts): the stroke's points as [off the axis, share of its length], and four bars, top to bottom, each one of the tiger's two crossbars at its own length, thickness and lean.
const CUB = {
  eye: 1.55,
  mark: {
    "x": 310,
    "brow": 188,
    "top": 198,
    "tail": 34,
    "room": 1.25,
    "stroke": {
      "width": 29.63,
      "points": [[-14.94, 0.0131], [-14.53, 0.0158], [-14.19, 0.0185], [-13.9, 0.0213], [-13.66, 0.0242], [-13.45, 0.0272], [-13.29, 0.0303], [-13.14, 0.0337], [-13.02, 0.0372], [-12.01, 0.0676], [-11.36, 0.0929], [-11, 0.1145], [-10.87, 0.1341], [-10.89, 0.1532], [-11, 0.1734], [-11.13, 0.1962], [-11.22, 0.2232], [-11.22, 0.2637], [-11.4, 0.2644], [-11.57, 0.2645], [-11.74, 0.2642], [-11.9, 0.2636], [-12.05, 0.2629], [-12.21, 0.2621], [-12.36, 0.2615], [-8.73, 0.4557], [-9, 0.4555], [-8.93, 0.4563], [-9.1, 0.4644], [-9.2, 0.4756], [-9.25, 0.4888], [-9.26, 0.5026], [-9.26, 0.5158], [-9.27, 0.5271], [-9.3, 0.5353], [-9.36, 0.5392], [-9.44, 0.5402], [-9.51, 0.5408], [-9.56, 0.5412], [-9.61, 0.5414], [-9.66, 0.5414], [-9.71, 0.5413], [-6.56, 0.7616], [-6.61, 0.7647], [-6.64, 0.7678], [-6.63, 0.7709], [-6.54, 0.7809], [-6.39, 0.7907], [-6.21, 0.8005], [-6.01, 0.8103], [-5.79, 0.82], [-5.56, 0.8297], [-5.34, 0.8395], [-5.15, 0.8492], [-3.78, 0.9223], [-3.7, 0.927], [-3.64, 0.9316], [-3.6, 0.9362], [-3.56, 0.9408], [-3.51, 0.9454], [-3.46, 0.95], [-3.39, 0.9544], [-3.29, 0.9589], [-3.18, 0.964], [-3.09, 0.9701], [-2.97, 0.9767], [-2.78, 0.9834], [-2.5, 0.9895], [-2.09, 0.9947], [-1.52, 0.9983], [-0.74, 1], [-0.04, 0.9996], [0.6, 0.9981], [1.18, 0.9955], [1.71, 0.9921], [2.18, 0.9879], [2.62, 0.983], [3.03, 0.9777], [3.41, 0.9719], [3.9, 0.9641], [4.36, 0.9563], [4.78, 0.9485], [5.17, 0.9406], [5.53, 0.9326], [5.88, 0.9244], [6.2, 0.916], [6.51, 0.9073], [9.42, 0.8251], [11.84, 0.7611], [12.03, 0.7563], [12.2, 0.7515], [12.67, 0.4929], [12.64, 0.4843], [12.63, 0.4759], [12.96, 0.2311], [12.83, 0.2296], [12.75, 0.2277], [12.72, 0.2255], [12.73, 0.2231], [12.74, 0.2206], [12.77, 0.2182], [12.78, 0.216], [12.77, 0.2141], [12.76, 0.2051], [12.78, 0.1962], [12.82, 0.1873], [12.87, 0.1785], [12.93, 0.1697], [12.97, 0.1609], [13.01, 0.152], [13.02, 0.143], [13.03, 0.1307], [13.05, 0.1131], [13.12, 0.0921], [13.25, 0.0695], [13.46, 0.0472], [13.75, 0.0269], [14.16, 0.0106], [14.69, 0]]
    },
    "bars": [{
      "y": 242,
      "thick": 21.9,
      "points": [[325.62, 236.09], [325.72, 236.09], [325.85, 236.09], [327.5, 236.14], [329.13, 236.21], [330.76, 236.29], [332.38, 236.39], [334, 236.5], [335.64, 236.61], [337.29, 236.71], [338.97, 236.81], [340.83, 236.95], [342.96, 237.15], [345.26, 237.42], [347.65, 237.73], [350, 238.07], [352.24, 238.43], [354.25, 238.8], [355.93, 239.15], [357.26, 239.49], [358.29, 239.81], [359.09, 240.13], [359.69, 240.46], [360.16, 240.8], [360.55, 241.17], [360.91, 241.58], [361.3, 242.04], [361.63, 242.57], [361.77, 243.15], [361.72, 243.76], [361.47, 244.38], [361, 244.98], [360.32, 245.53], [359.41, 246.02], [358.27, 246.41], [354.49, 247.45], [352.09, 248], [349.18, 248.51], [345.89, 248.99], [342.4, 249.42], [338.86, 249.82], [335.43, 250.18], [332.27, 250.49], [329.53, 250.76], [328.31, 250.9], [327.1, 251.03], [325.89, 251.16], [324.67, 251.26], [323.43, 251.35], [322.18, 251.4], [320.9, 251.41], [319.6, 251.38], [319.61, 251.69], [319.66, 251.97], [319.74, 252.24], [319.83, 252.49], [319.92, 252.74], [290.32, 250.67], [290.09, 250.29], [289.91, 249.9], [289.8, 249.51], [289.77, 249.11], [289.83, 248.68], [290.01, 248.24], [286.65, 247.54], [283.27, 246.89], [279.87, 246.3], [276.45, 245.75], [273.01, 245.25], [269.57, 244.8], [266.1, 244.4], [262.63, 244.04], [261.47, 243.92], [260.33, 243.78], [259.22, 243.62], [258.11, 243.44], [257, 243.26], [255.9, 243.07], [254.79, 242.88], [253.66, 242.7], [252.7, 242.53], [252.03, 242.39], [251.58, 242.27], [251.3, 242.16], [251.11, 242.04], [250.95, 241.92], [250.76, 241.78], [250.47, 241.61], [249.69, 241.19], [249.08, 240.73], [248.64, 240.24], [248.4, 239.73], [248.36, 239.23], [248.53, 238.73], [248.93, 238.25], [249.56, 237.81], [251.58, 236.79], [253.77, 235.93], [256.13, 235.22], [258.61, 234.62], [261.22, 234.13], [263.93, 233.7], [266.73, 233.33], [269.59, 232.98], [271, 232.84], [272.41, 232.72], [273.83, 232.63], [275.26, 232.57], [276.69, 232.51], [278.12, 232.47], [279.56, 232.43], [280.99, 232.38], [282.36, 232.33], [283.6, 232.27], [284.74, 232.22], [285.83, 232.18], [286.89, 232.15], [287.96, 232.13], [289.05, 232.14], [290.22, 232.18], [290.35, 231.5], [290.45, 230.84]]
    }, {
      "y": 268,
      "thick": 17.67,
      "points": [[292.69, 260.77], [292.47, 260.73], [285.72, 259.88], [284.73, 259.77], [283.73, 259.66], [282.72, 259.58], [281.71, 259.5], [280.7, 259.44], [279.68, 259.4], [278.66, 259.37], [277.63, 259.37], [275.42, 259.4], [272.78, 259.56], [269.88, 259.83], [266.88, 260.2], [263.96, 260.66], [261.27, 261.19], [258.99, 261.78], [257.27, 262.42], [256.05, 263.05], [255.12, 263.64], [254.45, 264.2], [254.01, 264.74], [253.79, 265.27], [253.75, 265.81], [253.87, 266.37], [254.12, 266.96], [254.55, 267.57], [255.19, 268.16], [256.01, 268.72], [256.97, 269.26], [258.04, 269.76], [259.18, 270.22], [260.37, 270.63], [261.55, 270.98], [262.63, 271.27], [263.51, 271.48], [264.26, 271.63], [264.91, 271.75], [265.5, 271.84], [266.09, 271.92], [266.71, 272.01], [267.41, 272.13], [271.33, 272.67], [274.77, 273.06], [277.87, 273.33], [280.77, 273.53], [283.62, 273.7], [286.55, 273.9], [289.7, 274.16], [293.22, 274.54], [296.2, 274.88], [297.87, 275.06], [298.51, 275.11], [298.44, 275.07], [297.96, 274.99], [297.36, 274.92], [327.61, 277.44], [327.64, 276.83], [327.7, 276.23], [327.79, 275.62], [327.89, 274.99], [338.44, 273.2], [344.81, 272.34], [345.39, 272.27], [345.96, 272.19], [346.52, 272.11], [347.07, 272.03], [347.63, 271.94], [348.2, 271.87], [348.79, 271.8], [349.41, 271.75], [350.64, 271.59], [351.97, 271.38], [353.31, 271.11], [354.59, 270.78], [355.72, 270.37], [356.63, 269.87], [357.23, 269.28], [357.44, 268.6], [357.17, 267.85], [356.41, 267.14], [355.27, 266.46], [353.89, 265.83], [352.4, 265.26], [350.92, 264.75], [349.59, 264.31], [348.53, 263.96], [347.72, 263.68], [347.04, 263.47], [346.45, 263.31], [345.93, 263.19], [345.44, 263.09], [344.96, 262.99], [344.46, 262.89], [343.91, 262.76], [342.11, 262.3], [340.26, 261.86], [338.36, 261.43], [336.44, 261.04], [334.5, 260.67], [332.55, 260.35], [330.61, 260.07], [328.69, 259.83]]
    }, {
      "y": 291,
      "thick": 17.87,
      "points": [[298.58, 285.77], [298.51, 285.76], [298.41, 285.76], [297.2, 285.77], [296, 285.8], [294.81, 285.85], [293.62, 285.9], [292.42, 285.96], [291.22, 286.03], [290, 286.09], [288.77, 286.14], [287.4, 286.22], [285.83, 286.36], [284.14, 286.54], [282.38, 286.76], [280.65, 287.01], [279, 287.27], [277.52, 287.54], [276.28, 287.81], [275.3, 288.07], [274.54, 288.32], [273.96, 288.58], [273.51, 288.84], [273.16, 289.12], [272.87, 289.42], [272.6, 289.76], [272.31, 290.14], [272.06, 290.58], [271.95, 291.06], [271.98, 291.58], [272.16, 292.1], [272.5, 292.61], [272.99, 293.09], [273.66, 293.51], [274.49, 293.87], [277.26, 294.8], [279.01, 295.3], [281.15, 295.79], [283.56, 296.24], [286.12, 296.67], [288.72, 297.07], [291.23, 297.43], [293.55, 297.74], [295.56, 298.02], [296.45, 298.15], [297.34, 298.29], [298.24, 298.41], [299.13, 298.52], [300.04, 298.62], [300.96, 298.68], [301.9, 298.72], [302.86, 298.71], [302.84, 298.97], [302.8, 299.21], [302.74, 299.43], [302.67, 299.64], [302.61, 299.84], [324.37, 298.62], [324.54, 298.31], [324.68, 297.99], [324.77, 297.66], [324.79, 297.32], [324.75, 296.96], [324.62, 296.59], [327.1, 296.06], [329.59, 295.57], [332.1, 295.13], [334.61, 294.73], [337.14, 294.38], [339.68, 294.06], [342.23, 293.78], [344.78, 293.54], [345.64, 293.46], [346.47, 293.36], [347.3, 293.24], [348.11, 293.11], [348.92, 292.98], [349.74, 292.84], [350.56, 292.7], [351.38, 292.57], [352.09, 292.44], [352.59, 292.34], [352.92, 292.24], [353.13, 292.15], [353.27, 292.06], [353.38, 291.96], [353.52, 291.84], [353.74, 291.71], [354.32, 291.37], [354.77, 290.99], [355.1, 290.59], [355.28, 290.17], [355.32, 289.74], [355.19, 289.32], [354.91, 288.92], [354.45, 288.54], [352.97, 287.64], [351.37, 286.88], [349.65, 286.24], [347.83, 285.7], [345.92, 285.24], [343.93, 284.84], [341.88, 284.47], [339.78, 284.13], [338.75, 283.98], [337.71, 283.86], [336.67, 283.77], [335.62, 283.68], [334.57, 283.61], [333.52, 283.55], [332.46, 283.49], [331.41, 283.43], [330.41, 283.36], [329.5, 283.29], [328.65, 283.23], [327.86, 283.17], [327.08, 283.13], [326.3, 283.1], [325.49, 283.09], [324.63, 283.1], [324.54, 282.53], [324.48, 281.97]]
    }, {
      "y": 311,
      "thick": 15,
      "points": [[321.45, 305.95], [321.59, 305.94], [325.93, 305.64], [326.56, 305.61], [327.2, 305.58], [327.84, 305.57], [328.49, 305.57], [329.14, 305.59], [329.78, 305.61], [330.43, 305.66], [331.08, 305.71], [332.48, 305.88], [334.14, 306.18], [335.96, 306.6], [337.84, 307.1], [339.66, 307.67], [341.32, 308.29], [342.73, 308.93], [343.78, 309.58], [344.51, 310.2], [345.06, 310.75], [345.45, 311.27], [345.69, 311.76], [345.79, 312.22], [345.78, 312.69], [345.67, 313.15], [345.47, 313.64], [345.16, 314.12], [344.71, 314.58], [344.16, 315.01], [343.51, 315.41], [342.8, 315.77], [342.05, 316.08], [341.27, 316.36], [340.49, 316.58], [339.8, 316.75], [339.22, 316.88], [338.74, 316.96], [338.32, 317.02], [337.93, 317.06], [337.56, 317.09], [337.16, 317.13], [336.7, 317.18], [334.19, 317.4], [331.98, 317.51], [330, 317.54], [328.15, 317.53], [326.34, 317.5], [324.47, 317.48], [322.45, 317.5], [320.2, 317.6], [318.28, 317.71], [317.22, 317.75], [316.81, 317.75], [316.85, 317.73], [317.16, 317.69], [317.54, 317.66], [298.21, 317.9], [298.23, 317.38], [298.24, 316.87], [298.22, 316.34], [298.2, 315.81], [291.64, 313.62], [287.66, 312.49], [287.29, 312.39], [286.94, 312.29], [286.59, 312.19], [286.24, 312.08], [285.89, 311.98], [285.54, 311.88], [285.17, 311.78], [284.78, 311.7], [284.01, 311.49], [283.19, 311.23], [282.35, 310.91], [281.56, 310.55], [280.87, 310.13], [280.33, 309.65], [279.99, 309.12], [279.9, 308.52], [280.12, 307.9], [280.66, 307.35], [281.42, 306.84], [282.34, 306.4], [283.32, 306.01], [284.29, 305.67], [285.16, 305.38], [285.86, 305.15], [286.39, 304.96], [286.84, 304.83], [287.22, 304.73], [287.56, 304.66], [287.87, 304.6], [288.18, 304.55], [288.51, 304.5], [288.87, 304.42], [290.04, 304.14], [291.24, 303.88], [292.47, 303.64], [293.71, 303.43], [294.97, 303.24], [296.22, 303.09], [297.47, 302.97], [298.7, 302.9]]
    }]
  }
};
const SPAN = 0.9 / 1.3; // the premium cub fills 0.9 of the canvas, each lower slot one step smaller
const RING = 1.4 / 30; // px per px of canvas, in the page color
const EYE = {
  lidGain: 1.5,
  slit: 0.12
};
const STRENGTH = {
  working: 1,
  idle: 0.55
};
let cubPaths = null;
const paths = () => cubPaths || (cubPaths = {
  face: new Path2D(CUB_FACE),
  right: new Path2D(CUB_EYE_RIGHT),
  left: new Path2D(CUB_EYE_LEFT)
});
// The brow mark for a face `unit` px to the svg's unit centered on (x, y): the stroke's outline, then one outline for each bar from the top. Each bar sits on a whole device pixel, is at least a pixel thick where it crosses the stroke and keeps `room` px of face above it; the stroke is at least a pixel wide and runs `tail` past the last bar to its point.
function cubMark(count, x, y, unit, pixel) {
  const mark = CUB.mark,
    shown = mark.bars.slice(0, Math.max(0, Math.floor(count)));
  if (shown.length === 0 || mark.stroke.width * unit * 5 < 3 * pixel) return {
    stem: [],
    bars: []
  };
  const snap = value => Math.round(value / pixel) * pixel;
  const across = at => x + (at - (FACE.x + FACE.w / 2)) * unit,
    down = at => y + (at - (FACE.y + FACE.h / 2)) * unit;
  const top = Math.max(snap(down(mark.top)), (Math.ceil(down(mark.brow) / pixel) + 1) * pixel); // a pixel under the brow, so the outline and its ring stay whole
  const rows = [];
  for (const bar of shown) {
    const at = snap(top + (bar.y - mark.top) * unit),
      above = rows[rows.length - 1],
      tall = Math.max(pixel, bar.thick * unit);
    rows.push(above === undefined ? Math.max(at, top + pixel) : Math.max(at, above + Math.ceil((tall + mark.room) / pixel) * pixel));
  }
  const foot = rows[rows.length - 1] + Math.max(2 * pixel, mark.tail * unit),
    wide = Math.max(1, pixel / (mark.stroke.width * unit));
  return {
    stem: mark.stroke.points.map(([off, along]) => [across(mark.x) + off * unit * wide, top + along * (foot - top)]),
    bars: shown.map((bar, index) => {
      const thick = Math.max(1, pixel / (bar.thick * unit));
      return bar.points.map(([px, py]) => [across(px), rows[index] + (py - bar.y) * unit * thick]);
    })
  };
}
function Crewmate({
  status = "idle",
  tier = "low",
  size = 28,
  style
}) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext("2d"),
      dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    function paint() {
      const cs = getComputedStyle(canvas),
        get = name => cs.getPropertyValue(name).trim();
      const working = status === "working",
        slot = CUB_TIERS[tier] || CUB_TIERS.low,
        shape = paths();
      const face = working ? get("--wire-hot") || get("--hot") || "#ffa257" : get("--wire-accent") || get("--accent") || "#7fdcff";
      const cut = get("--bg-0") || "#05070d";
      const width = size * SPAN * slot.size,
        unit = width / FACE.w,
        faceHeight = FACE.h * unit;
      const cx = size / 2,
        cy = size / 2;
      const open = working ? Math.max(EYE.slit, 1 - EYE.lidGain * 0.32) : 1; // working narrows the eyes to half
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.translate(cx, cy + faceHeight / 2);
      ctx.scale(unit, unit);
      ctx.translate(-(FACE.x + FACE.w / 2), -(FACE.y + FACE.h));
      ctx.lineJoin = "round";
      ctx.strokeStyle = cut;
      ctx.lineWidth = 2 * RING * size / unit;
      ctx.stroke(shape.face);
      ctx.globalAlpha = working ? STRENGTH.working : STRENGTH.idle;
      ctx.fillStyle = face;
      ctx.fill(shape.face, "nonzero");
      ctx.globalAlpha = 1;
      ctx.fillStyle = cut; // the eyes are holes in the face: the page color at full strength
      for (const side of ["right", "left"]) {
        const at = EYE_AT[side];
        ctx.save();
        ctx.translate(at.x, at.y);
        ctx.scale(CUB.eye, CUB.eye * open);
        ctx.translate(-at.x, -at.y);
        ctx.fill(shape[side], "nonzero");
        ctx.restore();
      }
      ctx.restore();
      const mark = cubMark(slot.stripes, cx, cy, unit, 1 / dpr);
      ctx.fillStyle = cut; // the mark is cut out like the eyes: the page color at full strength
      for (const outline of [mark.stem, ...mark.bars]) {
        ctx.beginPath();
        outline.forEach(([px, py], k) => ctx[k ? "lineTo" : "moveTo"](px, py));
        ctx.closePath();
        ctx.fill();
      }
    }
    paint();
    const watch = new MutationObserver(paint); // a live theme switch re-paints
    watch.observe(document.documentElement, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-theme"]
    });
    return () => watch.disconnect();
  }, [size, status, tier]);
  return /*#__PURE__*/React.createElement("canvas", {
    ref: ref,
    "aria-label": "Crewmate — " + status,
    style: {
      width: size,
      height: size,
      display: "block",
      ...style
    }
  });
}
Object.assign(__ds_scope, { Crewmate });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/mate/Crewmate.jsx", error: String((e && e.message) || e) }); }

// components/mate/CrewStrip.jsx
try { (() => {
// Quiet crew overview: no chrome at rest; hover reveals the pill (it's interactive — a detail sheet pops above later).
// Zero counts are omitted entirely; each nonzero label is prefixed by ONE representative crewmate.
function CrewStrip({
  working = 0,
  idle = 0,
  style
}) {
  const [hover, setHover] = React.useState(false);
  const seg = {
    display: "inline-flex",
    alignItems: "center",
    gap: 8
  };
  const label = {
    fontFamily: "var(--font-mono)",
    fontSize: "var(--text-sm)",
    color: "var(--fg-2)",
    whiteSpace: "nowrap"
  };
  if (!working && !idle) return null;
  return /*#__PURE__*/React.createElement("div", {
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 12,
      padding: "6px 14px",
      borderRadius: "var(--radius-pill)",
      border: "1px solid " + (hover ? "var(--line-1)" : "transparent"),
      background: hover ? "var(--bg-1)" : "transparent",
      cursor: "pointer",
      transition: "background var(--dur-fast) var(--ease-out),border-color var(--dur-fast) var(--ease-out)",
      ...style
    }
  }, working > 0 && /*#__PURE__*/React.createElement("span", {
    style: seg
  }, /*#__PURE__*/React.createElement(__ds_scope.Crewmate, {
    status: "working",
    size: 22
  }), /*#__PURE__*/React.createElement("span", {
    style: label
  }, working, " working")), working > 0 && idle > 0 && /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--fg-3)"
    }
  }, "\xB7"), idle > 0 && /*#__PURE__*/React.createElement("span", {
    style: seg
  }, /*#__PURE__*/React.createElement(__ds_scope.Crewmate, {
    status: "idle",
    size: 22
  }), /*#__PURE__*/React.createElement("span", {
    style: label
  }, idle, " idle")));
}
Object.assign(__ds_scope, { CrewStrip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/mate/CrewStrip.jsx", error: String((e && e.message) || e) }); }

// components/mate/Firstmate.jsx
try { (() => {
// The Firstmate: the captain's tiger. One flat face filled in the accent, its two eyes cut out in the page color, nothing behind it but the listening frame.
// idle = breathes on a 4.2 s cosine · listening = stands 4% larger with its eyes wide, an open hexagon frame holds still behind it and only its light breathes slowly, the corners first and the sides after · working = scans side to side on a 2.4 s cosine, eyes half closed
// Every effect is a hairline (1.3 px at 280 px) or a flat fill in the page color or the accent: no gradient, blur, shadow or glow, so it reads the same on a light page and a dark one.
// The outline is tiger.svg's own path data, filled with Path2D. The app's src/renderer/src/character/ is the reference; it also follows the pointer and plays the emotes and fidgets, which this mock leaves out.
const TIGER_FACE = "M460.1,220.5l-1.4,8-3.5,12.7c-.5,2,.4,3.5,1.8,4.6s3.3,1.2,5.2.4c7.1-3,14.5-5.2,22.2-5.2,7.8,0,6.1.5,8.8,1.9s3.7,1.8,5.2,3.3c2.9,2.7,4,6.7,3.9,10.5,0,3.8,0,5.6-.7,8.5-.6,2.5-1.2,5-2.2,7.3l-3.8,8.8c-1.5,3.5-8,15.1-10.3,18.1s-2.4,3.2-3.6,4.9l-1.9,2.7c-.7,1-1.5,2-2.3,2.9s-1.8,1.3-2.3,2.3c-.8,1.4-2,2.5-3.1,3.7l-6,6.7c-1.1,1.2-2,2.2-3.3,3.3-2.8,2.4-4.9,5.4-7.5,8.2s-5.7,5.4-2.9,9.5,5,3.5,8,4.4l5.4,1.5c8,2.2,20.4,3.3,27.1,12.9,1.1,1.5,1.5,3.3,2.2,5,3.4,8.8,1.9,17.5-3.5,25.3s-2.7,3.1-4.1,4.7c-4.6,5.3-9.1,10.5-14.4,15.2s-6.9,5.1-9.5,6.9l-6.7,4.7-5.7,3.5c-8.5,5.2-23.4,6.9-33.3,8.2-3.3.4-6.3.3-9.7.5l-12.4.3-7.1.7c-4.4.4-8.6.9-12.9,1.4l-4.4.6c-3.7.5-7.3.9-11.2,1.1l-15.3,1-10.1.5-10.5.4c-2.1,0-4,.1-6.2.2l-18.2.3c-1.2,0-2.4-.6-3.5-.4-2,.3-3.9-.1-5.9-.1h-13.6c-5-.1-9.9.3-15,.5l-5,.2c-7.3.3-14.5.7-21.8.9l-8.1.2h-18.4c-4.8.1-9.5,0-14.3-.3s-7.8-1-11.8-1.4l-8.8-1-5.8-.7-5-.8c-11.4-1.8-18.6-1.5-31-6.5-6.5-2.6-12.6-5.6-18.2-9.9-5.2-3.9-7.2-6.5-10.2-12.3s-5.4-13.6-6.8-20.9c-1.4-7.3,0-2.7,0-3.9-.2-4.1.7-7.7,2.1-11.4,2.9-8,8.7-14.3,16.8-17.2,8.1-2.9,8.2-2.5,12.4-3.5s5.2-1.4,8-1.8c4.6-.7,7.6,1.3,9.7-.8s1.2-2.2,1.1-3.7c-.3-4.9-5.1-3.3-10.3-8.5-2.3-2.3-4.4-4.5-6.2-7.2l-4.6-7.1-2.4-4.1c-2.4-4.1-7.1-13.1-8.8-17.4l-2.5-6.6c-2.8-7.3-4.7-14.3-2.2-22,.5-1.7,1.2-3.6,2.9-4.5,3.6-1.8,7.3-3.3,11.2-4.2s7-.6,10.5-.5,5.4-.2,8,.2l12,2c2.4.4,4.7,1.1,6.9,2,.8-.5,2.2-.9,2.7-1.8,2.2-4.1-.3-7.5-2.2-10.7l-6.3-10.6c-.9-1.4-1.5-2.9-2.4-4.2-1.6-2.3-2.6-4.9-3.5-7.5s-1.4-3.1-2-4.9c-3.6-12-4.4-17.5-4.5-30.2s1-16.5,4.2-24.3,1.9-3.7,3.5-4.6,4.8-1.8,7.3-1.8c13.7,0,26.9,1.4,38.6,8.6,11.8,7.2,4.1,2.5,6.2,4.1l11.6,9c2.4,1.8,4.5,3.6,6.9,5.3s6.3,5.7,8.7,7.5l6.6,5.1c1.4,1.1,3.3,1.6,4.6,2.8s1.6,1.6,2.9.8c4.2-2.3,12-9.6,16.9-12.9l4.1-2.8c3.1-2.1,6.3-4,9.6-5.8s9.2-4.8,11.1-3.7,2.6,2.2,3.1,3.7c5.2,13.7,3.1,16.4,2.9,28.5v6.2c-.8.4-1.4-.3-2.1-.4l-7.7-1.3c-3-.5-6.1-.7-9.2-.5-5.9.2-18.9,4-23,8s-4.4,6.5-3.4,9.9,5,6.4,8.6,8,4.4,1.4,6.7,2c12.8,2.8,18,1.4,29.4,3.2s3,0,4.4.6c-.9,2.5-.3,12.2-.7,12.7s-.4.3-.8.3c-4.5-.2-8.8.2-13.4.3s-13.3,1.7-17.4,3.2c-4.1,1.5-4.4,2.8-5.6,5.3s-.5,6.9,2.9,9l3.8,2.4c5.6,3.5,18.6,6.9,25.3,8.8,3.3,1,6.5,2.1,10.1,2.1,0,1.7-.6,2.8-.5,4.1.3,4.1,1.6,8,2.4,12l2.2,11.2c.4,1.9.3,3.8.8,5.6s.3,6.1,4.1,6.3c3.2.1,5.1-1.9,6.7-4.3,2.2-3.2,3.7-6.3,5-9.9l4.7-12.6,3.9-9.8c.8-2,1.6-3.8,1-6.3,9.2-3.1,18.6-5,28.1-6,3.2-.3,6.1-1.2,9.2-1.9s2.3-1,3.3-1.9c2.4-1.9,3.1-5.1,1.1-7.5-5.1-6.4-12.4-8.9-20.2-11.4-3.8-1.2-7.7-1.6-11.6-2.2s-6.1-1.2-9.4-1.2c-.3-3.7-.3-6.9,0-10.5l11.9-4.6,7.2-2.3c1.8-.5,3.3-1.2,5.2-1.6,3.5-1,9.1-3.1,9-7.3,0-4.3-7.6-7.6-10.3-9.2s-3.5-1.5-5.3-2.2c-5.4-2.3-11.6-4.3-17.4-5.1-.7-.5-.2-1.9-.3-2.6-.1-3.7.4-7.2.4-10.9s.1-19,2.7-21.9c5.2,2.7,10.3,5.6,14.8,9.4l4.4,3.7,6.5,6.2c1.3,1.2,2.1,2.9,3.3,4.3,4,5,5.3,10.3,8.9,15.8,1,1.4,2.3,1.9,3.9,2s3.6-.3,4.1-2.1l1-3.1c.3-1.1,8.4-10.5,9.6-12.2,5.2-6.5,10.6-12.4,16.7-18.2l3.9-3.7c3.7-3.5,8.6-6.6,13.1-9.1,4.5-2.5,6.5-2.9,10.1-3.1s2.5-.4,3.9-.5c6.2-.1,12,2,17.3,4.8,1.8,1,3.4,2,4.4,3.9,1.6,3.3,2.2,7.1,2.1,10.8v3.9c-.2,8.1-.6,14.1-2,22.4h.5ZM306.1,381.5c3.2,1.6,8.8,5.2,11.4,1.8l6.5-8.2c2.1-2.7,4.1-5.3,5.7-8.2,1.6-2.9-2.4-6.5-4.6-7.1s-5.4-.7-8.2-.5l-7.8.5c-3,.2-5.7.8-7.8,2.9l-5.8.3c-1.8,0-3.7.6-5.2,1.8s-1.9,3.1-1.4,4.6c1.5,4.4,12.8,9.9,17.3,12h0Z";
const TIGER_EYE_RIGHT = "M416.1,345.1c-.5-3.7-2.1-7.3-3.9-10.6-1.8-3.3-6.7-6.5-10.4-7.2-4.2-.8-8.6-1.2-10.9,3s-1.8,1.1-2.7,2c-6.7,6.5-9.2,17.2-4.7,25.7,2.6,4.8,8.5,6.8,13.5,7.3,5,.5,3.8-.3,5.8-.4s4.7-1,6.9-2.4c6.7-4,7.4-10.2,6.3-17.4h0Z";
const TIGER_EYE_LEFT = "M238.5,372.2c1.4-1.8,2.7-4.3,3-6.7,1.2-10.9-3.6-18.7-13.3-23.5-3.5-1.8-8-2-11.1.6s-2,1.9-3.3,2.8c-3.3,2.4-5.5,6.1-6.5,10.1-1.9,8.2-.9,16.8,7,21.2,7.8,4.4,18.5,2.9,24-4.4h0Z";
// tiger.svg is 446 units square. FACE is the face's own box; EYE_AT is where each eye blinks and looks about.
const BOX = 446,
  FACE = {
    x: 96.08,
    y: 169.6,
    w: 406.225,
    h: 274.638
  };
const EYE_AT = {
  right: {
    x: 398.833,
    y: 346.126
  },
  left: {
    x: 224.076,
    y: 359.908
  }
};
const FACE_SHARE = 0.62; // the face's width, as a share of the canvas
const MOVE = {
  breatheS: 4.2,
  breathe: {
    sx: 0.018,
    sy: 0.015
  },
  scanS: 2.4,
  sway: 0.015,
  listeningScale: 1.04,
  blinkS: 4.6,
  blinkMs: 160
};
const LOOK = {
  gain: 0.6,
  slideY: 0.015 + 18 / 446,
  eyeY: 8 / 446
};
const EYE = {
  lidGain: 1.5,
  slit: 0.12,
  wideMin: 0.9,
  wideMax: 1.15
};
const TARGETS = {
  idle: {
    scale: 1,
    lid: 0,
    wide: 1,
    gaze: 0
  },
  listening: {
    scale: MOVE.listeningScale,
    lid: 0,
    wide: 1.22,
    gaze: 0.9
  },
  working: {
    scale: 1,
    lid: 0.32,
    wide: 0.95,
    gaze: 0
  }
};
TARGETS.thinking = TARGETS.working; // legacy alias: thinking and working are one state
const CALM = {
  rise: 1.2,
  fall: 2.4,
  breathS: 6,
  breathMax: 0.35,
  lagS: 0.9,
  levelLift: 0.07,
  gain: 2.4,
  still: 0.2
};
// The listening frame, as shares of the canvas: corner brackets and side middles about the middle of the face's filled area (calmCenter() in the app's calm.ts), at rest for the still frame.
const FRAME = {
  corners: 0.405,
  sides: 0.455,
  arm: 0.18,
  span: 0.6,
  sideShare: 0.55,
  center: {
    listening: [-0.0022, 0.0396],
    still: [-0.0021, 0.0265]
  }
};
const HAIRLINE = 1.3 / 280; // of the canvas
let tigerPaths = null;
const paths = () => tigerPaths || (tigerPaths = {
  face: new Path2D(TIGER_FACE),
  right: new Path2D(TIGER_EYE_RIGHT),
  left: new Path2D(TIGER_EYE_LEFT)
});
function eyeShape(lid, wide) {
  const open = Math.max(EYE.slit, 1 - EYE.lidGain * lid),
    w = Math.min(EYE.wideMax, Math.max(EYE.wideMin, wide));
  return {
    sx: w,
    sy: Math.max(EYE.slit, open * w)
  };
}
function drawTiger(ctx, {
  cx,
  cy,
  width,
  body,
  eye,
  lookY,
  face,
  cut
}) {
  const shape = paths(),
    unit = width / FACE.w,
    square = BOX * unit;
  ctx.save();
  ctx.translate(cx + body.x * square, cy + FACE.h * unit / 2 + body.y * square);
  ctx.scale(body.sx * unit, body.sy * unit);
  ctx.translate(-(FACE.x + FACE.w / 2), -(FACE.y + FACE.h));
  ctx.fillStyle = face;
  ctx.fill(shape.face, "nonzero");
  ctx.fillStyle = cut; // the eyes are holes in the face: the page color at full strength
  for (const side of ["right", "left"]) {
    const at = EYE_AT[side];
    ctx.save();
    ctx.translate(at.x, at.y + lookY * LOOK.eyeY * BOX);
    ctx.scale(eye.sx, eye.sy);
    ctx.translate(-at.x, -at.y);
    ctx.fill(shape[side], "nonzero");
    ctx.restore();
  }
  ctx.restore();
}
function drawFrame(ctx, size, dpr, center, corner, side, color) {
  const pixel = 1 / dpr,
    width = Math.max(1, Math.round(HAIRLINE * size / pixel)) * pixel;
  const half = Math.round(width / pixel) % 2 === 1 ? 0.5 : 0; // an odd hairline stands on a pixel's middle, an even one on its edge
  const snap = value => (Math.round(value / pixel - half) + half) * pixel;
  const cx = size / 2 + center[0] * size,
    cy = size / 2 + center[1] * size;
  const hexagon = radius => Array.from({
    length: 6
  }, (_, k) => [cx + Math.cos(k * Math.PI / 3) * radius, cy + Math.sin(k * Math.PI / 3) * radius]);
  const along = (from, to, share) => [snap(from[0] + (to[0] - from[0]) * share), snap(from[1] + (to[1] - from[1]) * share)];
  const inner = hexagon(FRAME.corners * size),
    outer = hexagon(FRAME.sides * size),
    trim = (1 - FRAME.span) / 2;
  const corners = inner.map((point, k) => [along(point, inner[(k + 5) % 6], FRAME.arm), along(point, point, 0), along(point, inner[(k + 1) % 6], FRAME.arm)]);
  const sides = outer.map((point, k) => [along(point, outer[(k + 1) % 6], trim), along(point, outer[(k + 1) % 6], 1 - trim)]);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineJoin = "miter";
  ctx.lineCap = "butt";
  ctx.lineWidth = width;
  for (const [lines, light] of [[corners, corner], [sides, side * FRAME.sideShare]]) {
    if (light < 0.02) continue;
    ctx.globalAlpha = light;
    ctx.beginPath();
    for (const line of lines) line.forEach(([x, y], k) => ctx[k ? "lineTo" : "moveTo"](x, y));
    ctx.stroke();
  }
  ctx.restore();
}
function readColors(canvas) {
  const cs = getComputedStyle(canvas),
    get = name => cs.getPropertyValue(name).trim();
  return {
    face: get("--wire-accent") || get("--accent") || "#7fdcff",
    cut: get("--bg-0") || "#05070d"
  };
}
function Firstmate({
  state = "idle",
  size = 280,
  level = 0,
  style
}) {
  const ref = React.useRef(null);
  const live = React.useRef({
    state,
    level
  });
  live.current = {
    state,
    level
  };
  const redraw = React.useRef(null);
  const [still, setStill] = React.useState(() => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  React.useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)"),
      on = () => setStill(query.matches);
    query.addEventListener("change", on);
    return () => query.removeEventListener("change", on);
  }, []);
  React.useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext("2d"),
      dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    let colors = readColors(canvas),
      lastRead = 0,
      last = performance.now(),
      raf = 0;
    const cur = {
        scale: 1,
        lid: 0,
        wide: 1,
        gaze: 0
      },
      shown = {
        x: 0,
        sx: 1,
        sy: 1
      },
      calm = {
        corner: 0,
        side: 0,
        gate: 0,
        since: 0,
        was: false
      };
    function paint(now, frozen) {
      if (frozen || now - lastRead > 400) {
        colors = readColors(canvas);
        lastRead = now;
      } // re-read the theme so a live switch re-paints
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const {
          state: mode,
          level: voice
        } = live.current,
        listening = mode === "listening",
        goal = TARGETS[mode] || TARGETS.idle;
      const ease = frozen ? 1 : Math.min(dt * 10, 1),
        settle = frozen ? 1 : Math.min(dt / 0.14, 1);
      cur.scale += ((frozen ? 1 : goal.scale) - cur.scale) * ease;
      cur.lid += (goal.lid - cur.lid) * ease;
      cur.wide += (goal.wide - cur.wide) * ease;
      cur.gaze += (goal.gaze - cur.gaze) * ease;
      // The move: idle breathes, working scans, and a still frame stands at rest.
      const seconds = now / 1000,
        cycle = period => Math.cos(2 * Math.PI * seconds / period);
      let x = 0,
        sx = 1,
        sy = 1;
      if (!frozen && mode === "idle") {
        const breath = 0.5 - 0.5 * cycle(MOVE.breatheS);
        sx = 1 + MOVE.breathe.sx * breath;
        sy = 1 - MOVE.breathe.sy * breath;
      }
      if (!frozen && (mode === "working" || mode === "thinking")) x = -MOVE.sway * cycle(MOVE.scanS);
      shown.x += (x - shown.x) * settle;
      shown.sx += (sx - shown.sx) * settle;
      shown.sy += (sy - shown.sy) * settle;
      // A blink every few seconds, never while listening.
      const into = seconds % MOVE.blinkS * 1000 / MOVE.blinkMs,
        blink = frozen || listening || into > 1 ? 0 : Math.sin(Math.PI * into);
      const eye = eyeShape(Math.max(cur.lid, blink), cur.wide);
      // The frame holds still; only its light moves. It rises and falls at bounded rates, so nothing flashes, and breathes once every six seconds, the sides after the corners.
      calm.gate += ((listening ? 1 : 0) - calm.gate) * (frozen ? 1 : Math.min(dt * 4, 1));
      if (listening && !calm.was) calm.since = now;
      calm.was = listening;
      const ceiling = CALM.breathMax + CALM.levelLift * Math.max(0, Math.min(1, voice || 0)),
        since = (now - calm.since) / 1000;
      const breath = seconds => listening ? ceiling * (0.5 - 0.5 * Math.cos(seconds / CALM.breathS * 2 * Math.PI)) : 0;
      const fade = (from, to) => from + Math.max(-dt / CALM.fall, Math.min(dt / CALM.rise, to - from));
      if (frozen) {
        calm.corner = calm.side = listening ? CALM.still : 0;
      } else {
        calm.corner = fade(calm.corner, breath(since));
        calm.side = fade(calm.side, breath(Math.max(0, since - CALM.lagS)));
      }
      const lit = light => Math.min(1, light * calm.gate * CALM.gain);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      if (lit(calm.corner) >= 0.02 || lit(calm.side) >= 0.02) drawFrame(ctx, size, dpr, frozen ? FRAME.center.still : FRAME.center.listening, lit(calm.corner), lit(calm.side), colors.face); // behind the tiger, never over its face
      const body = {
        x: shown.x,
        y: cur.gaze * LOOK.slideY * LOOK.gain,
        sx: shown.sx * cur.scale,
        sy: shown.sy * cur.scale
      };
      drawTiger(ctx, {
        cx: size / 2,
        cy: size / 2,
        width: size * FACE_SHARE,
        body,
        eye,
        lookY: cur.gaze,
        face: colors.face,
        cut: colors.cut
      });
    }
    let stop;
    if (still) {
      // reduced motion: one still frame, drawn again when the state, the size or the theme changes
      const again = () => paint(performance.now(), true);
      again();
      redraw.current = again;
      const watch = new MutationObserver(again);
      watch.observe(document.documentElement, {
        attributes: true,
        subtree: true,
        attributeFilter: ["data-theme"]
      });
      stop = () => watch.disconnect();
    } else {
      const tick = now => {
        paint(now, false);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      stop = () => cancelAnimationFrame(raf);
    }
    return () => {
      redraw.current = null;
      stop();
    };
  }, [size, still]);
  React.useEffect(() => {
    if (redraw.current) redraw.current();
  }, [state, level, size, still]);
  return /*#__PURE__*/React.createElement("canvas", {
    ref: ref,
    "aria-label": "First mate — " + state,
    style: {
      width: size,
      height: size,
      display: "block",
      ...style
    }
  });
}
Object.assign(__ds_scope, { Firstmate });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/mate/Firstmate.jsx", error: String((e && e.message) || e) }); }

// components/quota/SlotBadge.jsx
try { (() => {
const slotMeta = {
  high: {
    label: "High",
    color: "var(--bucket-high)"
  },
  medium: {
    label: "Med",
    color: "var(--bucket-medium)"
  },
  low: {
    label: "Low",
    color: "var(--bucket-low)"
  }
};
function SlotBadge({
  slot = "medium",
  style
}) {
  const b = slotMeta[bucket] || bucketMeta.medium;
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      fontFamily: "var(--font-mono)",
      fontSize: "var(--text-xs)",
      fontWeight: 500,
      letterSpacing: "var(--tracking-label)",
      textTransform: "uppercase",
      color: b.color,
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-flex",
      gap: 2,
      alignItems: "flex-end"
    }
  }, [0, 1, 2].map(i => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      width: 3,
      height: 4 + i * 2,
      borderRadius: 1,
      background: i < (slot === "high" ? 3 : slot === "medium" ? 2 : 1) ? b.color : "var(--bg-3)"
    }
  }))), b.label);
}
Object.assign(__ds_scope, { SlotBadge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/quota/SlotBadge.jsx", error: String((e && e.message) || e) }); }

// components/quota/QuotaMeter.jsx
try { (() => {
const paceColors = {
  ahead: "var(--ok)",
  on_pace: "var(--accent)",
  behind: "var(--warn)",
  unknown: "var(--idle)"
};
const paceLabels = {
  ahead: "ahead",
  on_pace: "on pace",
  behind: "behind",
  unknown: "—"
};
function QuotaMeter({
  label,
  percentRemaining,
  pace = "unknown",
  resetText,
  style
}) {
  const known = typeof percentRemaining === "number";
  const low = known && percentRemaining <= 10;
  const color = low ? "var(--danger)" : paceColors[pace] || paceColors.unknown;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "baseline",
      justifyContent: "space-between",
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--text-xs)",
      fontWeight: 500,
      letterSpacing: "var(--tracking-label)",
      textTransform: "uppercase",
      color: "var(--fg-3)"
    }
  }, label), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--text-sm)",
      color: "var(--fg-2)",
      whiteSpace: "nowrap"
    }
  }, known ? /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--fg-1)"
    }
  }, Math.round(percentRemaining), "% left") : "no data", known && /*#__PURE__*/React.createElement("span", null, " \xB7 ", /*#__PURE__*/React.createElement("span", {
    style: {
      color
    }
  }, low ? "low" : paceLabels[pace])), resetText && /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--fg-3)"
    }
  }, " \xB7 ", resetText))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 3,
      borderRadius: 2,
      background: "var(--bg-3)",
      overflow: "hidden"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: "100%",
      width: (known ? percentRemaining : 0) + "%",
      background: color,
      borderRadius: 2,
      transition: "width var(--dur-slow) var(--ease-drift)"
    }
  })));
}
Object.assign(__ds_scope, { QuotaMeter });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/quota/QuotaMeter.jsx", error: String((e && e.message) || e) }); }

// components/quota/SubscriptionCard.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function SubscriptionCard({
  provider,
  plan,
  account,
  status = "fresh",
  windows = [],
  models = [],
  width = 340,
  style
}) {
  const stateTone = status === "fresh" ? "ok" : status === "stale" ? "warn" : "danger";
  const stateLabel = status === "fresh" ? "live" : status === "stale" ? "stale" : status.replace("_", " ");
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width,
      boxSizing: "border-box",
      background: "var(--surface-card)",
      border: "1px solid var(--line-1)",
      borderRadius: "var(--radius-l)",
      boxShadow: "var(--shadow-2)",
      padding: "18px 20px",
      display: "flex",
      flexDirection: "column",
      gap: 14,
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 2,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--text-md)",
      fontWeight: 600,
      color: "var(--fg-1)"
    }
  }, provider), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--text-xs)",
      color: "var(--fg-3)",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap"
    }
  }, plan, account ? " · " + account : "")), /*#__PURE__*/React.createElement(__ds_scope.Badge, {
    tone: stateTone,
    dot: true,
    mono: true
  }, stateLabel)), windows.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 10
    }
  }, windows.map((w, i) => /*#__PURE__*/React.createElement(__ds_scope.QuotaMeter, _extends({
    key: i
  }, w)))), models.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      borderTop: "1px solid var(--line-1)",
      paddingTop: 12
    }
  }, models.map((m, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--text-sm)",
      color: m.override ? "var(--accent)" : "var(--fg-2)"
    }
  }, m.label, m.override ? " ✱" : ""), /*#__PURE__*/React.createElement(__ds_scope.SlotBadge, {
    slot: m.slot
  })))));
}
Object.assign(__ds_scope, { SubscriptionCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/quota/SubscriptionCard.jsx", error: String((e && e.message) || e) }); }

// components/voice/VoiceInput.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const vicoS = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
const VIco = {
  x: /*#__PURE__*/React.createElement("svg", _extends({
    width: "16",
    height: "16",
    viewBox: "0 0 24 24"
  }, vicoS), /*#__PURE__*/React.createElement("path", {
    d: "M18 6 6 18M6 6l12 12"
  })),
  check: /*#__PURE__*/React.createElement("svg", _extends({
    width: "16",
    height: "16",
    viewBox: "0 0 24 24"
  }, vicoS), /*#__PURE__*/React.createElement("path", {
    d: "M20 6 9 17l-5-5"
  })),
  up: /*#__PURE__*/React.createElement("svg", _extends({
    width: "16",
    height: "16",
    viewBox: "0 0 24 24"
  }, vicoS), /*#__PURE__*/React.createElement("path", {
    d: "m5 12 7-7 7 7M12 19V5"
  }))
};
function Waveform({
  level = 0.6,
  height = 28
}) {
  const ref = React.useRef(null);
  const levelRef = React.useRef(level);
  levelRef.current = level;
  React.useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    let raf,
      w = 0,
      accent = "#7fdcff",
      lastRead = 0;
    function frame(now) {
      if (now - lastRead > 400) {
        accent = (getComputedStyle(canvas).getPropertyValue("--accent") || accent).trim();
        lastRead = now;
      }
      const cw = canvas.clientWidth;
      if (cw !== w) {
        w = cw;
        canvas.width = w * dpr;
        canvas.height = height * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, height);
      const n = Math.floor(w / 5);
      ctx.fillStyle = accent;
      for (let i = 0; i < n; i++) {
        const ph = now / 180 + i * 0.9;
        const env = Math.exp(-Math.pow((i - n / 2) / (n / 2.6), 2)); // taper at both ends
        const h = Math.max(2, (Math.sin(ph) * 0.5 + 0.5) * (0.3 + 0.7 * levelRef.current) * height * env);
        ctx.globalAlpha = 0.4 + 0.6 * env;
        ctx.fillRect(i * 5, (height - h) / 2, 2.5, h);
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [height]);
  return /*#__PURE__*/React.createElement("canvas", {
    ref: ref,
    style: {
      width: "100%",
      height,
      display: "block"
    }
  });
}
function VoiceInput({
  mode = "idle",
  keybindHint = "type, or press/hold right ⌥ to talk",
  value,
  onChange,
  level = 0.6,
  onActivate,
  onAbandon,
  onAccept,
  onSubmit,
  onFocusChange,
  onKeystroke,
  width = 560,
  style
}) {
  const [focus, setFocus] = React.useState(false);
  const shell = {
    display: "flex",
    alignItems: "center",
    gap: 10,
    width,
    boxSizing: "border-box",
    height: 52,
    padding: "0 10px",
    borderRadius: "var(--radius-pill)",
    background: "var(--surface-input)",
    border: "1px solid " + (mode === "recording" ? "var(--line-2)" : focus ? "var(--line-2)" : "var(--line-1)"),
    boxShadow: mode === "recording" ? "var(--glow-accent)" : focus ? "var(--focus-ring)" : "var(--shadow-1)",
    transition: "border-color var(--dur-med) var(--ease-out),box-shadow var(--dur-med) var(--ease-out)",
    ...style
  };
  if (mode === "recording") {
    return /*#__PURE__*/React.createElement("div", {
      style: shell
    }, /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
      label: "Abandon",
      tone: "danger",
      onClick: onAbandon
    }, VIco.x), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement(Waveform, {
      level: level
    })), /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
      label: "Accept",
      tone: "ok",
      onClick: onAccept
    }, VIco.check), /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
      label: "Submit",
      tone: "accent",
      onClick: onSubmit,
      style: {
        background: "var(--accent-dim)"
      }
    }, VIco.up));
  }
  // Plain click focuses the input for typing; voice activation is keybind-only (onActivate is wired by the host to the key, not to click).
  return /*#__PURE__*/React.createElement("div", {
    style: shell
  }, /*#__PURE__*/React.createElement("input", {
    value: value,
    onChange: onChange,
    onFocus: () => {
      setFocus(true);
      onFocusChange && onFocusChange(true);
    },
    onBlur: () => {
      setFocus(false);
      onFocusChange && onFocusChange(false);
    },
    onKeyDown: e => {
      if (e.key === "Enter" && value && onSubmit) {
        onSubmit();
        return;
      }
      onKeystroke && onKeystroke();
    },
    placeholder: keybindHint,
    style: {
      flex: 1,
      minWidth: 0,
      background: "transparent",
      border: "none",
      outline: "none",
      fontFamily: "var(--font-ui)",
      fontSize: "var(--text-md)",
      color: "var(--fg-1)",
      padding: "0 8px",
      textAlign: value ? "left" : "center"
    }
  }), value ? /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
    label: "Submit",
    tone: "accent",
    onClick: onSubmit,
    style: {
      background: "var(--accent-dim)"
    }
  }, VIco.up) : null);
}
Object.assign(__ds_scope, { VoiceInput });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/voice/VoiceInput.jsx", error: String((e && e.message) || e) }); }

// ui_kits/firstmate/AppShell.jsx
try { (() => {
function _extends() {
  return _extends = Object.assign ? Object.assign.bind() : function (n) {
    for (var e = 1; e < arguments.length; e++) {
      var t = arguments[e];
      for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]);
    }
    return n;
  }, _extends.apply(null, arguments);
}
const NS = window.InfinitaryDesignSystem_94f559;
const {
  Firstmate,
  Crewmate,
  CrewStrip,
  ActivityFeed,
  VoiceInput,
  ResponseCard,
  CardStack,
  Button,
  IconButton,
  Badge,
  Switch,
  QuotaMeter,
  SubscriptionCard,
  MachineRow,
  Input,
  KeyCap
} = NS;
const appIcoS = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
const AppIco = {
  gear: /*#__PURE__*/React.createElement("svg", _extends({
    width: "16",
    height: "16",
    viewBox: "0 0 24 24"
  }, appIcoS), /*#__PURE__*/React.createElement("path", {
    d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "3"
  })),
  back: /*#__PURE__*/React.createElement("svg", _extends({
    width: "16",
    height: "16",
    viewBox: "0 0 24 24"
  }, appIcoS), /*#__PURE__*/React.createElement("path", {
    d: "m15 18-6-6 6-6"
  })),
  sun: /*#__PURE__*/React.createElement("svg", _extends({
    width: "15",
    height: "15",
    viewBox: "0 0 24 24"
  }, appIcoS), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "4"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
  }))
};
const DEMO_CARDS = [{
  kind: "decision",
  title: "Two ways to fix the flaky test",
  meta: "just now · crewmate 4",
  body: "The retry helper races a 50ms timer. Awaiting the job queue removes the race entirely; mocking the clock is faster but leaves the race in production code.",
  actions: ["Mock the clock", "Await the queue"]
}, {
  kind: "note",
  title: "Refactor finished",
  meta: "2m ago · atlas",
  body: "14 files changed, tests green. Two snapshots updated; nothing else moved.",
  actions: []
}, {
  kind: "attention",
  title: "Claude (Personal) needs you to sign in again.",
  meta: "claude",
  body: "Your first mate cannot use this subscription until you sign in again.",
  actions: ["Sign in"]
}];
const now = Date.now();
const DEMO_EVENTS = [{
  time: now - 1140000,
  kind: "spawn",
  text: "crewmate spawned — refactor auth middleware"
}, {
  time: now - 960000,
  kind: "report",
  text: "auth tests green on atlas"
}, {
  time: now - 840000,
  kind: "done",
  text: "crewmate decommissioned — auth middleware landed"
}, {
  time: now - 720000,
  kind: "report",
  text: "test matrix green across 3 machines"
}, {
  time: now - 540000,
  kind: "done",
  text: "crewmate decommissioned — lint sweep complete"
}, {
  time: now - 420000,
  kind: "spawn",
  text: "crewmate spawned — typecheck the settings tree"
}, {
  time: now - 300000,
  kind: "report",
  text: "no new type errors"
}, {
  time: now - 180000,
  kind: "spawn",
  text: "crewmate spawned — investigate flaky CI job"
}, {
  time: now - 120000,
  kind: "report",
  text: "flake isolated to retry helper"
}, {
  time: now - 60000,
  kind: "report",
  text: "found root cause: race in retry helper"
}, {
  time: now - 30000,
  kind: "done",
  text: "crewmate decommissioned — flake fix up for review"
}, {
  time: now,
  kind: "spawn",
  text: "crewmate spawned — widen the home activity feed"
}];
function TopBar({
  view,
  onSettings,
  onBack,
  theme,
  onTheme,
  working
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 52,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 16px",
      WebkitAppRegion: "drag"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10
    }
  }, view === "settings" ? /*#__PURE__*/React.createElement(IconButton, {
    label: "Back",
    onClick: onBack
  }, AppIco.back) : /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--text-sm)",
      fontWeight: 500,
      color: "var(--fg-3)",
      letterSpacing: "var(--tracking-display)"
    }
  }, "Infinitary"), view === "settings" && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--text-base)",
      color: "var(--fg-1)",
      fontWeight: 500
    }
  }, "Settings")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 6
    }
  }, view !== "settings" && /*#__PURE__*/React.createElement(IconButton, {
    label: "Settings",
    onClick: onSettings
  }, AppIco.gear)));
}
function HomeScreen({
  phase,
  setPhase,
  cardIdx,
  setCardIdx,
  dismiss
}) {
  const working = phase === "working" || phase === "thinking";
  const showCards = phase === "working";
  const [typing, setTyping] = React.useState(false);
  const [text, setText] = React.useState("");
  const [kick, setKick] = React.useState(0);
  const listening = phase === "recording" || typing && text.length > 0;
  const card = DEMO_CARDS[cardIdx];
  const timerRef = React.useRef(null);
  React.useEffect(() => () => clearTimeout(timerRef.current), []);
  // The input grows upward from its pinned bottom; its growth is published as --prompt-rise and the
  // Firstmate and the card lift by half of it (components/voice/VoiceInput.prompt.md, "The stage lifts").
  const promptRef = React.useRef(null);
  React.useEffect(() => {
    const el = promptRef.current;
    if (!el) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() => {
      const shell = el.firstElementChild;
      if (!shell) return;
      const rise = Math.max(0, shell.getBoundingClientRect().height - parseFloat(getComputedStyle(shell).minHeight));
      root.style.setProperty("--prompt-rise", rise + "px");
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--prompt-rise");
    };
  }, []);
  const lift = "calc(50% - 60px - var(--prompt-rise, 0px) / 2)";
  const liftEase = "top var(--dur-fast) var(--ease-out)";
  const submit = () => {
    setText("");
    setPhase("thinking");
    setCardIdx(0);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setPhase("working"), 5000);
  };
  // Vertical geometry: the input is pinned by its bottom; the Firstmate layer and card layer lift by half its growth.
  return /*#__PURE__*/React.createElement("div", {
    "data-screen-label": showCards ? "Working" : listening ? "Listening" : "Null state",
    style: {
      position: "absolute",
      inset: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: "50%",
      top: lift,
      transform: "translate(-50%,-50%)",
      opacity: showCards ? 0.45 : 1,
      filter: showCards ? "blur(3px)" : "none",
      transition: "opacity var(--dur-slow) var(--ease-out),filter var(--dur-slow) var(--ease-out)," + liftEase
    }
  }, /*#__PURE__*/React.createElement(Firstmate, {
    state: listening ? "listening" : working ? "working" : "idle",
    size: 300,
    level: phase === "recording" ? 0.6 : 0,
    kick: kick
  })), showCards && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: "50%",
      top: lift,
      transform: "translate(-50%,-50%)",
      transition: liftEase
    }
  }, /*#__PURE__*/React.createElement(CardStack, {
    index: cardIdx,
    count: DEMO_CARDS.length,
    width: 560,
    onPrev: () => setCardIdx(Math.max(0, cardIdx - 1)),
    onNext: () => setCardIdx(Math.min(DEMO_CARDS.length - 1, cardIdx + 1))
  }, /*#__PURE__*/React.createElement(ResponseCard, {
    kind: card.kind,
    title: card.title,
    meta: card.meta,
    onMinimize: dismiss,
    actions: card.actions.length > 0 ? card.actions.map((a, i) => /*#__PURE__*/React.createElement(Button, {
      key: a,
      variant: i === card.actions.length - 1 ? "primary" : "secondary",
      onClick: dismiss
    }, a)) : undefined
  }, card.body))), /*#__PURE__*/React.createElement("div", {
    ref: promptRef,
    style: {
      position: "absolute",
      left: "50%",
      bottom: 96,
      transform: "translateX(-50%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(VoiceInput, {
    mode: phase === "recording" ? "recording" : "idle",
    width: 560,
    level: 0.6,
    value: text,
    onChange: e => setText(e.target.value),
    onFocusChange: setTyping,
    onKeystroke: () => setKick(k => k + 1),
    onAbandon: () => setPhase(working ? "working" : "idle"),
    onAccept: () => setPhase(working ? "working" : "idle"),
    onSubmit: submit
  })));
}
function App() {
  const [theme, setTheme] = React.useState("dark");
  const [view, setView] = React.useState("home");
  const [phase, setPhase] = React.useState("idle");
  const [cardIdx, setCardIdx] = React.useState(0);
  React.useEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);
  React.useEffect(() => {
    const h = e => {
      if (e.key === "Escape" && phase === "recording") {
        setPhase("idle");
        return;
      }
      if (e.key === "Alt" && e.location === 2 && phase !== "recording" && view === "home") {
        e.preventDefault();
        setPhase("recording");
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [phase, view]);
  const working = phase === "working" || phase === "thinking";
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      inset: 0,
      background: "var(--bg-0)",
      overflow: "hidden",
      fontFamily: "var(--font-ui)"
    }
  }, view === "home" && /*#__PURE__*/React.createElement(HomeScreen, {
    phase: phase,
    setPhase: setPhase,
    cardIdx: cardIdx,
    setCardIdx: setCardIdx,
    dismiss: () => setPhase("idle")
  }), view === "settings" && /*#__PURE__*/React.createElement(window.FM_SettingsScreen, {
    theme: theme,
    onTheme: () => setTheme(theme === "dark" ? "light" : "dark")
  }), /*#__PURE__*/React.createElement(TopBar, {
    view: view,
    working: working && view === "home",
    theme: theme,
    onTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
    onSettings: () => setView("settings"),
    onBack: () => setView("home")
  }), view === "home" && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 16,
      bottom: 14,
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      gap: 8
    }
  }, working && ActivityFeed && /*#__PURE__*/React.createElement(ActivityFeed, {
    events: DEMO_EVENTS,
    style: {
      maxWidth: "calc(50vw - 320px)",
      height: "33vh"
    }
  }), /*#__PURE__*/React.createElement(CrewStrip, {
    working: working ? 3 : 0,
    idle: working ? 5 : 8
  })));
}
window.FM_App = App;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/firstmate/AppShell.jsx", error: String((e && e.message) || e) }); }

// ui_kits/firstmate/SettingsScreen.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const NS2 = window.InfinitaryDesignSystem_94f559;
const {
  SubscriptionCard,
  MachineRow,
  Button,
  Input,
  Switch,
  Badge
} = NS2;
const SUBS = [{
  provider: "Claude",
  plan: "Max 20x",
  account: "kun@gmail.com",
  status: "fresh",
  windows: [{
    label: "session",
    percentRemaining: 74,
    pace: "ahead",
    resetText: "resets 3pm"
  }, {
    label: "weekly",
    percentRemaining: 62,
    pace: "on_pace",
    resetText: "resets Fri"
  }, {
    label: "opus weekly",
    percentRemaining: 9,
    pace: "behind",
    resetText: "resets Fri"
  }],
  models: [{
    label: "opus 5",
    bucket: "high",
    override: true
  }, {
    label: "sonnet 5",
    bucket: "medium"
  }, {
    label: "haiku 4.5",
    bucket: "low"
  }]
}, {
  provider: "Codex",
  plan: "Pro",
  account: "kun@gmail.com",
  status: "fresh",
  windows: [{
    label: "5h window",
    percentRemaining: 88,
    pace: "ahead",
    resetText: "resets 9pm"
  }, {
    label: "weekly",
    percentRemaining: 41,
    pace: "on_pace",
    resetText: "resets Sun"
  }],
  models: [{
    label: "gpt-6",
    bucket: "high"
  }, {
    label: "gpt-6-mini",
    bucket: "medium"
  }]
}, {
  provider: "Grok",
  plan: "SuperGrok",
  account: "kun@gmail.com",
  status: "stale",
  windows: [{
    label: "credits",
    percentRemaining: 57,
    pace: "unknown"
  }],
  models: [{
    label: "grok 5",
    bucket: "high"
  }, {
    label: "grok 5 fast",
    bucket: "low"
  }]
}];
const MACHINES = [{
  name: "atlas",
  host: "kun@atlas.local:22",
  specs: "32c · 128 GB · RTX 4090",
  cpu: 42,
  mem: 61,
  tasks: 2
}, {
  name: "sloop",
  host: "kun@10.0.0.7",
  specs: "8c · 16 GB",
  cpu: 88,
  mem: 71,
  tasks: 1
}, {
  name: "dinghy",
  host: "kun@dinghy.tail3f.ts.net",
  specs: "4c · 8 GB",
  status: "offline",
  tasks: 0
}];
function SectionLabel({
  children
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--text-xs)",
      fontWeight: 500,
      letterSpacing: "var(--tracking-label)",
      textTransform: "uppercase",
      color: "var(--fg-3)",
      marginBottom: 14
    }
  }, children);
}
function SettingsScreen({
  theme,
  onTheme
}) {
  const [tab, setTab] = React.useState("general");
  const [routing, setRouting] = React.useState(true);
  const [loginStart, setLoginStart] = React.useState(true);
  const [dock, setDock] = React.useState(false);
  return /*#__PURE__*/React.createElement("div", {
    "data-screen-label": "Settings",
    style: {
      position: "absolute",
      inset: 0,
      paddingTop: 64,
      display: "flex",
      justifyContent: "center",
      overflowY: "auto"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 760,
      padding: "8px 20px 48px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 4,
      marginBottom: 28,
      borderBottom: "1px solid var(--line-1)",
      paddingBottom: 0
    }
  }, [["general", "General"], ["subscriptions", "Subscriptions"], ["machines", "Machines"]].map(([id, label]) => /*#__PURE__*/React.createElement("button", {
    key: id,
    onClick: () => setTab(id),
    style: {
      background: "transparent",
      border: "none",
      cursor: "pointer",
      fontFamily: "var(--font-ui)",
      fontSize: "var(--text-base)",
      fontWeight: 500,
      color: tab === id ? "var(--fg-1)" : "var(--fg-3)",
      padding: "10px 14px",
      borderBottom: tab === id ? "2px solid var(--accent)" : "2px solid transparent",
      marginBottom: -1
    }
  }, label))), tab === "general" && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "General"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "14px 18px",
      background: "var(--bg-1)",
      border: "1px solid var(--line-1)",
      borderRadius: "var(--radius-m)"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--text-base)",
      color: "var(--fg-1)",
      fontWeight: 500
    }
  }, "Dark theme"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--text-sm)",
      color: "var(--fg-3)"
    }
  }, "Deep-space dark, or daylight light.")), /*#__PURE__*/React.createElement(Switch, {
    checked: theme === "dark",
    onChange: onTheme
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "14px 18px",
      background: "var(--bg-1)",
      border: "1px solid var(--line-1)",
      borderRadius: "var(--radius-m)"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--text-base)",
      color: "var(--fg-1)",
      fontWeight: 500
    }
  }, "Start at login"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--text-sm)",
      color: "var(--fg-3)"
    }
  }, "Launch Infinitary when you sign in.")), /*#__PURE__*/React.createElement(Switch, {
    checked: loginStart,
    onChange: setLoginStart
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "14px 18px",
      background: "var(--bg-1)",
      border: "1px solid var(--line-1)",
      borderRadius: "var(--radius-m)"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--text-base)",
      color: "var(--fg-1)",
      fontWeight: 500
    }
  }, "Show in dock"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--text-sm)",
      color: "var(--fg-3)"
    }
  }, "Off keeps Infinitary in the menu bar only.")), /*#__PURE__*/React.createElement(Switch, {
    checked: dock,
    onChange: setDock
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "14px 18px",
      background: "var(--bg-1)",
      border: "1px solid var(--line-1)",
      borderRadius: "var(--radius-m)"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--text-base)",
      color: "var(--fg-1)",
      fontWeight: 500
    }
  }, "Talk keybind"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--text-sm)",
      color: "var(--fg-3)"
    }
  }, "Press/hold to talk from anywhere.")), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm"
  }, "right \u2325")))), tab === "subscriptions" && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement(SectionLabel, null, "AI subscriptions \xB7 quota tracked live"), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm"
  }, "Add subscription")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 16,
      marginBottom: 24
    }
  }, SUBS.map(s => /*#__PURE__*/React.createElement(SubscriptionCard, _extends({
    key: s.provider,
    width: "auto"
  }, s))), /*#__PURE__*/React.createElement("div", {
    style: {
      border: "1px dashed var(--line-2)",
      borderRadius: "var(--radius-l)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: 160,
      color: "var(--fg-3)",
      fontSize: "var(--text-sm)"
    }
  }, "Sign in to add another provider")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "14px 18px",
      background: "var(--bg-1)",
      border: "1px solid var(--line-1)",
      borderRadius: "var(--radius-m)"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--text-base)",
      color: "var(--fg-1)",
      fontWeight: 500
    }
  }, "Dynamic routing"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--text-sm)",
      color: "var(--fg-3)"
    }
  }, "Assign tasks to crewmates by difficulty, bucket and remaining quota. \u2731 overrides always win.")), /*#__PURE__*/React.createElement(Switch, {
    checked: routing,
    onChange: setRouting
  }))), tab === "machines" && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement(SectionLabel, null, "Machine pool \xB7 tasks placed by spec + load"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 220
    }
  }, /*#__PURE__*/React.createElement(Input, {
    placeholder: "user@host",
    mono: true
  })), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm"
  }, "Add machine"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 10
    }
  }, MACHINES.map(m => /*#__PURE__*/React.createElement(MachineRow, _extends({
    key: m.name
  }, m)))))));
}
window.FM_SettingsScreen = SettingsScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/firstmate/SettingsScreen.jsx", error: String((e && e.message) || e) }); }

__ds_ns.CardStack = __ds_scope.CardStack;

__ds_ns.ResponseCard = __ds_scope.ResponseCard;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.KeyCap = __ds_scope.KeyCap;

__ds_ns.Switch = __ds_scope.Switch;

__ds_ns.MachineRow = __ds_scope.MachineRow;

__ds_ns.ActivityFeed = __ds_scope.ActivityFeed;

__ds_ns.CrewStrip = __ds_scope.CrewStrip;

__ds_ns.Crewmate = __ds_scope.Crewmate;

__ds_ns.Firstmate = __ds_scope.Firstmate;

__ds_ns.SlotBadge = __ds_scope.SlotBadge;

__ds_ns.QuotaMeter = __ds_scope.QuotaMeter;

__ds_ns.SubscriptionCard = __ds_scope.SubscriptionCard;

__ds_ns.VoiceInput = __ds_scope.VoiceInput;

})();
