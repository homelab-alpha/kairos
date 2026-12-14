// Dates in the time zone of Home Assistant: keys, days, and names. Mixed into KairosCard (see card/assemble.js).

class KairosCardDates {
  /* ---------------------------------------------------------------- dates (Home Assistant time zone) */

  /** Local date parts { y, m (0-based), d } of an instant in the Home Assistant time zone. */
  _ymd(date) {
    const parts = this._dtf("ymd", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).formatToParts(date);
    const g = (t) => parseInt(parts.find((x) => x.type === t).value, 10);
    return { y: g("year"), m: g("month") - 1, d: g("day") };
  }

  _key(p) {
    return `${p.y}-${String(p.m + 1).padStart(2, "0")}-${String(p.d).padStart(2, "0")}`;
  }

  _addDays(p, n) {
    const t = new Date(Date.UTC(p.y, p.m, p.d + n));
    return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
  }

  _utc(p) {
    return Date.UTC(p.y, p.m, p.d);
  }

  _isDateKey(day) {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(day));
  }

  /** Date key of a day that comes from the price history (yesterday and older), or null. */
  _histKey(day) {
    if (this._isDateKey(day)) return day;
    return day === "yesterday" ? this._key(this._dayParts("yesterday")) : null;
  }

  /** Date parts of an effective day: yesterday, today, tomorrow, or a "YYYY-MM-DD" key. */
  _dayParts(day) {
    if (this._isDateKey(day)) {
      const [y, m, d] = day.split("-").map(Number);
      return { y, m: m - 1, d };
    }
    return this._addDays(this._ymd(new Date()), { yesterday: -1, today: 0, tomorrow: 1 }[day] ?? 0);
  }

  /** Name of a date: yesterday, today, tomorrow (these use the sensor attributes) or a "YYYY-MM-DD" key. */
  _nameOfDate(p) {
    const diff = Math.round((this._utc(p) - this._utc(this._ymd(new Date()))) / 864e5);
    return diff === -1 ? "yesterday" : diff === 0 ? "today" : diff === 1 ? "tomorrow" : this._key(p);
  }

  /** Label of a day: Yesterday, Today, Tomorrow, or the date itself ("Mon, October 19"). */
  _dayName(day) {
    if (day === "custom" || KAIROS_RANGES.includes(day)) return this._rangeLabel(day);
    if (!this._isDateKey(day)) return this._t(day);
    const p = this._dayParts(day);
    return this._dtf("dnum", {
      weekday: "short",
      month: "long",
      day: "numeric",
    }).format(new Date(Date.UTC(p.y, p.m, p.d, 12)));
  }

  /** A date at noon UTC, safe to format in any time zone. */
  _dayDate(day) {
    const p = this._dayParts(day);
    return new Date(Date.UTC(p.y, p.m, p.d, 12));
  }

  /** Last day that has prices: tomorrow once published, otherwise today. */
  _lastDay() {
    return this._addDays(this._ymd(new Date()), this._hasTomorrow() ? 1 : 0);
  }
}
