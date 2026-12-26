"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";
import { cn } from "@/lib/utils";

/** پرداخت‌های زرین‌پال از API ادمین (فقط خواندنی). */
export type PaymentRow = {
  authority: string;
  reservationId: string;
  userId: string | null;
  name: string | null;
  email: string | null;
  eventSlug: string;
  eventType: string | null;
  eventTitle: string;
  amountToman: number;
  status: "pending" | "paid" | "failed" | "cancelled" | string;
  refId: string | null;
  createdAt: string;
  paidAt: string | null;
};

const TYPE_LABEL: Record<string, string> = {
  course: "دوره / فیلم آموزشی",
  workshop: "کارگاه",
  webinar: "وبینار",
};

const STATUS_LABEL: Record<string, { label: string; chip: string }> = {
  paid: { label: "پرداخت‌شده", chip: "bg-[#f0f7ef] text-[#43603a]" },
  pending: { label: "در انتظار پرداخت", chip: "bg-[#fdf3ec] text-[#9a4c1e]" },
  failed: { label: "ناموفق", chip: "bg-[#fbeeee] text-[#9a2e2e]" },
  cancelled: { label: "لغو شده", chip: "bg-[#f5f0ef] text-[#8a5c52]" },
};

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("fa-IR");
}

/** خروجی CSV؛ سلول‌هایی که با = + - @ شروع شوند با ' بی‌خطر می‌شوند (تزریق فرمول در Excel). */
function csvCell(value: string | number | null | undefined): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function downloadCsv(rows: PaymentRow[]) {
  const header = [
    "تاریخ", "نام", "ایمیل", "شناسه کاربر", "نشانی محتوا", "عنوان محتوا", "نوع",
    "مبلغ (تومان)", "وضعیت", "کد پیگیری", "کد پرداخت (Authority)", "شناسه رزرو",
  ];
  const lines = rows.map((row) => [
    row.paidAt ?? row.createdAt,
    row.name,
    row.email,
    row.userId,
    row.eventSlug,
    row.eventTitle,
    row.eventType ? TYPE_LABEL[row.eventType] ?? row.eventType : "",
    row.amountToman,
    STATUS_LABEL[row.status]?.label ?? row.status,
    row.refId,
    row.authority,
    row.reservationId,
  ].map(csvCell).join(","));
  const csv = "\uFEFF" + [header.map(csvCell).join(","), ...lines].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `payments-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function formatToman(value: number): string {
  return `${value.toLocaleString("fa-IR")} تومان`;
}

export function PaymentsPanel() {
  const [rows, setRows] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/payments", { credentials: "include", cache: "no-store" });
      if (!response.ok) throw new Error(String(response.status));
      const payload = (await response.json()) as { payments?: PaymentRow[] };
      setRows(payload.payments ?? []);
      setError(null);
    } catch {
      setError("خواندن پرداخت‌ها ممکن نشد. یک بار دیگر تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (typeFilter !== "all" && row.eventType !== typeFilter) return false;
      if (!q) return true;
      return [row.email, row.name, row.userId, row.eventTitle, row.eventSlug, row.refId, row.authority]
        .some((value) => (value ?? "").toLowerCase().includes(q));
    });
  }, [rows, query, statusFilter, typeFilter]);

  const paidTotal = useMemo(
    () => rows.filter((row) => row.status === "paid").reduce((sum, row) => sum + row.amountToman, 0),
    [rows],
  );
  const paidCount = rows.filter((row) => row.status === "paid").length;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-semibold text-foreground">پرداخت‌ها</h2>
          <p className="text-[12px] text-foreground-secondary">
            همه‌ی پرداخت‌های سایت از درگاه زرین‌پال (فقط خواندنی)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadCsv(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-[12px] text-white disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            دانلود CSV ({filtered.length.toLocaleString("fa-IR")})
          </button>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#e3e8ef] bg-white px-3 py-1.5 text-[12px] text-foreground hover:bg-[#f7f9fc]"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          بروزرسانی
        </button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="کل پرداخت‌ها" value={rows.length.toLocaleString("fa-IR")} />
        <Stat label="پرداخت‌شده" value={paidCount.toLocaleString("fa-IR")} />
        <Stat label="جمع درآمد" value={formatToman(paidTotal)} />
      </div>

      <div className="flex flex-wrap gap-2">
        <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-full border border-[#e3e8ef] bg-white px-3 py-1.5">
          <Search className="h-3.5 w-3.5 text-foreground-secondary" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجو: ایمیل، نام، شناسه کاربر، عنوان…"
            className="w-full bg-transparent text-[12px] outline-none"
          />
        </label>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-full border border-[#e3e8ef] bg-white px-3 py-1.5 text-[12px]"
          aria-label="فیلتر وضعیت"
        >
          <option value="all">همه وضعیت‌ها</option>
          <option value="paid">پرداخت‌شده</option>
          <option value="pending">در انتظار پرداخت</option>
          <option value="failed">ناموفق</option>
          <option value="cancelled">لغو شده</option>
        </select>
        <select
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
          className="rounded-full border border-[#e3e8ef] bg-white px-3 py-1.5 text-[12px]"
          aria-label="فیلتر نوع"
        >
          <option value="all">همه انواع</option>
          <option value="workshop">کارگاه</option>
          <option value="webinar">وبینار</option>
          <option value="course">دوره / فیلم آموزشی</option>
        </select>
      </div>

      {error ? (
        <p className="text-[12px] text-[#9a2e2e]">{error}</p>
      ) : loading && rows.length === 0 ? (
        <p className="text-[12px] text-foreground-secondary">در حال بارگذاری…</p>
      ) : filtered.length === 0 ? (
        <p className="text-[12px] text-foreground-secondary">پرداختی با این فیلتر پیدا نشد.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e3e8ef] bg-white">
          <table className="w-full min-w-[960px] text-right text-[12px]">
            <thead className="bg-[#f7f9fc] text-foreground-secondary">
              <tr>
                <th className="px-3 py-2 font-medium">تاریخ</th>
                <th className="px-3 py-2 font-medium">کاربر</th>
                <th className="px-3 py-2 font-medium">ایمیل</th>
                <th className="px-3 py-2 font-medium">شناسه کاربر</th>
                <th className="px-3 py-2 font-medium">محتوا</th>
                <th className="px-3 py-2 font-medium">نوع</th>
                <th className="px-3 py-2 font-medium">مبلغ</th>
                <th className="px-3 py-2 font-medium">وضعیت</th>
                <th className="px-3 py-2 font-medium">کد پیگیری</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => {
                const status = STATUS_LABEL[row.status] ?? { label: row.status, chip: "bg-[#eef1f5] text-foreground" };
                return (
                  <tr key={row.authority} className="border-t border-[#eef1f5] align-top">
                    <td className="whitespace-nowrap px-3 py-2">{formatDate(row.paidAt ?? row.createdAt)}</td>
                    <td className="px-3 py-2">{row.name || "—"}</td>
                    <td className="px-3 py-2 font-mono text-[11px]" dir="ltr">{row.email || "—"}</td>
                    <td className="px-3 py-2 font-mono text-[11px]" dir="ltr">{row.userId || "—"}</td>
                    <td className="px-3 py-2">
                      <div>{row.eventTitle || row.eventSlug}</div>
                      <div className="font-mono text-[10px] text-foreground-secondary" dir="ltr">{row.eventSlug}</div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">{row.eventType ? TYPE_LABEL[row.eventType] ?? row.eventType : "—"}</td>
                    <td className="whitespace-nowrap px-3 py-2">{formatToman(row.amountToman)}</td>
                    <td className="px-3 py-2">
                      <span className={cn("rounded-full px-2 py-0.5 text-[11px]", status.chip)}>{status.label}</span>
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px]" dir="ltr">{row.refId || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[#e3e8ef] bg-white p-3">
      <div className="text-[11px] text-foreground-secondary">{label}</div>
      <div className="mt-1 text-[16px] font-semibold text-foreground">{value}</div>
    </div>
  );
}
