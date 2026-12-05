import "./forms-choice-control.css";
import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { PEOPLE, ME, type Person } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── data ─────────────────────────────────────────────────── */

const COUNTRIES = (
  "Afghanistan|Åland Islands|Albania|Algeria|American Samoa|Andorra|Angola|Anguilla|Antarctica|Antigua and Barbuda|Argentina|Armenia|Aruba|Australia|Austria|Azerbaijan|Bahamas|Bahrain|Bangladesh|Barbados|Belarus|Belgium|Belize|Benin|Bermuda|Bhutan|Bolivia|Bonaire|Bosnia and Herzegovina|Botswana|Bouvet Island|Brazil|British Indian Ocean Territory|British Virgin Islands|Brunei|Bulgaria|Burkina Faso|Burundi|Cabo Verde|Cambodia|Cameroon|Canada|Cayman Islands|Central African Republic|Chad|Chile|China|Christmas Island|Cocos (Keeling) Islands|Colombia|Comoros|Congo|Cook Islands|Costa Rica|Côte d’Ivoire|Croatia|Cuba|Curaçao|Cyprus|Czechia|Democratic Republic of the Congo|Denmark|Djibouti|Dominica|Dominican Republic|Ecuador|Egypt|El Salvador|Equatorial Guinea|Eritrea|Estonia|Eswatini|Ethiopia|Falkland Islands|Faroe Islands|Fiji|Finland|France|French Guiana|French Polynesia|French Southern Territories|Gabon|Gambia|Georgia|Germany|Ghana|Gibraltar|Greece|Greenland|Grenada|Guadeloupe|Guam|Guatemala|Guernsey|Guinea|Guinea-Bissau|Guyana|Haiti|Heard Island and McDonald Islands|Holy See|Honduras|Hong Kong|Hungary|Iceland|India|Indonesia|Iran|Iraq|Ireland|Isle of Man|Israel|Italy|Jamaica|Japan|Jersey|Jordan|Kazakhstan|Kenya|Kiribati|Kuwait|Kyrgyzstan|Laos|Latvia|Lebanon|Lesotho|Liberia|Libya|Liechtenstein|Lithuania|Luxembourg|Macao|Madagascar|Malawi|Malaysia|Maldives|Mali|Malta|Marshall Islands|Martinique|Mauritania|Mauritius|Mayotte|Mexico|Micronesia|Moldova|Monaco|Mongolia|Montenegro|Montserrat|Morocco|Mozambique|Myanmar|Namibia|Nauru|Nepal|Netherlands|New Caledonia|New Zealand|Nicaragua|Niger|Nigeria|Niue|Norfolk Island|North Korea|North Macedonia|Northern Mariana Islands|Norway|Oman|Pakistan|Palau|Palestine|Panama|Papua New Guinea|Paraguay|Peru|Philippines|Pitcairn|Poland|Portugal|Puerto Rico|Qatar|Réunion|Romania|Russia|Rwanda|Saint Barthélemy|Saint Helena|Saint Kitts and Nevis|Saint Lucia|Saint Martin|Saint Pierre and Miquelon|Saint Vincent and the Grenadines|Samoa|San Marino|São Tomé and Príncipe|Saudi Arabia|Senegal|Serbia|Seychelles|Sierra Leone|Singapore|Sint Maarten|Slovakia|Slovenia|Solomon Islands|Somalia|South Africa|South Georgia|South Korea|South Sudan|Spain|Sri Lanka|Sudan|Suriname|Svalbard and Jan Mayen|Sweden|Switzerland|Syria|Taiwan|Tajikistan|Tanzania|Thailand|Timor-Leste|Togo|Tokelau|Tonga|Trinidad and Tobago|Tunisia|Turkey|Turkmenistan|Turks and Caicos Islands|Tuvalu|Uganda|Ukraine|United Arab Emirates|United Kingdom|United States|United States Minor Outlying Islands|Uruguay|US Virgin Islands|Uzbekistan|Vanuatu|Venezuela|Vietnam|Wallis and Futuna|Western Sahara|Yemen|Zambia|Zimbabwe"
).split("|");

