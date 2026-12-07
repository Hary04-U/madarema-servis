import { useMemo, useState, type FormEvent } from "react";
import type { WorkOrder } from "../../../shared/src/types";
import { formatCurrency, formatDate } from "../../../shared/src/utils/format";
import { useActiveRole } from "../context/RoleContext";
import { useWorkOrders } from "../hooks/useWorkOrders";
import { api } from "../utils/api";
import { OrderCard } from "../components/OrderCard";
import { StatusBadge } from "../components/StatusBadge";

const roleTitles = {
  TECHNIK: ["Přehled zakázek", "Příjem, schvalování a předání vozidel"],
  SKLADNIK: ["Sklad a díly", "Příjem dodávek a výdej materiálu do dílny"],
  MECHANIK: ["Dílenský tablet", "Diagnostika, vícepráce a výkaz práce"],
  KONTROLOR: ["Výstupní kontrola", "Kontrolní fronta podle přidělené role"],
  ZAKAZNIK: ["SMS náhled zákazníka", "Simulace schválení víceprací z mobilu"],
} as const;

const intakeInitial = {
  jmeno: "",
  prijmeni: "",
  telefon: "",
  email: "",
  vin: "",
  spz: "",
  znacka: "",
  model: "",
  popisZavady: "",
  limitVicepraci: "2000",
  souhlasSms: true,
  typPozadavku: "Pravidelný servis",
  podpis: "",
};
type IntakeFormData = Omit<typeof intakeInitial, "limitVicepraci"> & {
  limitVicepraci: number;
};

