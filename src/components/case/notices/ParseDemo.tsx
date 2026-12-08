"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";

/* ---------- 1. table row → record ---------- */

type FieldKey = "name" | "surname" | "place" | "date" | "where" | "id" | "father" | "contact" | "text" | "notables";

// A simplified, fictional row. Each source span is tagged with the field it feeds.
const ROW: { text: string; f?: FieldKey }[] = [
  { text: "<tr>\n  <td>\n    <h4>" },
  { text: "Ali Rıza ", f: "name" },
  { text: "Örnek", f: "surname" },
  { text: "</h4>\n    <span>" },
  { text: "Kemah", f: "place" },
  { text: "</span>\n  </td>\n  <td>…</td>\n  <td>" },
  { text: "12.03.2026", f: "date" },
  { text: "</td>\n  <td>" },
  { text: "Öğle namazını müteakip, Merkez camii", f: "where" },
  { text: '</td>\n  <button onclick="openDetail(' },
  { text: "1234", f: "id" },
  { text: ')">Detay</button>\n</tr>' },
];
const DETAIL: { text: string; f?: FieldKey }[] = [
  { text: '<span class="tracking-widest">BABA ADI</span> <span>' },
  { text: "Hasan", f: "father" },
  { text: '</span>\n<span class="tracking-widest">İLETİŞİM</span> <span>' },
  { text: "Yakını: 05xx xxx xx xx", f: "contact" },
  { text: "</span>\n<p>" },
  { text: "İlimiz Kemah ilçesi eşrafından Ali Rıza Örnek vefat etmiştir. …", f: "text" },
  { text: "</p>" },
];
const RECORD: [FieldKey, string, string][] = [
  ["name", "name", "Ali Rıza"],
  ["surname", "surname", "Örnek"],
  ["place", "place_of_birth", "Kemah"],
  ["date", "date_of_burial", "12.03.2026"],
  ["where", "burial_place_date_info", "Öğle namazını müteakip, Merkez camii"],
  ["father", "fathers_name", "Hasan"],
  ["contact", "communication_info", "Yakını: 05xx xxx xx xx"],
  ["text", "announcement_text", "İlimiz Kemah ilçesi eşrafından …"],
  ["notables", "notables_information", "Erzincan"],
];

export function ParseDemo() {
  const { locale } = useI18n();
  const [hover, setHover] = useState<FieldKey>("surname");
  const t = {
    tr: {
      list: "Liste sayfasındaki bir satır",
      detail: "O satırın detay sayfası",
      out: "Oluşan kayıt",
      why: {
        name: "Ad: h4'teki kelimelerin sonuncusu hariç hepsi. İki isimli kişiler de doğru ayrılıyor.",
        surname: "Soyad: h4'teki son kelime.",
        place: "Doğum yeri: isim hücresindeki span. Yoksa “Belirtilmemiş”.",
        date: "Defin tarihi: üçüncü hücre.",
        where: "Vakit ve yer: dördüncü hücre.",
        id: "Detay kimliği: butonun onclick'inden düzenli ifadeyle çekiliyor; detay sayfası bu kimlikle isteniyor.",
        father: "Detay sayfasında etiket/değer çiftleri var; “BABA ADI” etiketinin yanındaki değer alınıyor.",
        contact: "“İLETİŞİM” etiketinin yanındaki değer.",
        text: "Detay sayfasındaki ilk paragraf: anons metni.",
        notables: "Anons metninden çıkarılıyor; aşağıda kendin deneyebilirsin.",
      } as Record<FieldKey, string>,
      note: "Örnek kurgusal ve HTML sadeleştirildi.",
    },
    en: {
      list: "A row on the list page",
      detail: "That row's detail page",
      out: "Resulting record",
      why: {
        name: "First name: every word in the h4 except the last, so two-part first names split correctly.",
        surname: "Surname: the last word in the h4.",
        place: "Place of birth: the span in the name cell, or “Belirtilmemiş” (not given).",
        date: "Burial date: the third cell.",
        where: "Time and place: the fourth cell.",
        id: "Detail ID: pulled from the button's onclick with a regular expression; the detail page is requested with it.",
        father: "The detail page has label/value pairs; the value next to “BABA ADI” (father's name) is taken.",
        contact: "The value next to “İLETİŞİM” (contact).",
        text: "The first paragraph of the detail page: the announcement text.",
        notables: "Derived from the announcement text; try it yourself below.",
      } as Record<FieldKey, string>,
      note: "The example is fictional and the HTML is simplified.",
    },
  }[locale];

  const code = (parts: { text: string; f?: FieldKey }[]) =>
    parts.map((p, i) =>
      p.f ? (
        <mark
          key={i}
          className={`pd__src ${hover === p.f ? "pd__src--on" : ""}`}
          onMouseEnter={() => setHover(p.f!)}
          onClick={() => setHover(p.f!)}
        >
          {p.text}
        </mark>
      ) : (
        <span key={i}>{p.text}</span>
      ),
    );

  return (
    <div className="pd">
      <div className="pd__grid">
        <div>
          <span className="label label--dim">{t.list}</span>
          <pre className="pd__code">{code(ROW)}</pre>
          <span className="label label--dim">{t.detail}</span>
          <pre className="pd__code">{code(DETAIL)}</pre>
        </div>
        <div>
          <span className="label label--dim">{t.out}</span>
          <ul className="pd__record">
            {RECORD.map(([f, key, val]) => (
              <li
                key={key}
                className={hover === f || (hover === "id" && (f === "father" || f === "contact" || f === "text")) ? "pd__row--on" : ""}
                onMouseEnter={() => setHover(f)}
                onClick={() => setHover(f)}
              >
                <code>{key}</code>
                <span>{val}</span>
              </li>
            ))}
          </ul>
          <p className="pd__why" aria-live="polite">
            {t.why[hover]}
          </p>
        </div>
      </div>
      <p className="label label--dim sk__note">{t.note}</p>
    </div>
  );
}

