"use client";

import { useI18n } from "@/lib/i18n";
import { SectionHead } from "../../SectionHead";
import { CaseHero, TheoryDrawer, Theory } from "../CaseParts";
import { GatewayPipeline } from "./GatewayPipeline";
import { PaymentFlow } from "./PaymentFlow";
import { VehicleMap } from "./VehicleMap";
import { LayerStack, RbacMatrix } from "./LayerStack";
import "../case.css";
import "../vaultpane/vaultpane.css";
import "./transport.css";

const COPY = {
  tr: {
    title: "Public Transportation Management",
    lede: "Toplu taşıma için rota, durak, sefer ve kart yönetimi. Tek bir Web API olarak başlayıp bir API gateway, ayrı bir ödeme servisi ve araç konumlarını üreten bir GPS servisiyle mikroservis mimarisine dönüştü. Tüm servisleri ben yazdım.",
    focus: [
      ["#gateway", "API gateway"],
      ["#payment", "Olay tabanlı ödeme"],
      ["#gps", "Konum hesapları"],
      ["#layers", "Katmanlar ve yetki"],
    ] as [string, string][],

    s1: "API gateway",
    s1lead:
      "İstemci servislerin adreslerini bilmiyor; her istek tek bir kapıdan giriyor. Gateway isteği sırayla kontrollerden geçiriyor ve ilk takıldığı yerde uygun hata koduyla geri çeviriyor. Yollar yapılandırmadan okunuyor, bir servis eklemek için kod değişmiyor.",
    t1: {
      title: "Gateway deseni",
      items: [
        ["Neden gateway?", "Kimlik doğrulama, hız sınırı ve loglama gibi ortak işler her serviste tekrar yazılmaz; tek yerde yapılır. Servislerin adresi ve sayısı değişse de istemci aynı adresi kullanır."],
        ["Şablondan regex'e", "/stops/{id} gibi bir şablon, süslü parantezli parçaların isimli gruplara dönüştüğü bir düzenli ifadeye çevrilir. Eşleşmede id değeri yakalanır ve hedef yola yerleştirilir."],
        ["Sabit pencere hız sınırı", "Her istemci için bir sayaç tutulur; pencere dolana kadar istekler geçer, sonra 429 döner, pencere yenilenince sayaç sıfırlanır. Basittir ama pencere sınırında kısa süreli patlamalara izin verir; sliding window ve token bucket bunu yumuşatır."],
        ["İstek kimliği", "Her isteğe bir kimlik verilip servislere başlıkla taşınır. Bir hata birden fazla servisin loguna dağıldığında aynı kimlikle hepsi bulunur."],
      ],
    } as Theory,

    s2: "Olay tabanlı ödeme",
    s2lead:
      "Kart okutulduğunda yolcunun beklememesi gerekiyor. Ödeme servisi binişi kendi veritabanına yazıp hemen cevap veriyor, bakiye düşme işini bir olay olarak kuyruğa bırakıyor. Ana API bu olayları arka planda tüketiyor.",
    t2: {
      title: "Mesajlaşma ve tutarlılık",
      items: [
        ["Senkron yerine asenkron", "Ödeme servisi ana API'yi doğrudan çağırsaydı, ana API yavaşladığında turnike de yavaşlardı. Kuyruk iki servisi zaman olarak ayırır: biri yazar, diğeri hazır olduğunda okur."],
        ["Manuel ack", "Consumer mesajı işleyip başarılı olunca ack gönderir. İşlem sırasında servis çökerse RabbitMQ mesajı silmez ve tekrar teslim eder."],
        ["Nack ve requeue", "Kart müşteriye ait değilse tekrar denemek sonucu değiştirmez; mesaj kuyruğa geri konmadan reddedilir. Böyle mesajlar için bir dead letter kuyruğu eklemek sonraki adım olurdu."],
        ["Nihai tutarlılık", "Biniş kaydı ile bakiye kısa bir süre farklı olabilir; olay işlendiğinde ikisi tutarlı hale gelir. Her bakiye değişikliği yanında yeni bakiyeyle birlikte bir hareket kaydı tutulur."],
      ],
    } as Theory,

    s3: "Konum hesapları",
    s3lead:
      "GPS servisi seçilen hatlar için araç üretiyor ve konumlarını düzenli aralıklarla kuyruğa yayınlıyor. Her adımda araç bir sonraki durağa doğru yön (bearing) hesaplıyor, hızına göre ilerleyeceği mesafeyi buluyor ve küre üzerinde yeni noktasını hesaplıyor. Durağa yeterince yaklaşınca durağa oturup bir süre bekliyor. Haritadaki duraklar İstanbul T4 tramvay hattının açık verisi.",
    t3: {
      title: "Küre üzerinde hesap",
      items: [
        ["Haversine", "İki enlem-boylam noktası arasındaki büyük çember mesafesi: a = sin²(Δφ/2) + cos φ₁ · cos φ₂ · sin²(Δλ/2), d = 2R · atan2(√a, √(1−a)), R ≈ 6371 km. Yakın durak sorgusu da aynı formülü kullanıyor."],
        ["Bearing", "Bir noktadan diğerine çıkış yönü: θ = atan2(sin Δλ · cos φ₂, cos φ₁ · sin φ₂ − sin φ₁ · cos φ₂ · cos Δλ). Kuzey 0°, doğu 90°."],
        ["Hedef nokta", "Başlangıç noktası, yön ve mesafe verildiğinde varılacak nokta küresel trigonometriyle bulunur. Simülasyon her adımda bunu kullanarak aracı ilerletir."],
        ["Tahmini varış", "Kalan mesafe / anlık hız. Basit ama trafik ve durak beklemelerini bilmez; gerçek sistemler geçmiş sefer verisiyle düzeltir."],
      ],
    } as Theory,

    s4: "Katmanlar ve yetki",
    s4lead:
      "Ana API Clean Architecture ile katmanlara ayrıldı ve sorgular ile komutlar CQRS ile MediatR üzerinden akıyor. Her istek handler'a ulaşmadan önce FluentValidation'dan geçiyor. Yetki ise rol ve menü bazında: her rol her menü için okuma, ekleme, güncelleme ve silme izinlerini ayrı ayrı taşıyor.",
    s4b: "Rol ve menü bazlı yetki",
    t4: {
      title: "Mimari kavramlar",
      items: [
        ["Clean Architecture", "İş kuralları en içte, veritabanı ve web en dışta durur. Bağımlılıklar içe doğrudur: domain hiçbir şeye, uygulama katmanı yalnızca domain'e bağlıdır. Veritabanı değişse de iş kuralları değişmez."],
        ["CQRS ve MediatR", "Okuma (query) ve yazma (command) işleri ayrı sınıflarda tutulur. Controller isteği MediatR'a verir, MediatR uygun handler'ı bulur. Her özellik kendi klasöründe durur."],
        ["Pipeline behaviour", "MediatR her isteği handler'dan önce bir davranış zincirinden geçirir. Doğrulama burada tek yerde yapılır, her handler'a tekrar yazılmaz."],
        ["Hesap nerede yapılmalı?", "Yakın durak sorgusu durakları belleğe alıp mesafeyi orada hesaplıyor. Durak sayısı azken yeterli; binlerce durakta PostGIS gibi mekânsal bir indeksle veritabanında yapmak gerekir."],
        ["RBAC", "Role-based access control: izin kullanıcıya değil role verilir, kullanıcı rollere atanır. Yeni bir çalışan geldiğinde tek tek izin vermek yerine rolü atanır."],
      ],
    } as Theory,
  },
  en: {
    title: "Public Transportation Management",
    lede: "Route, stop, trip and card management for public transport. It started as a single Web API and grew into microservices: an API gateway, a separate payment service and a GPS service that produces vehicle positions. I wrote every service.",
    focus: [
      ["#gateway", "API gateway"],
      ["#payment", "Event-driven payments"],
      ["#gps", "Location maths"],
      ["#layers", "Layers and permissions"],
    ] as [string, string][],

    s1: "API gateway",
    s1lead:
      "The client doesn't know where the services live; every request enters through one door. The gateway runs it through its checks in order and turns it away with the matching status code at the first one it fails. Routes come from configuration, so adding a service doesn't change code.",
    t1: {
      title: "The gateway pattern",
      items: [
        ["Why a gateway?", "Shared concerns such as authentication, rate limiting and logging are written once instead of in every service. The client keeps one address even as services move or multiply."],
        ["Template to regex", "A template like /stops/{id} becomes a regular expression where each braced part is a named group. On a match the id is captured and placed into the target path."],
        ["Fixed-window rate limit", "Each client gets a counter; requests pass until the window is full, then get 429, and the counter resets with the next window. Simple, but it allows short bursts at window edges; sliding windows and token buckets smooth that out."],
        ["Request ID", "Each request gets an ID that's carried to the services in a header. When one failure is spread across several services' logs, the same ID finds all of them."],
      ],
    } as Theory,

    s2: "Event-driven payments",
    s2lead:
      "A passenger tapping a card shouldn't have to wait. The payment service writes the boarding to its own database and answers at once, leaving the balance update on a queue as an event. The main API consumes those events in the background.",
    t2: {
      title: "Messaging and consistency",
      items: [
        ["Async instead of sync", "If the payment service called the main API directly, a slow main API would mean a slow gate. A queue decouples the two in time: one writes, the other reads when it's ready."],
        ["Manual ack", "The consumer acks only after processing succeeds. If the service dies midway, RabbitMQ keeps the message and redelivers it."],
        ["Nack and requeue", "If the card doesn't belong to the customer, retrying won't help; the message is rejected without requeue. A dead letter queue for these would be the next step."],
        ["Eventual consistency", "For a moment the boarding record and the balance may disagree; once the event is processed they match. Every balance change is stored with a ledger row holding the new balance."],
      ],
    } as Theory,

    s3: "Location maths",
    s3lead:
      "The GPS service creates vehicles for selected lines and publishes their positions to a queue at regular intervals. Each step, a vehicle works out its bearing to the next stop, how far it moves at its speed, and its new point on the sphere. Close enough to a stop, it snaps to it and waits a while. The stops on the map are open data from Istanbul's T4 tram line.",
    t3: {
      title: "Maths on a sphere",
      items: [
        ["Haversine", "Great-circle distance between two lat/lon points: a = sin²(Δφ/2) + cos φ₁ · cos φ₂ · sin²(Δλ/2), d = 2R · atan2(√a, √(1−a)), R ≈ 6371 km. The nearby-stops query uses the same formula."],
        ["Bearing", "The initial direction from one point to another: θ = atan2(sin Δλ · cos φ₂, cos φ₁ · sin φ₂ − sin φ₁ · cos φ₂ · cos Δλ). North is 0°, east 90°."],
        ["Destination point", "Given a start, a bearing and a distance, spherical trigonometry gives the end point. The simulation moves each vehicle with it every step."],
        ["ETA", "Remaining distance / current speed. Simple, but blind to traffic and dwell times; real systems correct it with past trip data."],
      ],
    } as Theory,

    s4: "Layers and permissions",
    s4lead:
      "The main API is split into Clean Architecture layers, and queries and commands flow through MediatR with CQRS. Every request passes FluentValidation before it reaches a handler. Permissions are per role and per menu: each role holds separate read, create, update and delete rights for each menu.",
    s4b: "Role- and menu-based permissions",
    t4: {
      title: "Architecture concepts",
      items: [
        ["Clean Architecture", "Business rules sit at the centre, database and web at the edge. Dependencies point inwards: the domain depends on nothing, the application layer only on the domain. Swapping the database leaves the business rules alone."],
        ["CQRS and MediatR", "Reads (queries) and writes (commands) live in separate classes. The controller hands the request to MediatR, which finds the right handler. Each feature sits in its own folder."],
        ["Pipeline behaviour", "MediatR runs every request through a chain of behaviours before the handler. Validation happens there once instead of in every handler."],
        ["Where should the maths run?", "The nearby-stops query loads the stops into memory and computes distances there. Fine for a few stops; with thousands it belongs in the database with a spatial index such as PostGIS."],
        ["RBAC", "Role-based access control: permissions go to roles, and users are assigned roles. A new employee gets a role instead of a list of individual permissions."],
      ],
    } as Theory,
  },
};

