'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const faqs = [
  {
    question: 'How do I verify a price?',
    answer:
      "Navigate to the 'Upload & Verify' page. You can either upload an image of a receipt or price tag, or use the 'Manual Price Check' option to enter details by hand.",
  },
  {
    question: 'What happens after I upload an image?',
    answer:
      'Our AI system performs Optical Character Recognition (OCR) to extract the product name and price. It then compares this information with our product database to check for discrepancies.',
  },
  {
    question: "What do the different verification statuses mean?",
    answer:
      "'FULLY_VERIFIED' means the product name and price match the database. 'PARTIAL_VERIFIED' means there was a match on either name or price, but not both. 'MISMATCH' means neither could be confidently matched. 'PROCESSING' means the check is still in progress.",
  },
  {
    question: 'How do I add a new product?',
    answer:
      "You can add products in the 'Admin' section. Alternatively, if a verification results in a mismatch, you can add the product directly from the manual verification page.",
  },
    {
    question: "What is 'Manual Price Check'?",
    answer: "This feature allows you to quickly check a price without needing an image. Simply select a product from the database, enter the price you see, and the system will create a verification record for you.",
  },
];

export default function HelpPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Help & FAQ</CardTitle>
        <CardDescription>
          Find answers to common questions about using TruePrice AI.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem value={`item-${index}`} key={index}>
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent>{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