export function Workbench() {
  const { role } = useActiveRole();
  const { orders, loading, error, refresh } = useWorkOrders();
  const [selectedId, setSelectedId] = useState("");
  const [notice, setNotice] = useState("");
  const [showIntake, setShowIntake] = useState(false);
  const selectedOrder =
    orders.find((order) => order.id === selectedId) ?? orders[0];
  const [search, setSearch] = useState("");

  const visibleOrders = useMemo(() => {
    const query = search.toLocaleLowerCase("cs");
    return orders.filter((order) => {
      const matches =
        `${order.cislo} ${order.vozidlo.spz} ${order.vozidlo.model} ${order.zakaznik.prijmeni}`
          .toLocaleLowerCase("cs")
          .includes(query);
      if (!matches) return false;
      if (role === "SKLADNIK") return order.objednavky.length > 0;
      if (role === "KONTROLOR") return order.stav === "CEKA_NA_KONTROLU";
      if (role === "ZAKAZNIK")
        return order.viceprace.some((item) => item.stavSchvaleni === "CEKA");
      return true;
    });
  }, [orders, role, search]);

  async function perform(action: () => Promise<unknown>, success: string) {
    try {
      await action();
      setNotice(success);
      await refresh();
    } catch (actionError) {
      setNotice(
        actionError instanceof Error
          ? actionError.message
          : "Akci se nepodařilo provést.",
      );
    }
  }

  return (
    <section
      className={`workbench ${role === "MECHANIK" ? "tablet-mode" : ""}`}
    >
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            {role === "MECHANIK"
              ? "DÍLENSKÝ REŽIM"
              : "PONDĚLÍ · SERVISNÍ PROVOZ"}
          </div>
          <h1>{roleTitles[role][0]}</h1>
          <p>{roleTitles[role][1]}</p>
        </div>
        {role === "TECHNIK" && (
          <button
            className="button button-primary"
            onClick={() => setShowIntake(!showIntake)}
          >
            <span>＋</span> Nová zakázka
          </button>
        )}
      </div>

      <div className="metric-row">
        <div className="metric-card">
          <span className="metric-icon blue">▤</span>
          <span className="metric-copy">
            <small>Aktivní zakázky</small>
            <strong>
              {orders.filter((order) => order.stav !== "DOKONCENO").length}
            </strong>
          </span>
          <span className="metric-note">v dílně</span>
        </div>
        <div className="metric-card">
          <span className="metric-icon amber">◷</span>
          <span className="metric-copy">
            <small>Čeká na rozhodnutí</small>
            <strong>
              {orders.reduce(
                (sum, order) =>
                  sum +
                  order.viceprace.filter(
                    (item) =>
                      item.stavSchvaleni === "CEKA" ||
                      item.stavSchvaleni === "CEKA_NA_TELEFON",
                  ).length,
                0,
              )}
            </strong>
          </span>
          <span className="metric-note warning">vyžaduje akci</span>
        </div>
        <div className="metric-card">
          <span className="metric-icon green">✓</span>
          <span className="metric-copy">
            <small>Ke kontrole</small>
            <strong>
              {
                orders.filter((order) => order.stav === "CEKA_NA_KONTROLU")
                  .length
              }
            </strong>
          </span>
          <span className="metric-note">kvalita</span>
        </div>
        <div className="metric-card">
          <span className="metric-icon violet">↗</span>
          <span className="metric-copy">
            <small>Dnes dokončeno</small>
            <strong>
              {orders.filter((order) => order.stav === "DOKONCENO").length}
            </strong>
          </span>
          <span className="metric-note">předáno</span>
        </div>
      </div>

      {notice && (
        <div className="notice" role="status">
          <span>✓</span>
          {notice}
          <button onClick={() => setNotice("")} aria-label="Zavřít oznámení">
            ×
          </button>
        </div>
      )}
      {error && (
        <div className="error-banner">
          <strong>API není dostupné</strong>
          <span>{error} Spusťte databázi, backend a seed podle README.</span>
          <button
            className="button button-small"
            onClick={() => void refresh()}
          >
            Zkusit znovu
          </button>
        </div>
      )}
      {showIntake && (
        <IntakeForm
          onSubmit={(values) =>
            perform(async () => {
              await api("/work-orders", {
                method: "POST",
                body: JSON.stringify(values),
              });
              setShowIntake(false);
            }, "Zakázka byla přijata, podepsána a předána do triáže.")
          }
        />
      )}

      <div className="workspace-grid">
        <section className="queue-panel panel">
          <div className="panel-heading">
            <div>
              <h2>Zakázky</h2>
              <span>{visibleOrders.length} záznamů v přehledu</span>
            </div>
            <button
              className="icon-button"
              onClick={() => void refresh()}
              title="Obnovit"
            >
              ↻
            </button>
          </div>
          <label className="search-box">
            <span>⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Hledat zakázku, SPZ…"
            />
          </label>
          <div className="order-list">
            {loading ? (
              <div className="empty-state">Načítám zakázky…</div>
            ) : (
              visibleOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  selected={selectedOrder?.id === order.id}
                  onClick={() => setSelectedId(order.id)}
                />
              ))
            )}
            {!loading && visibleOrders.length === 0 && (
              <div className="empty-state">
                Pro tuto roli tu nejsou žádné zakázky.
              </div>
            )}
          </div>
        </section>

        {selectedOrder ? (
          <OrderDetails order={selectedOrder} role={role} perform={perform} />
        ) : (
          <section className="detail-panel panel empty-state">
            Vyberte zakázku nebo vytvořte novou.
          </section>
        )}
      </div>
    </section>
  );
}

function IntakeForm({
  onSubmit,
}: {
  onSubmit: (data: IntakeFormData) => void;
}) {
  const [form, setForm] = useState(intakeInitial);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ ...form, limitVicepraci: Number(form.limitVicepraci) });
  }
  const field = (
    name: Exclude<keyof typeof intakeInitial, "souhlasSms">,
    label: string,
    required = true,
  ) => (
    <label className="form-field">
      <span>{label}</span>
      <input
        required={required}
        value={form[name]}
        onChange={(event) => setForm({ ...form, [name]: event.target.value })}
      />
    </label>
  );
  return (
    <form className="intake-card panel" onSubmit={submit}>
      <div className="panel-heading">
        <div>
          <h2>Digitální příjem zakázky</h2>
          <span>Vozidlo, rozsah opravy a souhlas zákazníka</span>
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={() => setForm(intakeInitial)}
        >
          ↺
        </button>
      </div>
      <div className="form-grid">
        {field("jmeno", "Jméno")}
        {field("prijmeni", "Příjmení")}
        {field("telefon", "Telefon")}
        {field("email", "E-mail", false)}
        {field("vin", "VIN")}
        {field("spz", "SPZ")}
        {field("znacka", "Značka")}
        {field("model", "Model")}
        {field("typPozadavku", "Typ požadavku")}
        {field("limitVicepraci", "Limit víceprací (Kč)")}
        <label className="form-field full">
          <span>Popis závady</span>
          <textarea
            required
            minLength={5}
            value={form.popisZavady}
            onChange={(event) =>
              setForm({ ...form, popisZavady: event.target.value })
            }
          />
        </label>
        {field("podpis", "Digitální podpis zákazníka")}
        <label className="check-field">
          <input
            type="checkbox"
            checked={form.souhlasSms}
            onChange={(event) =>
              setForm({ ...form, souhlasSms: event.target.checked })
            }
          />
          <span>Souhlas se zasíláním SMS</span>
        </label>
      </div>
      <button className="button button-primary" type="submit">
        Potvrdit příjem a spustit triáž <span>→</span>
      </button>
    </form>
  );
}

