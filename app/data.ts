export const modules = [
  "Overview",
  "Finance",
  "Sales",
  "Projects",
  "Inventory",
  "Team",
  "Bill capture",
];
export const titles = [
  "",
  "Transaction",
  "Deal",
  "Project",
  "Product",
  "Employee",
];
export const fields = [
  [],
  ["Counterparty", "Category", "Amount ($)", "Type", "Date"],
  ["Client", "Contact", "Value ($)", "Stage", "Next action"],
  ["Project", "Owner", "Budget ($)", "Status", "Due date"],
  ["Product", "SKU", "Units", "Location", "Reorder at"],
  ["Name", "Role", "Hours / week", "Department", "Email"],
];
export const choices = [
  [],
  ["Income", "Expense"],
  ["Lead", "Proposal", "Negotiation", "Won", "Lost"],
  ["Planned", "Active", "On hold", "Completed"],
  [],
  ["Design", "Engineering", "Operations", "Sales"],
];
export type Row = string[];
export type Data = Row[][];
export const usd = (v: number) =>
  v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
export const date = (days = 0) =>
  new Date(Date.now() + 86400000 * days).toISOString().slice(0, 10);
export function seed(): Data {
  const tx: Row[] = [];
  const incoming = [
    "Stripe",
    "Figma Studio",
    "Linear Labs",
    "Vercel",
    "Northstar",
    "Acme Inc.",
  ];
  const outgoing = [
    "Figma",
    "Amazon Web Services",
    "Notion",
    "Slack",
    "Dropbox",
    "Google Ads",
  ];
  for (let k = 0; k < 360; k++) {
    const j = Math.floor(k / 30);
    const n = k % 6,
      plus = n % 2 === 0;
    const value =
      [8500, 1150, 4800, 3400, 7100, 2150][n] *
      (1 - j * 0.034) *
      (0.94 + 0.38 * Math.sin(k * 12.28) + 0.15 * Math.cos(k * 0.7));
    tx.push([
      plus
        ? incoming[(k + Math.floor(k / 6)) % 6]
        : outgoing[(k - 1 + Math.floor(k / 6)) % 6],
      plus ? "Client payment" : n === 3 ? "Infrastructure" : "Software",
      String(Math.round(value)),
      plus ? "Income" : "Expense",
      date(-k),
    ]);
  }
  tx[1][2] = "240";
  tx[3][2] = "6820";
  return [
    [],
    tx,
    [
      ["Northstar", "Maya Patel", "18500", "Proposal", "Send estimate"],
      ["Goodform", "Jay Lee", "9200", "Lead", "Book discovery call"],
      ["Studio K", "Alex Chen", "34000", "Negotiation", "Review contract"],
      ["Orbit", "Lena Wu", "5600", "Won", "Kickoff meeting"],
    ],
    [
      ["Brand refresh", "Ava Brooks", "12400", "Active", date(6)],
      ["Mobile app", "Noah Park", "28000", "Active", date(14)],
      ["Spring campaign", "Mia Ellis", "7200", "Planned", date(23)],
    ],
    [
      ["Studio display", "SD-002", "3", "Studio", "5"],
      ["USB-C hub", "HC-111", "42", "Warehouse", "10"],
      ["Wireless keyboard", "KB-100", "16", "Studio", "6"],
    ],
    [
      ["Ava Brooks", "Art director", "40", "Design", "ava@forma.example"],
      ["Noah Park", "Developer", "40", "Engineering", "noah@forma.example"],
      ["Mia Ellis", "Coordinator", "32", "Operations", "mia@forma.example"],
      ["Leo Hall", "Account manager", "40", "Sales", "leo@forma.example"],
    ],
  ];
}
export const total = (rows: Row[], type?: string) =>
  rows.reduce((a, r) => a + (!type || r[3] === type ? Number(r[2]) : 0), 0);
export const net = (rows: Row[]) =>
  total(rows, "Income") - total(rows, "Expense");
export function period(rows: Row[], days: number, offset = 0) {
  const start = date(-offset - days),
    end = date(-offset);
  return rows.filter((r) => r[4] > start && r[4] <= end);
}
// Fit a least-squares line to 12 weekly net flows and integrate the next 30 days.
export function forecast(rows: Row[]) {
  const samples = Array.from({ length: 12 }, (_, i) =>
    net(period(rows, 7, (11 - i) * 7)),
  );
  const mean = samples.reduce((a, b) => a + b, 0) / 12;
  const slope =
    samples.reduce((a, b, i) => a + (i - 5.5) * (b - mean), 0) /
    samples.reduce((a, _, i) => a + (i - 5.5) ** 2, 0);
  return Array.from(
    { length: 30 },
    (_, i) => (mean + slope * (6.5 + Math.floor(i / 7))) / 7,
  ).reduce((a, b) => a + b, 0);
}
