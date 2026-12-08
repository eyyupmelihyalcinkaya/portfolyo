"use client";

import { useI18n } from "@/lib/i18n";
import { SectionHead } from "../../SectionHead";
import { CaseHero, TheoryDrawer, Theory } from "../CaseParts";
import { BundleSim, RecurrenceSim } from "./SchedulerDemos";
import "../case.css";
import "../vaultpane/vaultpane.css";
import "../transport/transport.css";
import "../notices/notices.css";
import "./scheduler.css";

const PIPE = ["DependencyHandler", "LoggingHandler", "ExecutionHandler", "RecurringHandler"];

const COPY = {
  tr: {
    title: "Automated Task Scheduler",
    lede: "E-posta, dosya temizleme, alarm, not ve dosya kopyalama görevlerini zamanlayan bir Python uygulaması; görevler Flask arayüzünden ekleniyor. İki kişilik ekip projesi. Zamanlayıcının temeli ve görev bağımlılıkları takım arkadaşımın; görev paketleri ve zincirleri, tekrarlayan görevler ve yeni arayüz benim kısmım.",
    focus: [
      ["#bundles", "Görev paketleri"],
      ["#recurrence", "Tekrarlayan görevler"],
    ] as [string, string][],
    pipeTitle: "Bir görev çalışmadan önce geçtiği zincir",
    pipeNote: "Her halka görevi ya bir sonrakine iletiyor ya da zinciri kesiyor. Son halka benim eklediğim tekrar kontrolü.",

    s1: "Görev paketleri",
    s1lead:
      "Birkaç görevi tek bir iş gibi tanımlamak için paketler var. Paket üç modda çalışıyor: sıralı, paralel ve koşullu. Mod, görevler arasında hangi bağımlılıkların kurulacağını belirliyor; çalıştırmayı yine zamanlayıcı yapıyor. Bir modu seç, istersen bir görevi başarısız yap ve paketi çalıştır.",
    t1: {
      title: "Kullanılan tasarım desenleri",
      items: [
        ["Composite", "Paket, içindeki görevleri tek bir görev gibi gösteren bir kapsayıcı. Zamanlayıcının paketi ayrıca tanıması gerekmiyor; paket görevlerine ayrılıp kuyruğa giriyor."],
        ["Builder ve akıcı API", "TaskChainBuilder ile zincir .then(), .wait() ve .parallel() çağrılarıyla adım adım kuruluyor. Her çağrı kendini döndürdüğü için zincir okunduğu sırayla yazılıyor."],
        ["Chain of Responsibility", "Görev çalışmadan önce bir halkalar zincirinden geçiyor: bağımlılık kontrolü, log, çalıştırma ve tekrar. Yeni bir kontrol eklemek için zincire bir halka eklemek yetiyor."],
        ["Tek worker", "Zamanlayıcı tek bir arka plan thread'iyle öncelik kuyruğundan zamanı gelen görevi alıp çalıştırıyor. Bu yüzden “paralel” görevler aynı anda zamanlanıyor ama yine birer birer koşuyor; gerçek paralellik için bir thread havuzu gerekir."],
        ["Bekleyen bağımlılık", "Bağımlı olunan görev bitmemişse görev, o görevin zamanından bir saniye sonrasına ya da beş saniye sonrasına ertelenip kuyruğa geri konuyor. Bağımlı olunan görev başarısız olursa bağımlılar hiç çalışmıyor."],
      ],
    } as Theory,

    s2: "Tekrarlayan görevler",
    s2lead:
      "Bir görev belirli bir aralıkla, sonsuza kadar ya da belli sayıda tekrar edebiliyor. Aralık dakika, saat, gün ya da hafta olarak girilip saniyeye çevriliyor. Görev başarıyla bittiğinde zincirin son halkası tekrar gerekip gerekmediğine bakıyor, gerekiyorsa görevi bir sonraki zamana yeniden kuyruğa koyuyor.",
    t2: {
      title: "Zamanlama kavramları",
      items: [
        ["Sabit gecikme ve sabit oran", "Bir sonraki çalışma bitiş anına aralık eklenerek hesaplanırsa (sabit gecikme) görev süresi kadar kayma birikir. Başlangıç anına göre hesaplanırsa (sabit oran) saat çizelgesine bağlı kalır ama uzun süren bir görev bir sonrakiyle çakışabilir."],
        ["Öncelik kuyruğu", "Görevler çalışma zamanına göre sıralı tutulur; en erken olan her zaman en önde. Aynı zamana düşen görevler için bir sayaç eşitliği bozar."],
        ["Başarısız görevler", "Tekrar yalnızca başarılı bir çalışmadan sonra planlanıyor; hata veren bir görev kendi kendine tekrar zamanlanmıyor."],
      ],
    } as Theory,
  },
  en: {
    title: "Automated Task Scheduler",
    lede: "A Python app that schedules email, file cleanup, alarm, note and file copy tasks, added from a Flask web interface. A two-person team project. The scheduler core and task dependencies are my teammate's; task bundles and chains, recurring tasks and the new interface are mine.",
    focus: [
      ["#bundles", "Task bundles"],
      ["#recurrence", "Recurring tasks"],
    ] as [string, string][],
    pipeTitle: "The chain a task passes through before it runs",
    pipeNote: "Each link either passes the task on or stops the chain. The last link is the recurrence check I added.",

    s1: "Task bundles",
    s1lead:
      "Bundles let several tasks be defined as one job. A bundle runs in one of three modes: sequential, parallel or conditional. The mode decides which dependencies are set between tasks; the scheduler still does the running. Pick a mode, optionally make a task fail, and run the bundle.",
    t1: {
      title: "Design patterns used",
      items: [
        ["Composite", "A bundle is a container that presents its tasks as one. The scheduler doesn't need to know about bundles; a bundle is split into its tasks and they enter the queue."],
        ["Builder and fluent API", "TaskChainBuilder builds a chain step by step with .then(), .wait() and .parallel(). Each call returns the builder, so the chain is written in the order it reads."],
        ["Chain of Responsibility", "Before a task runs it passes a chain of links: dependency check, logging, execution and recurrence. Adding a new check means adding a link."],
        ["One worker", "The scheduler uses one background thread that takes the next due task from a priority queue and runs it. So “parallel” tasks are scheduled at the same moment but still run one by one; true parallelism would need a thread pool."],
        ["Waiting on a dependency", "If a dependency isn't done, the task is pushed back to one second after the dependency's time, or by five seconds, and returned to the queue. If the dependency failed, its dependants never run."],
      ],
    } as Theory,

    s2: "Recurring tasks",
    s2lead:
      "A task can repeat at an interval, forever or a set number of times. The interval is entered in minutes, hours, days or weeks and converted to seconds. When a task finishes successfully, the last link of the chain checks whether it should repeat and, if so, puts it back on the queue for its next time.",
    t2: {
      title: "Scheduling concepts",
      items: [
        ["Fixed delay vs fixed rate", "If the next run is the finish time plus the interval (fixed delay), drift builds up by the task's duration. If it's computed from the start time (fixed rate) it stays on the clock, but a long task can overlap the next run."],
        ["Priority queue", "Tasks are kept sorted by run time, earliest first. A counter breaks ties between tasks due at the same moment."],
        ["Failed tasks", "A repeat is only planned after a successful run; a task that errors isn't rescheduled by itself."],
      ],
    } as Theory,
  },
};

export function SchedulerCase() {
  const { locale } = useI18n();
  const c = COPY[locale];
  return (
    <>
      <CaseHero title={c.title} lede={c.lede} focus={c.focus} repo="https://github.com/abdullahsvnc/AutomatedTaskSchedular" />

      <section className="section case-section" id="bundles">
        <SectionHead title={c.s1} variant={2} />
        <p className="case-lead">{c.s1lead}</p>
        <div className="sc__pipe">
          <span className="label label--dim">{c.pipeTitle}</span>
          <ol>
            {PIPE.map((p, i) => (
              <li key={p} className={i === PIPE.length - 1 ? "sc__pipe--mine" : ""}>
                <code>{p}</code>
              </li>
            ))}
          </ol>
          <p className="label label--dim">{c.pipeNote}</p>
        </div>
        <BundleSim />
        <TheoryDrawer theory={c.t1} />
      </section>

      <section className="section case-section case-section--last" id="recurrence">
        <SectionHead title={c.s2} variant={3} />
        <p className="case-lead">{c.s2lead}</p>
        <RecurrenceSim />
        <TheoryDrawer theory={c.t2} />
      </section>
    </>
  );
}