function OrderDetails({
  order,
  role,
  perform,
}: {
  order: WorkOrder;
  role: "TECHNIK" | "SKLADNIK" | "MECHANIK" | "KONTROLOR" | "ZAKAZNIK";
  perform: (action: () => Promise<unknown>, success: string) => Promise<void>;
}) {
  const sum = order.polozky.reduce(
    (total, item) => total + item.mnozstvi * item.cena,
    0,
  );
  return (
    <section className="detail-panel panel">
      <div className="detail-topline">
        <div>
          <span className="eyebrow">DETAIL ZAKÁZKY</span>
          <h2>{order.cislo}</h2>
        </div>
        <StatusBadge status={order.stav} />
      </div>
      <div className="vehicle-summary">
        <div className="car-illustration">▰</div>
        <div>
          <h3>
            {order.vozidlo.znacka} {order.vozidlo.model}
          </h3>
          <span>
            {order.vozidlo.spz} <i>·</i> VIN {order.vozidlo.vin}
          </span>
        </div>
      </div>
      <div className="customer-line">
        <span className="avatar avatar-small">
          {order.zakaznik.jmeno.charAt(0)}
          {order.zakaznik.prijmeni.charAt(0)}
        </span>
        <div>
          <strong>
            {order.zakaznik.jmeno} {order.zakaznik.prijmeni}
          </strong>
          <small>{order.zakaznik.telefon}</small>
        </div>
        <span className="received-date">
          Přijato {formatDate(order.prijatoAt)}
        </span>
      </div>
      <div className="description-box">
        <span>POPIS ZÁVADY</span>
        <p>
          {order.popisZavady.split("\n").map((line, index) => (
            <span key={index}>
              {line}
              <br />
            </span>
          ))}
        </p>
      </div>

      <section className="detail-section">
        <div className="section-title">
          <h3>Vícepráce a schválení</h3>
          <span>{order.viceprace.length} položky</span>
        </div>
        {order.viceprace.length === 0 ? (
          <p className="muted-copy">
            Zatím nebyly zaznamenány žádné vícepráce.
          </p>
        ) : (
          order.viceprace.map((extra) => (
            <article className="work-row" key={extra.id}>
              <div className="work-icon">{extra.kriticka ? "!" : "↗"}</div>
              <div className="work-description">
                <strong>{extra.popis}</strong>
                <small>
                  {extra.kriticka
                    ? "Kritická závada"
                    : `Schválení: ${extra.zpusob === "AUTOMATICKY" ? "v rámci limitu" : extra.zpusob}`}
                </small>
                {extra.fotografie && (
                  <img
                    className="photo-preview"
                    src={extra.fotografie}
                    alt="Fotografie nálezu"
                  />
                )}
              </div>
              <strong className="work-price">
                {formatCurrency(extra.odhadovanaCena)}
              </strong>
              <span
                className={`approval-state ${extra.stavSchvaleni.toLowerCase()}`}
              >
                {approvalLabel(extra.stavSchvaleni)}
              </span>
              {role === "ZAKAZNIK" && extra.stavSchvaleni === "CEKA" && (
                <div className="customer-actions">
                  <button
                    className="button button-primary button-small"
                    onClick={() =>
                      void perform(
                        () =>
                          api(`/extra-works/${extra.id}/decision`, {
                            method: "POST",
                            body: JSON.stringify({
                              decision: "SCHVALENO",
                              by: "Zákazník – SMS",
                            }),
                          }),
                        "Vícepráce byla schválena zákazníkem.",
                      )
                    }
                  >
                    Schválit
                  </button>
                  <button
                    className="button button-quiet button-small"
                    onClick={() =>
                      void perform(
                        () =>
                          api(`/extra-works/${extra.id}/decision`, {
                            method: "POST",
                            body: JSON.stringify({
                              decision: "ZAMITNUTO",
                              by: "Zákazník – SMS",
                            }),
                          }),
                        "Vícepráce byla zamítnuta.",
                      )
                    }
                  >
                    Zamítnout
                  </button>
                </div>
              )}
              {role === "TECHNIK" && extra.stavSchvaleni === "CEKA" && (
                <button
                  className="button button-quiet button-small"
                  onClick={() =>
                    void perform(
                      () =>
                        api(`/extra-works/${extra.id}/timeout`, {
                          method: "POST",
                        }),
                      "Uplynulo 30 minut. Technik má nový úkol zavolat zákazníkovi.",
                    )
                  }
                >
                  Simulovat 30 min
                </button>
              )}
              {role === "TECHNIK" &&
                extra.stavSchvaleni === "CEKA_NA_TELEFON" && (
                  <div className="customer-actions">
                    <button
                      className="button button-primary button-small"
                      onClick={() =>
                        void perform(
                          () =>
                            api(`/extra-works/${extra.id}/decision`, {
                              method: "POST",
                              body: JSON.stringify({
                                decision: "SCHVALENO",
                                by: "Servisní technik",
                                note: "Potvrzeno telefonicky",
                              }),
                            }),
                          "Telefonický souhlas byl zaznamenán.",
                        )
                      }
                    >
                      Telefonicky schváleno
                    </button>
                    <button
                      className="button button-quiet button-small"
                      onClick={() =>
                        void perform(
                          () =>
                            api(`/extra-works/${extra.id}/decision`, {
                              method: "POST",
                              body: JSON.stringify({
                                decision: "ZAMITNUTO",
                                by: "Servisní technik",
                                note: "Zamítnuto telefonicky",
                              }),
                            }),
                          "Telefonické zamítnutí bylo zaznamenáno.",
                        )
                      }
                    >
                      Zamítnuto
                    </button>
                  </div>
                )}
            </article>
          ))
        )}
      </section>

      <RoleActions order={order} role={role} perform={perform} />

      <section className="detail-section">
        <div className="section-title">
          <h3>Výkaz práce a materiálu</h3>
          <strong>{formatCurrency(sum)}</strong>
        </div>
        {order.polozky.length === 0 ? (
          <p className="muted-copy">Výkaz zatím neobsahuje žádné položky.</p>
        ) : (
          order.polozky.map((item) => (
            <div className="simple-row" key={item.id}>
              <span className="item-type">
                {item.typ === "PRACE" ? "PRÁCE" : "DÍL"}
              </span>
              <span>{item.nazev}</span>
              <span>
                {item.mnozstvi} {item.typ === "PRACE" ? "h" : "ks"}
              </span>
              <strong>{formatCurrency(item.cena * item.mnozstvi)}</strong>
            </div>
          ))
        )}
      </section>

      {(order.objednavky.length > 0 ||
        role === "SKLADNIK" ||
        role === "MECHANIK") && (
        <section className="detail-section">
          <div className="section-title">
            <h3>Objednané díly</h3>
            <span>{order.objednavky.length} položky</span>
          </div>
          {order.objednavky.map((part) => (
            <div className="simple-row" key={part.id}>
              <span className="item-type">
                {part.typ === "EXPRES" ? "EXPRES" : "PŘEDOBJ."}
              </span>
              <span>
                {part.nazev}
                <small className="part-code">
                  {part.kodDilu} ·{" "}
                  {part.cisloDodacihoListu || "bez dodacího listu"}
                </small>
              </span>
              <span>{part.mnozstvi} ks</span>
              <strong className={`part-state ${part.stav.toLowerCase()}`}>
                {part.stav === "OBJEDNANO"
                  ? "Objednáno"
                  : part.stav === "DODANO"
                    ? "Dodáno"
                    : "Vydáno"}
              </strong>
              {role === "SKLADNIK" && part.stav === "OBJEDNANO" && (
                <button
                  className="button button-small button-primary"
                  onClick={() =>
                    void perform(
                      () =>
                        api(`/parts/${part.id}/delivery`, {
                          method: "PUT",
                          body: JSON.stringify({
                            dodaciList: `DL-${Date.now().toString().slice(-5)}`,
                          }),
                        }),
                      "Dodávka a e-dodací list potvrzeny.",
                    )
                  }
                >
                  Potvrdit dodání
                </button>
              )}
              {role === "SKLADNIK" && part.stav === "DODANO" && (
                <button
                  className="button button-small button-quiet"
                  onClick={() =>
                    void perform(
                      () => api(`/parts/${part.id}/issue`, { method: "PUT" }),
                      "Díl vydán mechanikovi.",
                    )
                  }
                >
                  Vydat díl
                </button>
              )}
            </div>
          ))}
          {(role === "SKLADNIK" || role === "MECHANIK") && (
            <PartOrderForm orderId={order.id} perform={perform} />
          )}
        </section>
      )}

      {order.faktura && (
        <section className="invoice-box">
          <div>
            <span>FAKTURA {order.faktura.cisloDokladu}</span>
            <strong>{formatCurrency(order.faktura.sDph)}</strong>
            <small>
              {order.faktura.stavUhrady === "UHRAZENO"
                ? "Uhrazena"
                : "Čeká na úhradu"}{" "}
              · včetně DPH
            </small>
          </div>
          {role === "TECHNIK" && order.faktura.stavUhrady === "NEUHRAZENO" && (
            <button
              className="button button-primary"
              onClick={() =>
                void perform(
                  () => api(`/invoices/${order.id}/paid`, { method: "PUT" }),
                  "Platba přijata, vozidlo předáno a zakázka uzavřena.",
                )
              }
            >
              Přijmout platbu a předat vůz
            </button>
          )}
        </section>
      )}
    </section>
  );
}