/* ---------- 2. notables extraction (same steps as extract_notables) ---------- */

const trLower = (s: string) => s.replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase();

// Python's str.title(): a cased character is upper-cased after a non-cased one, lower-cased otherwise
function pyTitle(s: string) {
  let out = "";
  let prevCased = false;
  for (const ch of s) {
    const cased = ch.toLowerCase() !== ch.toUpperCase();
    out += cased ? (prevCased ? ch.toLowerCase() : ch.toUpperCase()) : ch;
    prevCased = cased;
  }
  return out;
}

export function extractNotables(text: string) {
  if (!text.trim()) return { value: "Belirtilmemiş", path: "empty" as const };
  const cleaned = text.trim().replace(/^["'“”]+|["'“”]+$/g, "");
  const first = cleaned.split(".")[0];
  const lowered = trLower(first);
  const kw = "eşrafından";
  if (!lowered.includes(kw)) return { value: "Belirtilmemiş", path: "nokeyword" as const };
  const origin = lowered.split(kw)[0].trim();
  if (origin.includes("ilimiz")) return { value: "Erzincan", path: "ilimiz" as const };
  const m = new RegExp(kw, "i").exec(first);
  if (m) return { value: pyTitle(first.slice(0, m.index).trim()), path: "original" as const };
  return { value: pyTitle(origin), path: "lowered" as const };
}

const PRESETS = [
  "İlimiz Kemah ilçesi eşrafından Ali Rıza Örnek vefat etmiştir. Cenazesi öğle namazını müteakip kaldırılacaktır.",
  "Tercan ilçesi Mollaköy eşrafından Mehmet Örnek vefat etmiştir.",
  "ÇAYIRLI İLÇESİ EŞRAFINDAN AYŞE NUR ÖRNEK VEFAT ETMİŞTİR.",
  "Ali Rıza Örnek vefat etmiştir. Allah rahmet eylesin.",
];

export function NotablesExtractor() {
  const { locale } = useI18n();
  const [text, setText] = useState(PRESETS[1]);
  const r = extractNotables(text);
  const t = {
    tr: {
      input: "Anons metni",
      out: "Eşraf bilgisi",
      presets: ["İlimiz", "İlçe ve köy", "Tamamı büyük harf", "Anahtar kelime yok"],
      path: {
        empty: "Metin boş.",
        nokeyword: "İlk cümlede “eşrafından” geçmiyor.",
        ilimiz: "“eşrafından” öncesinde “ilimiz” var; Erzincan olarak yazılıyor.",
        original: "“eşrafından” öncesi orijinal yazımıyla alınıp her kelimenin baş harfi büyütülüyor. Python'un title() fonksiyonu Türkçe kuralları bilmediği için küçük “i” ile başlayan kelimeler “I” ile başlıyor (“Ilçesi”).",
        lowered:
          "Kelime Türkçe küçük harfe çevrilince bulundu ama orijinal metinde büyük harf I/İ farkı yüzünden düzenli ifade eşleşmedi; küçük harfli parça kullanıldı. Baş harf büyütme Türkçe kuralları bilmediği için “İlçesi” yerine “Ilçesi” çıkıyor.",
      },
    },
    en: {
      input: "Announcement text",
      out: "Notables (origin)",
      presets: ["“İlimiz” (our city)", "District and village", "All caps", "No keyword"],
      path: {
        empty: "The text is empty.",
        nokeyword: "The first sentence doesn't contain “eşrafından” (of the notables of).",
        ilimiz: "“ilimiz” (our city) comes before the keyword, so it's written as Erzincan.",
        original: "The part before the keyword is taken as originally written and each word is capitalised. Python's title() doesn't know Turkish rules, so words starting with a lower-case “i” come out with “I” (“Ilçesi”).",
        lowered:
          "The keyword was found after Turkish lower-casing, but the regex on the original text missed it because of the dotted/dotless I; the lower-cased part is used. Title-casing doesn't know Turkish rules, so “İlçesi” comes out as “Ilçesi”.",
      },
    },
  }[locale];

  return (
    <div className="ne">
      <div className="ne__presets">
        {PRESETS.map((p, i) => (
          <button key={i} className={`tool ${text === p ? "tool__on" : ""}`} onClick={() => setText(p)}>
            {t.presets[i]}
          </button>
        ))}
      </div>
      <div className="qm">
        <label className="qm__field">
          <span className="label label--dim">{t.input}</span>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} spellCheck={false} />
        </label>
        <div className="qm__field">
          <span className="label label--dim">{t.out}</span>
          <strong className="ne__out">{r.value}</strong>
          <p className="ne__path">{t.path[r.path]}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. de-duplication ---------- */

type Rec = { name: string; surname: string; date: string };
const SCRAPED: Rec[] = [
  { name: "Ali Rıza", surname: "Örnek", date: "12.03.2026" },
  { name: "Mehmet", surname: "Örnek", date: "12.03.2026" },
  { name: "Ayşe Nur", surname: "Örnek", date: "11.03.2026" },
  { name: "Hasan", surname: "Örnekoğlu", date: "11.03.2026" },
  { name: "Mehmet", surname: "Örnek", date: "02.01.2026" },
];

export function DedupDemo() {
  const { locale } = useI18n();
  const [inDb, setInDb] = useState<boolean[]>([false, false, true, true, true]);
  const key = (r: Rec) => `${r.name}|${r.surname}|${r.date}`;
  const names = Array.from(new Set(SCRAPED.map((r) => r.name)));
  const fresh = SCRAPED.filter((_, i) => !inDb[i]);
  const t = {
    tr: {
      scraped: "Siteden gelen liste",
      db: "veritabanında var",
      query: "Tek sorgu",
      result: (n: number) => (n ? `${n} kayıt tek seferde eklenir, sonra e-posta gider.` : "Yeni kayıt yok; ne veritabanına yazılır ne e-posta gider."),
      fresh: "yeni",
      seen: "zaten var",
      note: "Aynı ad ve soyad farklı tarihlerde iki ayrı kişi olabilir; anahtara tarih bu yüzden dahil. İsimler kurgusal.",
    },
    en: {
      scraped: "List from the site",
      db: "already in the database",
      query: "One query",
      result: (n: number) => (n ? `${n} records are inserted in one go, then the email goes out.` : "Nothing new; nothing is written and no email is sent."),
      fresh: "new",
      seen: "seen",
      note: "The same first name and surname on different dates can be two different people, which is why the date is part of the key. Names are fictional.",
    },
  }[locale];

  return (
    <div className="dd">
      <div className="dd__grid">
        <div>
          <span className="label label--dim">{t.scraped}</span>
          <ul className="dd__list">
            {SCRAPED.map((r, i) => (
              <li key={key(r)} className={inDb[i] ? "dd__row--seen" : "dd__row--new"}>
                <code>{key(r)}</code>
                <span className={`dd__tag ${inDb[i] ? "" : "dd__tag--new"}`}>{inDb[i] ? t.seen : t.fresh}</span>
                <label className="ds__toggle label">
                  <input
                    type="checkbox"
                    checked={inDb[i]}
                    onChange={(e) => setInDb((all) => all.map((v, j) => (j === i ? e.target.checked : v)))}
                  />
                  {t.db}
                </label>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <span className="label label--dim">{t.query}</span>
          <pre className="pd__code">
            {`select name, surname, date_of_burial\nwhere name in (\n  ${names.map((n) => `'${n}'`).join(",\n  ")}\n)`}
          </pre>
          <p className="dd__result" aria-live="polite">
            {t.result(fresh.length)}
          </p>
        </div>
      </div>
      <p className="label label--dim sk__note">{t.note}</p>
    </div>
  );
}
