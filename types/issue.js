// Issue Types (for reference / consistency)
export const ISSUE_TYPES = [
  "pothole",
  "water_leakage",
  "sewage",
  "garbage",
  "streetlight",
  "other",
];

export const ISSUE_STATUSES = [
  "submitted",
  "viewed",
  "in_progress",
  "resolved",
];

export const ISSUE_PRIORITIES = [
  "low",
  "medium",
  "high",
  "critical",
];

// Labels
export const issueTypeLabels = {
  pothole: "Pothole",
  water_leakage: "Water Leakage",
  sewage: "Sewage Problem",
  garbage: "Garbage Dump",
  streetlight: "Streetlight Issue",
  other: "Other",
};

export const issueTypeIcons = {
  pothole: "🕳️",
  water_leakage: "💧",
  sewage: "🚰",
  garbage: "🗑️",
  streetlight: "💡",
  other: "📋",
};

export const statusLabels = {
  submitted: "Submitted",
  viewed: "Viewed by Department",
  in_progress: "Work in Progress",
  resolved: "Resolved",
};

// UI helpers
export const statusColors = {
  submitted: "bg-muted text-muted-foreground",
  viewed: "bg-primary/10 text-primary",
  in_progress: "bg-warning/10 text-warning",
  resolved: "bg-success/10 text-success",
};

export const priorityColors = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-primary/10 text-primary",
  high: "bg-warning/10 text-warning",
  critical: "bg-critical/10 text-critical",
};