function RoleActions({
  order,
  role,
  perform,
}: {
  order: WorkOrder;
  role: "TECHNIK" | "SKLADNIK" | "MECHANIK" | "KONTROLOR" | "ZAKAZNIK";
  perform: (action: () => Promise<unknown>, success: string) => Promise<void>;
}) {
  const [diagnosis, setDiagnosis] = useState("");
  const [extraName, setExtraName] = useState("");
  const [extraPrice, setExtraPrice] = useState("1500");
  const [critical, setCritical] = useState(false);
  const [photo, setPhoto] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemType, setItemType] = useState<"PRACE" | "MATERIAL">("PRACE");
  const [quantity, setQuantity] = useState("1");
  const [itemPrice, setItemPrice] = useState("");
  const [checklist, setChecklist] = useState<string[]>([
    "Oprava provedena dle zadání",
    "Bez chybových hlášení",
    "Vozidlo čisté a bezpečné",
  ]);
  const waitingApproval = order.viceprace.some(
    (extra) =>
      extra.stavSchvaleni === "CEKA" ||
      extra.stavSchvaleni === "CEKA_NA_TELEFON",
  );

  if (role === "MECHANIK")
    return (
      <section className="role-action mechanic-actions">
        <div className="section-title">
          <h3>Pracovní panel mechanika</h3>
          <span>Tabletové ovládání</span>
        </div>
        <form
          className="action-form"
          onSubmit={(event) => {
            event.preventDefault();
            void perform(
              () =>
                api(`/diagnostics/${order.id}`, {
                  method: "POST",
                  body: JSON.stringify({
                    popis: diagnosis,
                    mechanik: "Jan Mechanik",
                  }),
                }),
              "Diagnostický nález byl zapsán.",
            );
            setDiagnosis("");
          }}
        >
          <label className="form-field full">
            <span>Diagnostický nález</span>
            <textarea
              value={diagnosis}
              onChange={(event) => setDiagnosis(event.target.value)}
              placeholder="Popište zjištěný stav vozidla…"
              required
              minLength={3}
            />
          </label>
          <button className="button button-large button-primary" type="submit">
            Uložit diagnostiku
          </button>
        </form>
        <form
          className="action-form"
          onSubmit={(event) => {
            event.preventDefault();
            void perform(
              () =>
                api(`/extra-works/orders/${order.id}`, {
                  method: "POST",
                  body: JSON.stringify({
                    popis: extraName,
                    odhadovanaCena: Number(extraPrice),
                    kriticka: critical,
                    fotografie: photo || undefined,
                  }),
                }),
              "Vícepráce vyhodnocena rozhodovací tabulkou.",
            );
            setExtraName("");
            setPhoto("");
          }}
        >
          <div className="form-grid">
            <label className="form-field full">
              <span>Popis vícepráce</span>
              <input
                value={extraName}
                onChange={(event) => setExtraName(event.target.value)}
                required
                minLength={3}
                placeholder="Např. výměna předního ramene"
              />
            </label>
            <label className="form-field">
              <span>Odhad ceny (Kč)</span>
              <input
                type="number"
                min="1"
                value={extraPrice}
                onChange={(event) => setExtraPrice(event.target.value)}
                required
              />
            </label>
            <label className="check-field">
              <input
                type="checkbox"
                checked={critical}
                onChange={(event) => setCritical(event.target.checked)}
              />
              <span>Kritická závada</span>
            </label>
            <label className="form-field full">
              <span>Fotografie nálezu (kamera tabletu)</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () =>
                    setPhoto(
                      typeof reader.result === "string" ? reader.result : "",
                    );
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          </div>
          {photo && (
            <img
              className="photo-preview"
              src={photo}
              alt="Náhled fotografie vícepráce"
            />
          )}
          <button className="button button-large button-primary" type="submit">
            Vyhodnotit a odeslat ke schválení
          </button>
        </form>
        <form
          className="action-form report-form"
          onSubmit={(event) => {
            event.preventDefault();
            void perform(
              () =>
                api(`/diagnostics/${order.id}/items`, {
                  method: "POST",
                  body: JSON.stringify({
                    nazev: itemName,
                    typ: itemType,
                    mnozstvi: Number(quantity),
                    cena: Number(itemPrice),
                    mechanik: "Jan Mechanik",
                  }),
                }),
              "Výkaz práce / materiálu uložen.",
            );
            setItemName("");
          }}
        >
          <label className="form-field full">
            <span>Položka výkazu</span>
            <input
              value={itemName}
              onChange={(event) => setItemName(event.target.value)}
              required
              minLength={2}
              placeholder="Popis práce nebo materiálu"
            />
          </label>
          <div className="form-grid">
            <label className="form-field">
              <span>Typ</span>
              <select
                value={itemType}
                onChange={(event) =>
                  setItemType(event.target.value as "PRACE" | "MATERIAL")
                }
              >
                <option value="PRACE">Práce</option>
                <option value="MATERIAL">Materiál</option>
              </select>
            </label>
            <label className="form-field">
              <span>{itemType === "PRACE" ? "Hodiny" : "Množství"}</span>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </label>
            <label className="form-field">
              <span>Cena za jednotku (Kč)</span>
              <input
                type="number"
                min="0"
                value={itemPrice}
                onChange={(event) => setItemPrice(event.target.value)}
                required
              />
            </label>
          </div>
          <button className="button button-large button-outline" type="submit">
            ＋ Přidat do výkazu
          </button>
        </form>
        {order.stav !== "CEKA_NA_KONTROLU" && !waitingApproval && (
          <button
            className="button button-large button-dark"
            onClick={() =>
              void perform(
                () =>
                  api(`/diagnostics/${order.id}/finish`, {
                    method: "POST",
                    body: JSON.stringify({ mechanik: "Jan Mechanik" }),
                  }),
                "Oprava dokončena a zakázka zařazena ke kontrole.",
              )
            }
          >
            Oprava dokončena · odeslat ke kontrole →
          </button>
        )}
      </section>
    );

  if (role === "KONTROLOR" && order.stav === "CEKA_NA_KONTROLU")
    return (
      <section className="role-action quality-actions">
        <div className="section-title">
          <h3>Výstupní checklist</h3>
          <span>
            Kontrolor:{" "}
            {order.kontrolorRole === "VEDOUCI_DILNY"
              ? "Vedoucí dílny"
              : "Pověřený mechanik"}
          </span>
        </div>
        <div className="checklist">
          {checklist.map((item) => (
            <label key={item}>
              <input
                type="checkbox"
                checked={checklist.includes(item)}
                onChange={(event) =>
                  setChecklist(
                    event.target.checked
                      ? [...checklist, item]
                      : checklist.filter((checked) => checked !== item),
                  )
                }
              />
              <span>{item}</span>
            </label>
          ))}
        </div>
        <label className="form-field">
          <span>Poznámka ke kontrole</span>
          <textarea
            id={`note-${order.id}`}
            placeholder="Poznámka (nepovinná)"
          />
        </label>
        <div className="quality-buttons">
          <button
            className="button button-large button-primary"
            onClick={() =>
              void perform(
                () =>
                  api(`/quality-checks/${order.id}`, {
                    method: "POST",
                    body: JSON.stringify({
                      vysledek: "V_PORADKU",
                      checklist,
                      kontrolor: "Vedoucí dílny",
                    }),
                  }),
                "Kontrola v pořádku. Faktura vystavena a zákazník vyzván k vyzvednutí.",
              )
            }
          >
            ✓ V pořádku · vystavit fakturu
          </button>
          <button
            className="button button-large button-outline"
            onClick={() =>
              void perform(
                () =>
                  api(`/quality-checks/${order.id}`, {
                    method: "POST",
                    body: JSON.stringify({
                      vysledek: "VRACENO",
                      checklist: [],
                      poznamka: "Vráceno mechanikovi k dopracování.",
                      kontrolor: "Vedoucí dílny",
                    }),
                  }),
                "Zakázka vrácena mechanikovi. Faktura nebyla vystavena.",
              )
            }
          >
            ↶ Vrátit k dopracování
          </button>
        </div>
      </section>
    );

  if (role === "TECHNIK" && order.faktura?.stavUhrady === "NEUHRAZENO")
    return null;
  return null;
}