const FIRST = ["Alex", "Jordan", "Riley", "Casey", "Morgan", "Avery", "Quinn", "Jamie", "Drew", "Rowan", "Elena", "Kofi", "Hana", "Luca", "Noor", "Mateo", "Ines", "Yuki", "Omar", "Freya"];
const LAST = ["Nguyen", "Garcia", "Kim", "Silva", "Novak", "Haddad", "Ito", "Larsen", "Moreau", "Osei", "Rossi", "Bauer", "Costa", "Ali"];

interface Mate { uid: string; name: string; p?: Person }
/** 180 teammates, the way an API returns them: ordered by user id. */
const TEAM: Mate[] = (() => {
  const out: Mate[] = [];
  for (let i = 0; i < 174; i++) {
    const n = (i * 37 + 11) % (FIRST.length * LAST.length);
    out.push({ uid: `u_${10031 + i * 7}`, name: `${FIRST[n % FIRST.length]} ${LAST[Math.floor(n / FIRST.length)]}` });
  }
  // the Relay regulars are scattered among them at arbitrary ids
  const slots = [131, 7, 88, 152, 44, 166];
  PEOPLE.forEach((p, i) => out.splice(slots[i], 0, { uid: `u_${10003 + slots[i] * 7 + 3}`, name: p.name, p }));
  return out.sort((a, b) => a.uid.localeCompare(b.uid));
})();

const ROLES = [
  { id: "viewer", label: "Viewer", desc: "Can view and comment" },
  { id: "editor", label: "Editor", desc: "Can create and edit issues and pages" },
  { id: "admin", label: "Admin", desc: "Can manage billing and members" },
];

/* ── Bad: dropdowns for everything ────────────────────────── */

