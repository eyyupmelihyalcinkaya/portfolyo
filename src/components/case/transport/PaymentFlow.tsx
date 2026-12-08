"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

/*
 * Boarding flow: the payment service records the boarding and answers at once,
 * then publishes an event. The main API consumes it in the background, checks the
 * card belongs to the customer, updates the balance, writes a ledger row and acks.
 * A failure is nacked without requeue. Amounts are illustrative.
 */
type Kind = "full" | "student" | "topup" | "foreign";
type Row = { id: number; kind: Kind; amount: number; balance: number };

const FARE = 20;
const TOPUP = 100;

export function PaymentFlow() {
  const { locale } = useI18n();
  const [balance, setBalance] = useState(60);
  const [rows, setRows] = useState<Row[]>([]);
  const [stage, setStage] = useState(-1); // 0 reader, 1 payment svc, 2 queue, 3 consumer, 4 done
  const [kind, setKind] = useState<Kind>("full");
  const [result, setResult] = useState<"ack" | "nack" | null>(null);
  const seq = useRef(1);
  const balanceRef = useRef(60);
  const busy = stage >= 0 && stage < 4;

  useEffect(() => {
    if (stage < 0 || stage >= 4) return;
    const id = setTimeout(() => {
      if (stage === 3) {
        if (kind === "foreign") {
          setResult("nack");
        } else {
          const amount = kind === "topup" ? TOPUP : kind === "student" ? FARE / 2 : FARE;
          const sign = kind === "topup" ? 1 : -1;
          const nb = balanceRef.current + sign * amount;
          balanceRef.current = nb;
          const row = { id: seq.current++, kind, amount: sign * amount, balance: nb };
          setBalance(nb);
          setRows((r) => [row, ...r].slice(0, 5));
          setResult("ack");
        }
      }
      setStage((s) => s + 1);
    }, stage === 1 ? 900 : 750);
    return () => clearTimeout(id);
  }, [stage, kind]);

  const start = (k: Kind) => {
    if (busy) return;
    setKind(k);
    setResult(null);
    setStage(0);
  };

  const t = {
    tr: {
      full: "Tam biletle bin",
      student: "Öğrenci kartıyla bin",
      topup: "Bakiye yükle",
      foreign: "Başkasının kartını okut",
      boxes: ["Kart okutma", "Ödeme servisi", "Kuyruk", "Ana API (consumer)"],
      notes: [
        "Validatör kart numarasını ve araç tipini gönderir.",
        "Biniş kaydı kendi veritabanına yazılır ve yanıt hemen döner. Yolcu turnikede beklemez.",
        "BoardingCompleted olayı kuyruğa bırakılır.",
        "Kart bulunur, müşteriye ait mi diye bakılır, bakiye güncellenir ve hareket kaydı yazılır.",
      ],
      ack: "İşlendi, mesaj onaylandı (ack).",
      nack: "Kart bu müşteriye ait değil: mesaj reddedildi (nack) ve bakiyeye dokunulmadı.",
      balance: "Kart bakiyesi",
      ledger: "Kart hareketleri",
      empty: "Henüz hareket yok.",
      kinds: { full: "Tam bilet", student: "Öğrenci (yarı fiyat)", topup: "Yükleme", foreign: "" },
      note: "Tutarlar temsili.",
    },
    en: {
      full: "Board with a full fare",
      student: "Board with a student card",
      topup: "Top up",
      foreign: "Tap someone else's card",
      boxes: ["Card tap", "Payment service", "Queue", "Main API (consumer)"],
      notes: [
        "The validator sends the card number and vehicle type.",
        "The boarding is written to its own database and the reply goes back at once. The passenger doesn't wait at the gate.",
        "A BoardingCompleted event is dropped on the queue.",
        "The card is looked up, checked against the customer, the balance is updated and a ledger row is written.",
      ],
      ack: "Processed, message acknowledged (ack).",
      nack: "The card doesn't belong to this customer: message rejected (nack), balance untouched.",
      balance: "Card balance",
      ledger: "Card ledger",
      empty: "No movements yet.",
      kinds: { full: "Full fare", student: "Student (half fare)", topup: "Top-up", foreign: "" },
      note: "Amounts are illustrative.",
    },
  }[locale];

  const dot = Math.min(Math.max(stage, 0), 3);

  return (
    <div className="pf">
      <div className="sk__buttons">
        {(["full", "student", "topup", "foreign"] as Kind[]).map((k) => (
          <button key={k} className="qs__btn" onClick={() => start(k)} disabled={busy}>
            {t[k]}
          </button>
        ))}
      </div>

      <div className="pf__track">
        <div className="pf__rail" aria-hidden="true">
          {stage >= 0 && (
            <span
              className={`pf__dot ${stage >= 4 && result === "nack" ? "pf__dot--nack" : ""}`}
              style={{ left: `calc(${(dot / 3) * 100}% - 9px)` }}
            />
          )}
        </div>
        <ol className="pf__boxes">
          {t.boxes.map((b, i) => (
            <li
              key={b}
              className={`pf__box ${stage === i ? "pf__box--now" : ""} ${stage > i ? "pf__box--done" : ""} ${
                i === 2 ? "pf__box--queue" : ""
              }`}
            >
              <strong>{b}</strong>
              <span>{t.notes[i]}</span>
            </li>
          ))}
        </ol>
      </div>

      {stage >= 4 && result && (
        <p className={`gw__status ${result === "ack" ? "gw__status--ok" : ""}`} role="status">
          {result === "ack" ? t.ack : t.nack}
        </p>
      )}

      <div className="pf__ledger">
        <div className="pf__balance">
          <span className="label label--dim">{t.balance}</span>
          <strong key={balance}>{balance.toFixed(2)} ₺</strong>
        </div>
        <div>
          <span className="label label--dim">{t.ledger}</span>
          <ul>
            {rows.length === 0 && <li className="label label--dim">{t.empty}</li>}
            {rows.map((r) => (
              <li key={r.id} className="label">
                <span>{t.kinds[r.kind]}</span>
                <span className={r.amount > 0 ? "pf__plus" : ""}>
                  {r.amount > 0 ? "+" : ""}
                  {r.amount.toFixed(2)}
                </span>
                <span className="label--dim">{r.balance.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="label label--dim sk__note">{t.note}</p>
    </div>
  );
}
