"use client";

import { useI18n } from "@/lib/i18n";
import { SectionHead } from "../../SectionHead";
import { CaseHero, TheoryDrawer, Theory } from "../CaseParts";
import { CvdLab, LightDecision, SmoothingDemo } from "./CvdDemos";
import "../case.css";
import "../vaultpane/vaultpane.css";
import "../transport/transport.css";
import "./traffic.css";

const COPY = {
  tr: {
    title: "Traffic CVD",
    lede: "Renk körü sürücüler için trafik ışıklarını ve levhaları videoda bulup renklerini, onların ayırt edebileceği şekilde yeniden boyayan bir görüntü işleme hattı. Akdeniz Üniversitesi Görüntü İşleme dersi için dört kişilik ekiple geliştirdik.",
    focus: [
      ["#color", "Simülasyon ve düzeltme"],
      ["#decide", "Hangi lamba yanıyor?"],
      ["#smooth", "Titremeyi azaltmak"],
    ] as [string, string][],

    pipeline: "Her karede: YOLO tespiti → zamansal yumuşatma → bölgeyi kırpma → renk tespiti → Machado simülasyonu → Shen daltonizasyonu → bölgeyi geri yapıştırma.",

    s1: "Simülasyon ve düzeltme",
    s1lead:
      "Düzeltme yalnızca tespit edilen ışık ve levhaların içinde yapılıyor; görüntünün geri kalanı olduğu gibi kalıyor. Önce renk körü birinin o bölgeyi nasıl gördüğü simüle ediliyor, sonra kaybolan renk bilgisi kişinin hâlâ algılayabildiği kanallara aktarılıyor. Renk körlüğü türünü ve yanan lambayı değiştirerek dört görüntüyü karşılaştır.",
    t1: {
      title: "Renk görme ve daltonizasyon",
      items: [
        ["Koni hücreleri", "Gözde uzun (L), orta (M) ve kısa (S) dalga boylarına duyarlı üç tür koni var. Protanopide L, döteranopide M, tritanopide S konileri çalışmaz; kırmızı-yeşil karışıklığı ilk ikisinin sonucudur."],
        ["Machado simülasyonu", "Machado ve arkadaşlarının (2009) fizyolojik modeli, renk körü bir gözün algısını her piksele uygulanan 3×3'lük bir RGB matrisiyle yaklaşık olarak verir."],
        ["Daltonizasyon", "Hata = orijinal − simülasyon; bu, kişinin göremediği renk bilgisidir. Düzeltilmiş = orijinal + M × hata. M, kaybolan bilgiyi kişinin algıladığı kanallara aktaran bir matristir."],
        ["Neden sadece bölgede?", "Bütün kareyi düzeltmek yavaş olur ve sahnenin geri kalanının doğal renklerini bozar. Sınır izlerini yumuşatmak için bölge kenarlarına hafif bulanıklaştırma uygulanıyor."],
      ],
    } as Theory,

    s2: "Hangi lamba yanıyor?",
    s2lead:
      "Rengi tek başına HSV eşikleriyle bulmak parlama, gün batımı ya da kamera beyaz dengesi yüzünden yanılabilir. Bu yüzden trafik ışıklarında ışığın kutunun neresinde yandığına da bakılıyor: üst bölge kırmızı, orta sarı, alt yeşil. İkisi çelişirse konuma güveniliyor, çünkü renk körü biri için en tehlikeli hata kırmızıyı sarı sanmak.",
    t2: {
      title: "Renk uzayları",
      items: [
        ["Neden HSV?", "RGB'de parlaklık üç kanala dağılır; aynı kırmızının gölgedeki ve güneşteki hali çok farklı sayılar verir. HSV'de ton (hue) ayrı bir kanaldır, eşikler ışık değişimine daha dayanıklıdır."],
        ["Kırmızının iki aralığı", "Ton bir çemberdir ve kırmızı çemberin hem başında hem sonunda durur. Bu yüzden kırmızı için iki ayrı ton aralığı birleştiriliyor."],
        ["İki bağımsız sinyal", "Renk ve konum birbirinden bağımsız hata yapar. İkisini birlikte kullanıp çelişkide güvenilir olanı seçmek tek bir sinyale güvenmekten daha sağlamdır."],
      ],
    } as Theory,

    s3: "Titremeyi azaltmak",
    s3lead:
      "Nesne tespit modeli aynı ışığı bir karede bulup bir sonrakinde kaçırabiliyor. Düzeltme her karede açılıp kapansa görüntü titrer. Bu yüzden bir nesne ancak son karelerin en az yarısında görüldüyse gösteriliyor.",
    t3: {
      title: "Tespit ve video",
      items: [
        ["YOLO", "Görüntüyü tek geçişte ızgaralara bölüp her biri için kutu ve sınıf tahmin eden tek aşamalı bir dedektör. Gerçek zamanlı video için yeterince hızlı olduğu için seçildi; model trafik ışığı ve levha sınıflarıyla eğitildi."],
        ["Kayan pencere", "Her sınıf için son N karenin var/yok geçmişi tutulur. Oran eşiği geçerse nesne gösterilir. Pencere büyüdükçe görüntü sakinleşir ama tepki gecikir."],
        ["Kare bütçesi", "Gerçek zamanlı video için kare başına birkaç on milisaniyelik bir bütçe var; aşıldığında log uyarısı düşüyor. Renk körlüğü türleri istenirse paralel iş parçacıklarında ayrı ayrı işlenebiliyor."],
      ],
    } as Theory,
  },
  en: {
    title: "Traffic CVD",
    lede: "An image-processing pipeline for colour-blind drivers that finds traffic lights and signs in video and recolours them so they can be told apart. Built with a team of four for the Image Processing course at Akdeniz University.",
    focus: [
      ["#color", "Simulation and correction"],
      ["#decide", "Which lamp is lit?"],
      ["#smooth", "Cutting flicker"],
    ] as [string, string][],

    pipeline: "Every frame: YOLO detection → temporal smoothing → crop the region → colour detection → Machado simulation → Shen daltonization → paste the region back.",

    s1: "Simulation and correction",
    s1lead:
      "Correction is applied only inside detected lights and signs; the rest of the image is left alone. First the pipeline simulates how a colour-blind viewer sees that region, then it moves the lost colour information into channels the viewer can still perceive. Switch the deficiency type and the lit lamp to compare the four views.",
    t1: {
      title: "Colour vision and daltonization",
      items: [
        ["Cone cells", "The eye has three kinds of cones, sensitive to long (L), medium (M) and short (S) wavelengths. Protanopia lacks L, deuteranopia M, tritanopia S; red-green confusion comes from the first two."],
        ["Machado simulation", "The physiological model of Machado et al. (2009) approximates what a colour-blind eye perceives with a 3×3 RGB matrix applied to every pixel."],
        ["Daltonization", "Error = original − simulated: the colour information the viewer can't see. Corrected = original + M × error, where M moves that lost information into channels the viewer perceives."],
        ["Why only inside the region?", "Correcting the whole frame is slower and distorts the natural colours of the rest of the scene. A light blur at the region's edges softens seams."],
      ],
    } as Theory,

    s2: "Which lamp is lit?",
    s2lead:
      "Finding the colour from HSV thresholds alone can be fooled by glare, sunsets or the camera's white balance. So for traffic lights the pipeline also checks where in the housing the light is: top is red, middle yellow, bottom green. If the two disagree, position wins, because for a colour-blind driver the most dangerous mistake is taking red for yellow.",
    t2: {
      title: "Colour spaces",
      items: [
        ["Why HSV?", "In RGB, brightness is spread across all three channels; the same red in shade and in sunlight gives very different numbers. In HSV the hue is its own channel, so thresholds hold up better under changing light."],
        ["Red's two ranges", "Hue is a circle and red sits at both its start and end, so two hue ranges are combined for red."],
        ["Two independent signals", "Colour and position fail in unrelated ways. Using both and trusting the reliable one when they disagree is sturdier than relying on either alone."],
      ],
    } as Theory,

    s3: "Cutting flicker",
    s3lead:
      "The detector can find a light in one frame and miss it in the next. If correction switched on and off every frame, the picture would flicker. So an object is only shown if it was seen in at least half of the recent frames.",
    t3: {
      title: "Detection and video",
      items: [
        ["YOLO", "A single-stage detector that splits the image into a grid and predicts boxes and classes in one pass. Chosen because it's fast enough for real-time video; the model was trained on traffic light and sign classes."],
        ["Sliding window", "Each class keeps a seen/not-seen history for the last N frames, and is shown when the ratio clears a threshold. A larger window means a calmer picture but a slower reaction."],
        ["Frame budget", "Real-time video leaves a few tens of milliseconds per frame; going over logs a warning. Deficiency types can be processed separately on parallel threads."],
      ],
    } as Theory,
  },
};

export function TrafficCase() {
  const { locale } = useI18n();
  const c = COPY[locale];
  return (
    <>
      <CaseHero title={c.title} lede={c.lede} focus={c.focus} repo="https://github.com/Nedreksa/traffic-cvd" />

      <section className="section case-section" id="color">
        <SectionHead title={c.s1} variant={2} />
        <p className="case-lead">{c.s1lead}</p>
        <p className="case-note case-note--top">{c.pipeline}</p>
        <CvdLab />
        <TheoryDrawer theory={c.t1} />
      </section>

      <section className="section case-section" id="decide">
        <SectionHead title={c.s2} variant={3} />
        <p className="case-lead">{c.s2lead}</p>
        <LightDecision />
        <TheoryDrawer theory={c.t2} />
      </section>

      <section className="section case-section case-section--last" id="smooth">
        <SectionHead title={c.s3} variant={0} />
        <p className="case-lead">{c.s3lead}</p>
        <SmoothingDemo />
        <TheoryDrawer theory={c.t3} />
      </section>
    </>
  );
}