export function Bad() {
  const [role, setRole] = useState("");
  const [country, setCountry] = useState("");
  const [assignee, setAssignee] = useState("");
  const toast = useToast();
  return (
    <div className="fcc-root">
      <div className="fcc-head">
        <h2>Invite member</h2>
        <p className="dk-muted dk-small">Halcyon Labs workspace</p>
      </div>
      <form
        className="fcc-form"
        onSubmit={(e) => {
          e.preventDefault();
          toast.show("Invitation sent");
        }}
      >
        <label className="dk-field">
          <span className="dk-label">Email</span>
          <input className="dk-input" type="email" defaultValue="rin@halcyon.test" />
        </label>
        <label className="dk-field">
          <span className="dk-label">Role</span>
          <select className="dk-input fcc-select" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">Select…</option>
            <option>Viewer</option>
            <option>Editor</option>
            <option>Admin</option>
          </select>
        </label>
        <label className="dk-field">
          <span className="dk-label">Country</span>
          <select className="dk-input fcc-select" value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">Select…</option>
            {COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="dk-field">
          <span className="dk-label">Assign their onboarding issues to</span>
          <select className="dk-input fcc-select" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
            <option value="">Select…</option>
            {TEAM.map((m) => (
              <option key={m.uid} value={m.uid}>
                {m.uid} — {m.name}
              </option>
            ))}
          </select>
        </label>
        <div>
          <button className="dk-btn dk-btn--primary">Send invite</button>
        </div>
      </form>
      {toast.node}
    </div>
  );
}

/* ── Good: control matched to option count ────────────────── */

function highlight(label: string, q: string): ReactNode {
  if (!q) return label;
  const i = matchIndex(label, q);
  if (i < 0) return label;
  return (
    <>
      {label.slice(0, i)}
      <mark className="fcc-mark">{label.slice(i, i + q.length)}</mark>
      {label.slice(i + q.length)}
    </>
  );
}

/** Match at the start of any word, so "uni" finds United … but not Tunisia. */
function matchIndex(label: string, q: string) {
  const l = label.toLowerCase();
  const s = q.toLowerCase().trim();
  if (!s) return 0;
  if (l.startsWith(s)) return 0;
  const i = l.indexOf(" " + s);
  return i < 0 ? -1 : i + 1;
}

interface Opt { id: string; label: string; group?: string; lead?: ReactNode; meta?: string }

function Combobox({
  label,
  hint,
  options,
  value,
  onChange,
  placeholder,
  emptyText,
  leadFor,
}: {
  label: string;
  hint?: string;
  options: Opt[];
  value: string;
  onChange: (id: string) => void;
  placeholder: string;
  emptyText: string;
  leadFor?: (id: string) => ReactNode;
}) {
  const uid = useId();
  const listId = `${uid}-list`;
  const selected = options.find((o) => o.id === value);
  const [query, setQuery] = useState(selected?.label ?? "");
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const filtered = useMemo(() => {
    if (!typed || !query.trim()) return options;
    return options.filter((o) => matchIndex(o.label, query) >= 0).map((o) => ({ ...o, group: undefined }));
  }, [options, query, typed]);

  const commit = (o: Opt) => {
    onChange(o.id);
    setQuery(o.label);
    setTyped(false);
    setOpen(false);
  };

  const move = (d: number) => {
    if (!open) {
      setOpen(true);
      return;
    }
    const n = filtered.length;
    if (!n) return;
    const next = (active + d + n) % n;
    setActive(next);
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${next}"]`);
    el?.scrollIntoView({ block: "nearest" });
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Enter") {
      if (open && filtered[active]) { e.preventDefault(); commit(filtered[active]); }
    } else if (e.key === "Escape") {
      if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); setQuery(selected?.label ?? ""); setTyped(false); }
    }
  };

  let lastGroup: string | undefined;
  return (
    <div className="dk-field fcc-combo">
      <label className="dk-label" htmlFor={`${uid}-in`}>{label}</label>
      {hint && <span className="dk-hint" id={`${uid}-hint`}>{hint}</span>}
      <div className={`fcc-combo__box${open ? " is-open" : ""}`}>
        {selected && !typed && leadFor ? <span className="fcc-combo__lead">{leadFor(selected.id)}</span> : <Icon name="search" size={15} className="fcc-combo__icon" />}
        <input
          id={`${uid}-in`}
          className="dk-input fcc-combo__input"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-describedby={hint ? `${uid}-hint` : undefined}
          aria-activedescendant={open && filtered[active] ? `${uid}-o-${filtered[active].id}` : undefined}
          autoComplete="off"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setTyped(true);
            setActive(0);
            setOpen(true);
          }}
          onFocus={(e) => e.target.select()}
          onClick={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            if (typed) { setQuery(selected?.label ?? ""); setTyped(false); }
          }}
          onKeyDown={onKey}
        />
        <button
          type="button"
          tabIndex={-1}
          className="fcc-combo__chev"
          aria-label={open ? "Close list" : "Show all"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name="chevron-down" size={15} />
        </button>
        {open && (
          <ul className="fcc-list" role="listbox" id={listId} ref={listRef} aria-label={label}>
            {filtered.length === 0 && <li className="fcc-empty">{emptyText}</li>}
            {filtered.map((o, i) => {
              const head = o.group && o.group !== lastGroup ? o.group : null;
              lastGroup = o.group;
              return (
                <li key={o.id} role="presentation">
                  {head && <div className="fcc-group" aria-hidden>{head}</div>}
                  <div
                    id={`${uid}-o-${o.id}`}
                    data-idx={i}
                    role="option"
                    aria-selected={o.id === value}
                    data-active={i === active}
                    className="fcc-opt"
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseMove={() => setActive(i)}
                    onClick={() => commit(o)}
                  >
                    {o.lead}
                    <span className="dk-grow dk-truncate">{highlight(o.label, typed ? query : "")}</span>
                    {o.meta && <span className="dk-faint dk-tiny">{o.meta}</span>}
                    {o.id === value && <Icon name="check" size={15} className="fcc-opt__check" />}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

const COUNTRY_OPTS: Opt[] = COUNTRIES.map((c) => ({ id: c, label: c }));
const RECENT = ["priya", "tomas"];

export function Good() {
  const [role, setRole] = useState("editor");
  const [country, setCountry] = useState("");
  const [assignee, setAssignee] = useState(ME.id);
  const toast = useToast();
  const [found, setFound] = useState(false);

  const peopleOpts: Opt[] = useMemo(() => {
    const me: Opt = { id: ME.id, label: `${ME.name}`, meta: "Me", group: "Suggested", lead: <Avatar p={ME} size={20} /> };
    const recent = RECENT.map((id) => PEOPLE.find((p) => p.id === id)!).map<Opt>((p) => ({ id: p.id, label: p.name, meta: "Recent", group: "Suggested", lead: <Avatar p={p} size={20} /> }));
    const used = new Set([ME.id, ...RECENT]);
    const rest = [
      ...PEOPLE.filter((p) => !used.has(p.id)).map((p) => ({ id: p.id, label: p.name, p })),
      ...TEAM.filter((m) => !m.p).map((m) => ({ id: m.uid, label: m.name, p: undefined as Person | undefined })),
    ]
      .sort((a, b) => a.label.localeCompare(b.label))
      .map<Opt>((x) => ({
        id: x.id,
        label: x.label,
        group: "Everyone",
        lead: x.p ? <Avatar p={x.p} size={20} /> : <span className="fcc-initials">{x.label.split(" ").map((w) => w[0]).join("")}</span>,
      }));
    return [me, ...recent, ...rest];
  }, []);

  return (
    <div className="fcc-root">
      <div className="fcc-head">
        <h2>Invite member</h2>
        <p className="dk-muted dk-small">Halcyon Labs workspace</p>
      </div>
      <form
        className="fcc-form"
        onSubmit={(e) => {
          e.preventDefault();
          toast.show(<><Icon name="check" size={16} /> Invitation sent to rin@halcyon.test</>);
        }}
      >
        <label className="dk-field">
          <span className="dk-label">Email</span>
          <input className="dk-input" type="email" defaultValue="rin@halcyon.test" />
        </label>

        <fieldset className="fcc-fieldset">
          <legend className="dk-label">Role</legend>
          <div className="fcc-radios">
            {ROLES.map((r) => (
              <label key={r.id} className={`fcc-radio${role === r.id ? " is-on" : ""}`}>
                <input type="radio" name="fcc-role" value={r.id} checked={role === r.id} onChange={() => setRole(r.id)} />
                <span className="fcc-radio__dot" aria-hidden />
                <span className="fcc-radio__text">
                  <span className="fcc-radio__label">{r.label}</span>
                  <span className="fcc-radio__desc">{r.desc}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Combobox
          label="Country"
          options={COUNTRY_OPTS}
          value={country}
          onChange={(c) => {
            setCountry(c);
            setFound(true);
          }}
          placeholder="Start typing, e.g. uni"
          emptyText="No country matches. Check the spelling."
        />

        <Combobox
          label="Assign their onboarding issues to"
          options={peopleOpts}
          value={assignee}
          onChange={setAssignee}
          placeholder="Search 180 teammates"
          emptyText="No teammate with that name"
          leadFor={(id) => {
            const p = PEOPLE.find((x) => x.id === id);
            return p ? <Avatar p={p} size={20} /> : <span className="fcc-initials">{(peopleOpts.find((o) => o.id === id)?.label ?? "").split(" ").map((w) => w[0]).join("")}</span>;
          }}
        />

        <div>
          <button className="dk-btn dk-btn--primary">Send invite</button>
        </div>
      </form>
      {found && country && <Note tone="good">Typed a few letters, picked from a short list. No scrolling through {COUNTRIES.length} countries.</Note>}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Pick a role, then find United Kingdom and assign Priya Shah.",
  height: 540,
};
