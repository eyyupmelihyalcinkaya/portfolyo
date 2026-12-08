"use client";

import { useI18n } from "@/lib/i18n";
import { SectionHead } from "../../SectionHead";
import { CaseHero, TheoryDrawer, Theory } from "../CaseParts";
import { RunPipeline, CronPanel } from "./RunPipeline";
import { ParseDemo, NotablesExtractor, DedupDemo } from "./ParseDemo";
import "../case.css";
import "../vaultpane/vaultpane.css";
import "../transport/transport.css";
import "./notices.css";

const COPY = {
  tr: {
    title: "Vefat Takip Sistemi",
    lede: "Erzincan Belediyesi'nin sitesinde yayımlanan vefat ilanlarını saatte bir kontrol eden, yeni ilanları veritabanına yazıp ilgili kişilere e-postayla bildiren küçük bir bot. Sunucusu yok: GitHub Actions üzerinde zamanlanmış olarak çalışıyor. Baştan sona kendi projem.",
    focus: [
      ["#run", "Bir çalışmanın akışı"],
      ["#parse", "Sayfadan kayda"],
      ["#dedup", "Tekrarı önlemek"],
    ] as [string, string][],

    s1: "Bir çalışmanın akışı",
    s1lead:
      "Her saat başı GitHub Actions temiz bir makine açıyor, bağımlılıkları kurup botu çalıştırıyor. Bot listeyi çekiyor, yeni kayıt varsa önce veritabanına yazıyor, yazma başarılı olursa e-postayı gönderiyor. Yazma başarısızsa e-posta da gitmiyor; böylece bir sonraki çalışmada aynı kayıtlar yeniden denenir ve kimse iki kez haber almaz.",
    s1b: "Zamanlama",
    t1: {
      title: "Zamanlanmış işler",
      items: [
        ["Sunucusuz zamanlama", "GitHub Actions'ın schedule tetikleyicisi bir cron ifadesiyle iş başlatır. Sürekli açık bir sunucu gerekmez; her çalışma temiz bir ortamda başlar ve biter."],
        ["Gizli bilgiler", "Veritabanı anahtarı ve e-posta şifresi koda yazılmaz; repository secret olarak saklanır ve çalışma sırasında ortam değişkeni olarak verilir. Loglarda maskelenir."],
        ["Yeniden deneme", "Bağlantı hatalarında HTTP oturumu, aralarındaki bekleme giderek artan üç yeniden deneme yapar. Anlık bir ağ sorunu tüm çalışmayı boşa çıkarmaz."],
        ["Önce yaz, sonra bildir", "Bildirim, kaydın kalıcı olarak yazılmasına bağlı. Sıra ters olsaydı, yazma başarısız olduğunda bir sonraki çalışma aynı ilanı tekrar bildirirdi."],
      ],
    } as Theory,

    s2: "Sayfadan kayda",
    s2lead:
      "Liste sayfasında ad, doğum yeri ve defin bilgileri bir tabloda duruyor; baba adı, iletişim ve anons metni ise her satırın ayrı detay sayfasında. Bot her satır için detay sayfasını da açıp ikisini tek bir kayıtta birleştiriyor. Bir alanın üstüne gel ya da tıkla: kaynağı ve kuralı görünür.",
    s2b: "Anons metninden eşraf bilgisi",
    s2bLead:
      "İlanlarda kişinin nereli olduğu genelde ilk cümlede “… eşrafından” kalıbıyla geçiyor. Bot bu kalıbın öncesini alıyor; “ilimiz” geçiyorsa Erzincan yazıyor. Metni değiştirip dene.",
    t2: {
      title: "Web kazıma",
      items: [
        ["HTML'den yapıya", "BeautifulSoup sayfayı bir ağaca çevirir; tablo, satır ve hücreler etiket ve sınıflarla bulunur. Seçiciler sayfanın yapısına bağlı olduğu için site tasarımı değişince kazıyıcının da güncellenmesi gerekir; bu projede de bir kez oldu."],
        ["Saygılı kazıma", "Saatte bir çalışmak, sayfayı gereksiz yere yormaz. Her istekte zaman aşımı var ve oturum bağlantıları yeniden kullanıyor."],
        ["Türkçe büyük/küçük harf", "Türkçede I'nın küçüğü ı, İ'nin küçüğü i'dir. Çoğu dilin varsayılan dönüşümü bunu bilmez: “EŞRAFINDAN”.lower() “eşrafindan” olur ve aramada bulunmaz. Bu yüzden önce İ ve I elle dönüştürülüyor."],
        ["Kişisel veri", "İlanlar kamuya açık olsa da ad ve iletişim bilgisi kişisel veridir. Bu sayfadaki örnekler bu yüzden tamamen kurgusal."],
      ],
    } as Theory,

    s3: "Tekrarı önlemek",
    s3lead:
      "Liste her saat baştan çekiliyor ve çoğu satır daha önce görülmüş. Her kaydı tek tek sormak yerine bot listedeki isimlerle tek bir sorgu atıyor, gelen sonuçlardan ad, soyad ve defin tarihinden oluşan bir anahtar kümesi kuruyor ve kümede olmayanları yeni sayıyor. Yeniler tek seferde ekleniyor.",
    t3: {
      title: "Tekrarsızlık",
      items: [
        ["Bileşik anahtar", "Kaydı tek başına ad tanımlamaz; ad, soyad ve tarih birlikte tanımlar. Anahtarın fazla dar olması tekrarlara, fazla geniş olması farklı kişilerin birleşmesine yol açar."],
        ["Küme ile karşılaştırma", "Veritabanından gelenler bir kümeye konur; her yeni kaydın kümede olup olmadığı sabit sürede bakılır. Liste uzasa da karşılaştırma maliyeti doğrusal kalır."],
        ["N+1 yerine tek sorgu", "Her kayıt için ayrı sorgu atmak ağ gidiş-dönüşünü kayıt sayısı kadar artırır. IN ile tek sorgu ve toplu ekleme bunu ikiye indirir."],
        ["İdempotens", "Aynı çalışma iki kez yapılsa da sonuç değişmez: ikinci çalışmada her şey zaten kümede olduğu için hiçbir şey yazılmaz ve bildirim gitmez."],
      ],
    } as Theory,
  },
  en: {
    title: "Vefat Takip Sistemi",
    lede: "A small bot that checks the death notices published on the Erzincan Municipality website every hour, writes new ones to a database and emails the people who follow them. It has no server: it runs on a schedule on GitHub Actions. My own project from start to finish.",
    focus: [
      ["#run", "One run"],
      ["#parse", "From page to record"],
      ["#dedup", "Avoiding duplicates"],
    ] as [string, string][],

    s1: "One run",
    s1lead:
      "At the top of every hour GitHub Actions starts a clean machine, installs the dependencies and runs the bot. The bot pulls the list and, if there's anything new, writes it to the database first and sends the email only if that write succeeds. If the write fails, no email goes out, so the same records are retried next run and nobody hears about one twice.",
    s1b: "Schedule",
    t1: {
      title: "Scheduled jobs",
      items: [
        ["Serverless scheduling", "GitHub Actions' schedule trigger starts a job from a cron expression. No always-on server is needed; every run starts and ends in a clean environment."],
        ["Secrets", "The database key and email password aren't in the code; they're stored as repository secrets and passed in as environment variables at run time. Logs mask them."],
        ["Retries", "On connection errors the HTTP session retries three times with a growing delay between attempts, so a brief network blip doesn't waste the whole run."],
        ["Write first, then notify", "The notification depends on the record being stored. In the other order, a failed write would make the next run announce the same notice again."],
      ],
    } as Theory,

    s2: "From page to record",
    s2lead:
      "On the list page, name, place of birth and burial details sit in a table; father's name, contact and the announcement text are on each row's own detail page. The bot opens the detail page for every row and merges both into one record. Hover or tap a field to see its source and rule.",
    s2b: "Origin from the announcement",
    s2bLead:
      "Notices usually say where the person was from in the first sentence, with the phrase “… eşrafından” (of the notables of …). The bot takes what comes before it, and writes Erzincan when it says “ilimiz” (our city). Edit the text and try it.",
    t2: {
      title: "Web scraping",
      items: [
        ["From HTML to structure", "BeautifulSoup turns the page into a tree; table, rows and cells are found by tag and class. Selectors depend on the page's structure, so a site redesign means updating the scraper; it happened once in this project."],
        ["Scraping politely", "Running hourly doesn't load the site needlessly. Every request has a timeout and the session reuses connections."],
        ["Turkish casing", "In Turkish, the lower-case of I is ı and of İ is i. Most languages' default conversion doesn't know this: “EŞRAFINDAN”.lower() becomes “eşrafindan” and the search misses it. So İ and I are converted by hand first."],
        ["Personal data", "The notices are public, but names and contact details are still personal data. That's why every example on this page is fictional."],
      ],
    } as Theory,

    s3: "Avoiding duplicates",
    s3lead:
      "The whole list is pulled every hour and most rows have been seen before. Instead of asking about each record, the bot sends one query with the names on the list, builds a set of keys from first name, surname and burial date, and treats anything not in the set as new. New records are inserted in one go.",
    t3: {
      title: "Idempotence",
      items: [
        ["Composite key", "A name alone doesn't identify a record; name, surname and date together do. A key that's too narrow lets duplicates in; one that's too wide merges different people."],
        ["Set lookups", "Rows from the database go into a set, and each new record is checked against it in constant time. As the list grows, the comparison stays linear."],
        ["One query instead of N+1", "A query per record multiplies round trips by the number of records. One IN query plus a bulk insert brings it down to two."],
        ["Idempotence", "Running the same job twice changes nothing: the second time everything is already in the set, so nothing is written and nobody is notified."],
      ],
    } as Theory,
  },
};

export function NoticesCase() {
  const { locale } = useI18n();
  const c = COPY[locale];
  return (
    <>
      <CaseHero title={c.title} lede={c.lede} focus={c.focus} repo="https://github.com/eyyupmelihyalcinkaya/belediye-duyuru-takip" />

      <section className="section case-section" id="run">
        <SectionHead title={c.s1} variant={2} />
        <p className="case-lead">{c.s1lead}</p>
        <RunPipeline />
        <h3 className="case-sub">{c.s1b}</h3>
        <CronPanel />
        <TheoryDrawer theory={c.t1} />
      </section>

      <section className="section case-section" id="parse">
        <SectionHead title={c.s2} variant={3} />
        <p className="case-lead">{c.s2lead}</p>
        <ParseDemo />
        <h3 className="case-sub">{c.s2b}</h3>
        <p className="case-note case-note--top">{c.s2bLead}</p>
        <NotablesExtractor />
        <TheoryDrawer theory={c.t2} />
      </section>

      <section className="section case-section case-section--last" id="dedup">
        <SectionHead title={c.s3} variant={0} />
        <p className="case-lead">{c.s3lead}</p>
        <DedupDemo />
        <TheoryDrawer theory={c.t3} />
      </section>
    </>
  );
}
