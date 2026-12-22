"use client";
import { Plus } from "lucide-react";
import { Accordion as Radix } from "radix-ui";

export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  return (
    <Radix.Root type="single" collapsible className="border-t-2 border-ocean">
      {items.map((item) => (
        <Radix.Item key={item.q} value={item.q} className="border-b border-ocean/25">
          <Radix.Header>
            <Radix.Trigger className="group flex w-full items-center justify-between gap-6 py-5 text-left text-xl leading-snug font-bold text-ocean transition-colors hover:text-teal">
              {item.q}
              <Plus aria-hidden className="size-6 shrink-0 transition-transform duration-500 ease-swell group-data-[state=open]:rotate-[135deg]" />
            </Radix.Trigger>
          </Radix.Header>
          <Radix.Content className="accordion-content overflow-hidden">
            <p className="max-w-[62ch] pb-6">{item.a}</p>
          </Radix.Content>
        </Radix.Item>
      ))}
    </Radix.Root>
  );
}
