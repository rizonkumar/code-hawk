import { Section } from "@/components/marketing/section";
import { FAQ } from "@/components/marketing/data/content";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function Faq() {
  return (
    <Section id="faq" index="05" label="FAQ" title="Questions people ask first.">
      <Accordion type="single" collapsible className="max-w-3xl border-t border-border">
        {FAQ.map((item) => (
          <AccordionItem key={item.q} value={item.q} className="border-border">
            <AccordionTrigger className="py-5 text-base font-medium hover:no-underline">
              {item.q}
            </AccordionTrigger>
            <AccordionContent className="max-w-[62ch] pb-6 text-[15px] leading-relaxed text-muted-foreground">
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  );
}
