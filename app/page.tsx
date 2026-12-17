"use client";
import { useState, useEffect } from "react";
import {
  Search,
  Bell,
  Plus,
  ChevronDown,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight as Out,
  Sparkles,
  ChevronRight,
  TriangleAlert,
  Box,
  FileScan,
  Download,
  X,
  Trash2,
  Menu,
  ChartNoAxesCombined,
  BriefcaseBusiness,
  Users,
  Package,
  FolderKanban,
  Receipt,
  RotateCcw,
} from "lucide-react";
import Bills from "./Bills";
import { Invoice, complete, examples } from "./capture";
import {
  forecast,
  modules,
  titles,
  fields,
  choices,
  Row,
  Data,
  date,
  period,
  total,
  net,
  usd,
  seed,
} from "./data";
import { Curve, Chart } from "./Chart";
const key = "forma-workspace";
const icons = [
  ChartNoAxesCombined,
  Receipt,
  BriefcaseBusiness,
  FolderKanban,
  Package,
  Users,
  FileScan,
];
export default function Home() {
  const [data, update] = useState<Data>([]),
    [tab, setTab] = useState(0),
    [days, setDays] = useState(30),
    [panel, modal] = useState(""),
    [query, search] = useState(""),
    [filter, filterBy] = useState(""),
    [item, select] = useState<Row>(),
    [group, setGroup] = useState(1),
    [bills, setBills] = useState<Invoice[]>([]);
  function go(i: number) {
    setTab(i);
    search("");
    filterBy("");
    modal("");
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    update(JSON.parse(localStorage.getItem(key) || "null") || seed());
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") modal("");
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        modal("Search");
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, []);
  useEffect(() => {
    if (tab === 6) return;
    const refresh = () => {
      const rows: Invoice[] =
        JSON.parse(localStorage.getItem("forma-capture") || "null") ||
        examples(Date.now());
      const next = rows.map((i) => complete(i, Date.now()));
      localStorage.setItem("forma-capture", JSON.stringify(next));
      setBills(next);
    };
    refresh();
    const timer = setInterval(refresh, 4000);
    return () => clearInterval(timer);
  }, [tab]);
  if (!data.length) return null;
  const tx = data[1],
    cur = period(tx, days),
    prev = period(tx, days, days);
  const balance = 42000 + net(tx);
  const metrics = (r: Row[], cash: number) => [
    cash,
    total(r, "Income"),
    total(r, "Expense"),
    net(r),
  ];
  const values = metrics(cur, balance),
    prior = metrics(prev, balance - net(cur));
  const low = data[4].filter((r) => +r[2] <= +r[4]);
  const expenses = cur
    .filter((r) => r[3] === "Expense")
    .sort((a, b) => +b[2] - +a[2]);
  const large = expenses.filter(
    (r) => +r[2] > (values[2] / expenses.length) * 2,
  );
  const pending = bills.filter((i) => i.bill && !i.approved);
  const pipeline = total(
    data[2].filter((r) => !["Won", "Lost"].includes(r[3])),
  );
  const insights = [
    {
      icon: TrendingUp,
      title: "Cash flow forecast",
      text:
        "Projected balance of " +
        usd(Math.round(balance + forecast(tx))) +
        " in 30 days.",
      detail:
        "Starting with " +
        usd(balance) +
        ", a linear model fitted to the last 12 weeks of net cash flow estimates a change of " +
        usd(forecast(tx)) +
        " over 30 days. Unpaid bills and open deals are excluded.",
      action: "View transactions",
      run: () => go(1),
    },
    {
      icon: TriangleAlert,
      title: large.length ? "Unusual spending" : "Spending looks steady",
      text: large.length
        ? large[0][0] +
          " charge of " +
          usd(+large[0][2]) +
          ", above the usual range."
        : "No expense exceeded twice the average.",
      detail:
        "Expenses above twice your " +
        days +
        "-day average of " +
        usd(values[2] / (expenses.length || 1)) +
        " are flagged. " +
        large.map((r) => r[0] + " · " + usd(+r[2])).join(", "),
      action: large.length ? "Review largest expense" : "View finance",
      run: () => (large.length ? edit(1, large[0]) : go(1)),
    },
    {
      icon: FileScan,
      title: "Bill approvals",
      text: pending.length + " draft bills awaiting review.",
      detail: pending.length
        ? "Drafts total " +
          usd(pending.reduce((s, i) => s + Number(i.bill!.total), 0)) +
          ". Review vendor matches and amounts before approval."
        : "Upload an invoice or try a sample to prepare a draft.",
      action: "Open bill capture",
      run: () => go(6),
    },
    {
      icon: Box,
      title: "Stock levels",
      text: low.length + " products at or below reorder level.",
      detail:
        low.map((r) => r[0] + " · " + r[2] + " remaining").join(", ") ||
        "All items are above reorder levels.",
      action: "View inventory",
      run: () => go(4),
    },
  ];
  function edit(i: number, r?: Row) {
    setGroup(i);
    select(r);
    modal("Edit");
  }
  function save(r?: Row) {
    const copy = [...data];
    copy[group] = data[group].filter((a) => a !== item);
    if (r) copy[group].unshift(r);
    copy[1].sort((a, b) => b[4].localeCompare(a[4]));
    localStorage.setItem(key, JSON.stringify(copy));
    update(copy);
    go(group);
  }
  const matches = (r: Row) =>
    r.join(" ").toLowerCase().includes(query.toLowerCase());
  const list =
    tab && tab !== 6
      ? data[tab].filter((r) => matches(r) && (!filter || r[3] === filter))
      : tx.slice(0, 6);
  function download() {
    const csv = [fields[tab || 1], ...(tab ? list : cur)]
      .map((r) =>
        r
          .map(
            (v) =>
              '"' + v.replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"',
          )
          .join(","),
      )
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = modules[tab] + ".csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  const insight = insights.find((a) => a.title === panel);
  return (
    <>
      <header className="top">
        <div className="wrap">
          <button className="brand" onClick={() => go(0)}>
            <svg width="33" height="34" viewBox="0 0 34 34" fill="#6b4bed">
              <path d="M1 10 7 1h27l-6 9zm0 12 6-9h20l-6 9zm0 12 6-9h13l-6 9z" />
            </svg>
            Forma
          </button>
          <nav>
            {modules.slice(0, 6).map((m, i) => (
              <button
                key={m}
                className={(tab === 6 ? 1 : tab) === i ? "on" : ""}
                onClick={() => go(i)}
              >
                {m}
              </button>
            ))}
          </nav>
          <div className="tools">
            <button aria-label="Search" onClick={() => modal("Search")}>
              <Search />
            </button>
            <button
              aria-label="Notifications"
              onClick={() => modal("Notifications")}
            >
              <Bell />
              {pending.length + low.length + large.length > 0 && <i />}
            </button>
            <button
              className="avatar"
              aria-label="Profile"
              onClick={() => modal("Profile")}
            >
              JD
            </button>
            <button
              className="mobile"
              aria-label="Navigation"
              onClick={() => modal("Navigation")}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {tab === 6 ? (
        <>
          <div className="wrap back">
            <button onClick={() => go(1)}>← Finance</button>
          </div>
          <Bills />
        </>
      ) : (
        <main className="wrap workspace">
          <div className="heading">
            <div>
              <h1>{tab ? modules[tab] : "Business overview"}</h1>
              <p>
                {
                  [
                    "Welcome back, Jordan. Here’s how your business is doing.",
                    usd(balance) +
                      " cash balance · " +
                      pending.length +
                      " bills to review",
                    usd(pipeline) + " open pipeline",
                    data[3].filter((r) => r[3] === "Active").length +
                      " active projects",
                    low.length + " products need restocking",
                    data[5].length +
                      " employees · " +
                      total(data[5]) +
                      " hours per week",
                  ][tab]
                }
              </p>
            </div>
            <div className="controls">
              {!tab && (
                <label className="btn">
                  <CalendarDays />
                  Last {days} days
                  <ChevronDown />
                  <select
                    aria-label="Overview period"
                    value={days}
                    onChange={(e) => setDays(+e.target.value)}
                  >
                    {[7, 30, 90].map((n) => (
                      <option key={n} value={n}>
                        Last {n} days
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {tab === 1 && (
                <button className="btn" onClick={() => go(6)}>
                  <FileScan />
                  Bill capture
                </button>
              )}
              <button className="btn" onClick={download}>
                <Download />
                Export
              </button>
              <button
                className="btn primary"
                onClick={() => (tab ? edit(tab) : modal("Quick add"))}
              >
                <Plus />
                {tab ? "New " + titles[tab].toLowerCase() : "Quick add"}
                {!tab && <ChevronDown />}
              </button>
            </div>
          </div>
          {!tab && (
            <>
              <div className="metrics">
                {[
                  "Cash balance",
                  "Total revenue",
                  "Total expenses",
                  "Net profit",
                ].map((label, i) => {
                  const Icon = [Wallet, ArrowDownLeft, Out, TrendingUp][i],
                    color = ["#7453f4", "#12b78a", "#f68c43", "#4784f9"][i];
                  const delta =
                    ((values[i] - prior[i]) / Math.abs(prior[i] || 1)) * 100;
                  const arr = Array.from({ length: 14 }, (_, j) => {
                    const d = Math.floor(((13 - j) * days) / 14);
                    const r = period(tx, Math.max(3, Math.floor(days / 6)), d);
                    return metrics(r, balance - net(period(tx, d)))[i];
                  });
                  const min = Math.min(...arr),
                    range = Math.max(...arr) - min || 1;
                  return (
                    <button
                      className="card metric"
                      key={i}
                      onClick={() => {
                        go(1);
                        filterBy(["", "Income", "Expense", ""][i]);
                      }}
                    >
                      <div>
                        <b style={{ color, background: color + "18" }}>
                          <Icon />
                        </b>
                        {label}
                      </div>
                      <strong>{usd(values[i])}</strong>
                      <div className="trend">
                        <span
                          className={delta < 0 !== (i === 2) ? "negative" : ""}
                        >
                          {delta < 0 ? <ArrowDownRight /> : <ArrowUpRight />}
                          {Math.abs(delta).toFixed(1)}%
                        </span>{" "}
                        vs prior period
                      </div>
                      <svg className="spark" viewBox="0 0 100 42">
                        <Curve
                          id={"m" + i}
                          color={color}
                          values={arr.map((a) => a - min + range * 0.1)}
                          max={range * 1.2}
                          width={100}
                          height={42}
                        />
                      </svg>
                    </button>
                  );
                })}
              </div>
              <div className="dashboard">
                <Chart rows={tx} />
                <article className="insights">
                  <div className="flex">
                    <h2>
                      <Sparkles />
                      Smart insights
                    </h2>
                    <button onClick={() => modal("Notifications")}>
                      View all <ChevronRight />
                    </button>
                  </div>
                  {insights
                    .slice(0, 3)
                    .map(({ icon: Icon, title, text }, i) => (
                      <button
                        className={"insight tone" + i}
                        key={title}
                        onClick={() => modal(title)}
                      >
                        <b>
                          <Icon />
                        </b>
                        <div>
                          {title}
                          <p>{text}</p>
                        </div>
                        <ChevronRight />
                      </button>
                    ))}
                </article>
              </div>
            </>
          )}
          <div className={tab ? "" : "dashboard"}>
            <article className="records">
              <div className="flex">
                <h2>
                  {tab
                    ? [
                        "",
                        "Transactions",
                        "Deals",
                        "Projects",
                        "Stock",
                        "Directory",
                      ][tab]
                    : "Recent transactions"}
                </h2>
                {!tab ? (
                  <button onClick={() => go(1)}>
                    View all <ChevronRight />
                  </button>
                ) : (
                  <div className="filters">
                    <input
                      type="search"
                      placeholder="Search..."
                      value={query}
                      onChange={(e) => search(e.target.value)}
                    />
                    {choices[tab].length > 0 && (
                      <select
                        aria-label="Filter"
                        value={filter}
                        onChange={(e) => filterBy(e.target.value)}
                      >
                        <option value="">All</option>
                        {choices[tab].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    )}
                  </div>
                )}
              </div>
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      {(tab
                        ? fields[tab]
                        : ["Transaction", "Category", "Date", "Amount"]
                      ).map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((r, i) => (
                      <tr key={i} onClick={() => edit(tab || 1, r)}>
                        {(tab ? [0, 1, 2, 3, 4] : [0, 1, 4, 2]).map((j) => (
                          <td key={j}>
                            {j === 0 ? (
                              <button>
                                <b className={"symbol s" + (i % 5)}>
                                  {r[0].slice(0, 1)}
                                </b>
                                {r[0]}
                              </button>
                            ) : j === 2 && tab < 4 ? (
                              <strong
                                className={
                                  tab < 2 && r[3] === "Income" ? "green" : ""
                                }
                              >
                                {tab < 2 ? (r[3] === "Income" ? "+" : "−") : ""}
                                {usd(+r[j])}
                              </strong>
                            ) : j === 3 ? (
                              <span className="tag">{r[j]}</span>
                            ) : j === 4 && tab === 4 && +r[2] <= +r[4] ? (
                              r[j] + " · Low stock"
                            ) : (
                              r[j]
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!list.length && <p className="empty">No matching records</p>}
            </article>
            {!tab && (
              <article className="projects">
                <div className="flex">
                  <h2>Sales pipeline</h2>
                  <button onClick={() => go(2)}>
                    View all <ChevronRight />
                  </button>
                </div>
                <strong>{usd(pipeline)}</strong>
                <p>Open deal value</p>
                <div className="segments">
                  {choices[2].slice(0, 3).map((s, i) => (
                    <div
                      key={s}
                      className={"s" + i}
                      style={{
                        width:
                          (100 * total(data[2], s)) / (pipeline || 1) + "%",
                      }}
                    />
                  ))}
                </div>
                {choices[2].slice(0, 3).map((s, i) => (
                  <div className="stage" key={s}>
                    <i className={"s" + i} />
                    {s}
                    <b>{usd(total(data[2], s))}</b>
                  </div>
                ))}
              </article>
            )}
          </div>
        </main>
      )}
      {panel && (
        <div
          className="shade"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) modal("");
          }}
        >
          <section className="dialog" role="dialog" aria-modal="true">
            <div className="flex">
              <h2>
                {panel === "Edit"
                  ? (item ? "Edit " : "New ") + titles[group].toLowerCase()
                  : panel}
              </h2>
              <button aria-label="Close" onClick={() => modal("")}>
                <X />
              </button>
            </div>
            {panel === "Edit" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const r = Array.from(
                    new FormData(e.currentTarget).values(),
                    (v) => String(v).trim(),
                  );
                  if (r.every(Boolean)) save(r);
                  else alert("Complete each field.");
                }}
              >
                {fields[group].map((f, j) => {
                  const numeric = j === 2 || (group === 4 && j === 4),
                    day = j === 4 && [1, 3].includes(group);
                  return (
                    <label key={f}>
                      {f}
                      {j === 3 && choices[group].length ? (
                        <select name={f} defaultValue={item?.[j]}>
                          {choices[group].map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          required
                          name={f}
                          type={
                            numeric
                              ? "number"
                              : day
                                ? "date"
                                : f === "Email"
                                  ? "email"
                                  : "text"
                          }
                          min={numeric ? 0 : undefined}
                          max={day && group === 1 ? date() : undefined}
                          step={group === 4 ? 1 : 0.01}
                          defaultValue={item?.[j] ?? (day ? date() : "")}
                        />
                      )}
                    </label>
                  );
                })}
                <div className="flex">
                  {item && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("Delete this record?")) save();
                      }}
                    >
                      <Trash2 />
                      Delete
                    </button>
                  )}
                  <button className="btn primary">
                    Save {titles[group].toLowerCase()}
                  </button>
                </div>
              </form>
            )}
            {["Quick add", "Navigation"].includes(panel) &&
              modules.map((m, i) => {
                const Icon = icons[i];
                return i || panel === "Navigation" ? (
                  <button
                    key={m}
                    className="option"
                    onClick={() =>
                      panel === "Navigation" || i === 6 ? go(i) : edit(i)
                    }
                  >
                    <Icon />
                    {panel === "Navigation" || i === 6
                      ? m
                      : "New " + titles[i].toLowerCase()}
                    <ChevronRight />
                  </button>
                ) : null;
              })}
            {panel === "Search" && <Find data={data} edit={edit} go={go} />}
            {panel === "Notifications" &&
              insights.map((a) => (
                <button
                  key={a.title}
                  className="option"
                  onClick={() => modal(a.title)}
                >
                  {a.text}
                  <ChevronRight />
                </button>
              ))}
            {insight && (
              <>
                <p>{insight.detail}</p>
                <button className="btn primary" onClick={insight.run}>
                  {insight.action}
                </button>
              </>
            )}
            {panel === "Profile" && (
              <>
                <p>Jordan Davis · Workspace admin</p>
                <button
                  className="option"
                  onClick={() => {
                    if (
                      confirm("Restore all demo records and remove your edits?")
                    ) {
                      localStorage.removeItem(key);
                      localStorage.removeItem("forma-capture");
                      location.reload();
                    }
                  }}
                >
                  <RotateCcw />
                  Reset demo
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
function Find({
  data,
  edit,
  go,
}: {
  data: Data;
  edit: (i: number, r: Row) => void;
  go: (i: number) => void;
}) {
  const [q, type] = useState("");
  const hits = data.flatMap((rows, i) =>
    rows
      .filter((r) => r.join(" ").toLowerCase().includes(q.toLowerCase()))
      .slice(0, 3)
      .map((r, j) => (
        <button className="option" key={i + "-" + j} onClick={() => edit(i, r)}>
          {modules[i]} · {r[0]} · {r[4]}
        </button>
      )),
  );
  return (
    <>
      <input
        autoFocus
        placeholder="Search across Forma"
        value={q}
        onChange={(e) => type(e.target.value)}
      />
      {modules.map(
        (m, i) =>
          m.toLowerCase().includes(q.toLowerCase()) && (
            <button key={m} className="option" onClick={() => go(i)}>
              {m}
              <ChevronRight />
            </button>
          ),
      )}
      {q && hits}
      {q && !hits.length && <p>No matching records</p>}
    </>
  );
}