export function TransportCase() {
  const { locale } = useI18n();
  const c = COPY[locale];
  return (
    <>
      <CaseHero
        title={c.title}
        lede={c.lede}
        focus={c.focus}
        repo="https://github.com/eyyupmelihyalcinkaya/Public-Transportation-Management"
      />

      <section className="section case-section" id="gateway">
        <SectionHead title={c.s1} variant={2} />
        <p className="case-lead">{c.s1lead}</p>
        <GatewayPipeline />
        <TheoryDrawer theory={c.t1} />
      </section>

      <section className="section case-section" id="payment">
        <SectionHead title={c.s2} variant={3} />
        <p className="case-lead">{c.s2lead}</p>
        <PaymentFlow />
        <TheoryDrawer theory={c.t2} />
      </section>

      <section className="section case-section" id="gps">
        <SectionHead title={c.s3} variant={0} />
        <p className="case-lead">{c.s3lead}</p>
        <VehicleMap />
        <TheoryDrawer theory={c.t3} />
      </section>

      <section className="section case-section case-section--last" id="layers">
        <SectionHead title={c.s4} variant={1} />
        <p className="case-lead">{c.s4lead}</p>
        <LayerStack />
        <h3 className="case-sub">{c.s4b}</h3>
        <RbacMatrix />
        <TheoryDrawer theory={c.t4} />
      </section>
    </>
  );
}
