import type { Metadata } from "next";
import { QaReview } from "./qa-review";
import "./qa-review.css";

export const metadata: Metadata = {
  title: "QA Review J4 | NYXO Prototype",
  description: "Inspect chapter pages, record feedback, and try a QA decision.",
};

export default function QaReviewPage() {
  return <QaReview />;
}