function PartOrderForm({
  orderId,
  perform,
}: {
  orderId: string;
  perform: (action: () => Promise<unknown>, success: string) => Promise<void>;
}) {
  const [kodDilu, setKodDilu] = useState("");
  const [nazev, setNazev] = useState("");
  const [mnozstvi, setMnozstvi] = useState("1");
  const [typ, setTyp] = useState<"PREDOBJEDNAVKA" | "EXPRES">("EXPRES");
  return (
    <form
      className="action-form"
      onSubmit={(event) => {
        event.preventDefault();
        void perform(
          () =>
            api(`/parts/orders/${orderId}`, {
              method: "POST",
              body: JSON.stringify({
                kodDilu,
                nazev,
                mnozstvi: Number(mnozstvi),
                typ,
              }),
            }),
          typ === "EXPRES"
            ? "Expresní objednávka dílu odeslána dodavateli."
            : "Předobjednávka dílu odeslána dodavateli.",
        );
        setKodDilu("");
        setNazev("");
      }}
    >
      <div className="form-grid">
        <label className="form-field">
          <span>Kód dílu</span>
          <input
            value={kodDilu}
            onChange={(event) => setKodDilu(event.target.value)}
            minLength={2}
            required
          />
        </label>
        <label className="form-field">
          <span>Název dílu</span>
          <input
            value={nazev}
            onChange={(event) => setNazev(event.target.value)}
            minLength={2}
            required
          />
        </label>
        <label className="form-field">
          <span>Množství</span>
          <input
            type="number"
            value={mnozstvi}
            onChange={(event) => setMnozstvi(event.target.value)}
            min="1"
            step="1"
            required
          />
        </label>
        <label className="form-field">
          <span>Typ objednávky</span>
          <select
            value={typ}
            onChange={(event) =>
              setTyp(event.target.value as "PREDOBJEDNAVKA" | "EXPRES")
            }
          >
            <option value="PREDOBJEDNAVKA">Předobjednávka</option>
            <option value="EXPRES">Expresní doobjednávka</option>
          </select>
        </label>
      </div>
      <button className="button button-small button-outline" type="submit">
        ＋ Objednat díl přes B2B
      </button>
    </form>
  );
}

function approvalLabel(status: string) {
  if (status === "SCHVALENO") return "Schváleno";
  if (status === "ZAMITNUTO") return "Zamítnuto";
  if (status === "CEKA_NA_TELEFON") return "Volat zákazníkovi";
  return "Čeká na SMS";
}
