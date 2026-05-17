import { useAtom, useAtomValue } from "jotai";
import { useState } from "react";
import { Button } from "../components/ui/Button";
import { useToast } from "../hooks/useToast";
import { normalizeAddr, shortAddr } from "../lib/utils";
import type { AddressLabel, Recipient } from "../lib/tokenCore";
import { labelsAtom, recipientsAtom, sessionAtom } from "../store/atoms";

export function LabelsPage() {
  const toast = useToast();
  const session = useAtomValue(sessionAtom)!;
  const [labels, setLabels] = useAtom(labelsAtom);
  const [recipients, setRecipients] = useAtom(recipientsAtom);

  const [label, setLabel] = useState("");
  const [addr, setAddr] = useState("");
  const [rLabel, setRLabel] = useState("");
  const [rAddr, setRAddr] = useState("");

  function addLabel() {
    try {
      const a = normalizeAddr(addr);
      const next: AddressLabel[] = [
        { address: a, label: label.trim() },
        ...labels.filter((l) => l.address.toLowerCase() !== a.toLowerCase()),
      ];
      setLabels(next);
      setLabel("");
      setAddr("");
      toast.ok("标签已保存");
    } catch (e) {
      toast.err(e instanceof Error ? e.message : "失败");
    }
  }

  function addRecipient() {
    try {
      const a = normalizeAddr(rAddr);
      const item: Recipient = {
        id: crypto.randomUUID(),
        label: rLabel.trim(),
        address: a,
      };
      setRecipients([item, ...recipients.filter((r) => r.address.toLowerCase() !== a.toLowerCase())]);
      setRLabel("");
      setRAddr("");
      toast.ok("收款人已添加");
    } catch (e) {
      toast.err(e instanceof Error ? e.message : "失败");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="card-glass p-6">
        <h2 className="font-semibold">本地址标签</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">为当前主地址设置备注</p>
        <label className="label-muted mt-4">标签名</label>
        <input className="input-field" value={label} onChange={(e) => setLabel(e.target.value)} />
        <label className="label-muted mt-3">地址（默认当前）</label>
        <input
          className="input-field"
          placeholder={session.address}
          value={addr}
          onChange={(e) => setAddr(e.target.value)}
        />
        <Button block className="mt-4" onClick={addLabel}>
          保存标签
        </Button>
        <ul className="mt-4 space-y-2 text-sm">
          {labels.map((l) => (
            <li
              key={l.address}
              className="flex justify-between rounded-lg border border-[var(--border)] px-3 py-2"
            >
              <span>
                <strong>{l.label}</strong>
                <span className="ml-2 text-[var(--text-muted)]">{shortAddr(l.address)}</span>
              </span>
              <button
                type="button"
                className="text-xs text-rose-500"
                onClick={() => setLabels(labels.filter((x) => x.address !== l.address))}
              >
                删
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card-glass p-6">
        <h2 className="font-semibold">常用收款人</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">速汇页一键复用</p>
        <label className="label-muted mt-4">名称</label>
        <input className="input-field" value={rLabel} onChange={(e) => setRLabel(e.target.value)} />
        <label className="label-muted mt-3">地址</label>
        <input className="input-field" value={rAddr} onChange={(e) => setRAddr(e.target.value)} />
        <Button block className="mt-4" onClick={addRecipient}>
          添加收款人
        </Button>
        <ul className="mt-4 space-y-2 text-sm">
          {recipients.map((r) => (
            <li
              key={r.id}
              className="flex justify-between rounded-lg border border-[var(--border)] px-3 py-2"
            >
              <span>
                <strong>{r.label}</strong>
                <span className="ml-2 text-[var(--text-muted)]">{shortAddr(r.address)}</span>
              </span>
              <button
                type="button"
                className="text-xs text-rose-500"
                onClick={() => setRecipients(recipients.filter((x) => x.id !== r.id))}
              >
                删
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
